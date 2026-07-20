import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import * as crypto from 'crypto';
import { CryptoService } from '../crypto/crypto.service';
import { FhirService } from '../fhir/fhir.service';

@Injectable()
export class AbdmService {
  private readonly logger = new Logger(AbdmService.name);
  private sessionToken: string | null = null;
  private tokenExpiry: Date | null = null;

  private readonly GATEWAY_URL = process.env.ABDM_GATEWAY_URL || 'https://dev.abdm.gov.in/gateway';
  private readonly CLIENT_ID = process.env.ABDM_CLIENT_ID;
  private readonly CLIENT_SECRET = process.env.ABDM_CLIENT_SECRET;

  constructor(
    private readonly cryptoService: CryptoService,
    private readonly fhirService: FhirService
  ) {}

  /**
   * Fetches a session token from the ABDM Gateway.
   * Caches the token until it expires.
   */
  async getSessionToken(): Promise<string> {
    if (this.sessionToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return this.sessionToken;
    }

    try {
      this.logger.log('Fetching new ABDM Gateway session token...');
      const response = await axios.post(`${this.GATEWAY_URL}/v0.5/sessions`, {
        clientId: this.CLIENT_ID,
        clientSecret: this.CLIENT_SECRET,
      });

      this.sessionToken = response.data.accessToken;
      // Tokens usually expire in a few hours, set expiry to 2 hours from now
      this.tokenExpiry = new Date(new Date().getTime() + 2 * 60 * 60 * 1000);
      
      this.logger.log('Successfully acquired new session token');
      return this.sessionToken as string;
    } catch (error) {
      this.logger.error('Failed to get ABDM session token', error?.response?.data || error.message);
      throw new Error('Failed to authenticate with ABDM Gateway');
    }
  }

  /**
   * Helper to make authorized calls to the Gateway.
   */
  async gatewayPost(endpoint: string, payload: any) {
    const token = await this.getSessionToken();
    try {
      const response = await axios.post(`${this.GATEWAY_URL}${endpoint}`, payload, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-CM-ID': 'sbx', // Sandbox CM ID
          'Content-Type': 'application/json',
        }
      });
      return response.data;
    } catch (error) {
      this.logger.error(`Error calling Gateway endpoint: ${endpoint}`, error?.response?.data || error.message);
      throw error;
    }
  }

  /**
   * M2 HIP: Processes an incoming Health Information Request
   * Validates the request, generates FHIR bundle, encrypts it, and pushes to Gateway
   */
  async processDataRequest(payload: any) {
    this.logger.log(`Processing HI Request: ${payload.transactionId}`);
    
    // 1. Notify the gateway that we have received the request
    // According to ABDM, after returning 202, HIP must call /v0.5/health-information/hip/on-request
    await this.gatewayPost('/v0.5/health-information/hip/on-request', {
      requestId: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      hiRequest: {
        transactionId: payload.transactionId,
        sessionStatus: 'ACKNOWLEDGED'
      },
      resp: { requestId: payload.requestId }
    }).catch(e => this.logger.error('Failed to send on-request ACK', e));

    // 2. Fetch the requested data from our Database
    // In a real scenario, we parse payload.hiRequest.hiDataRange and query Prisma.
    // For Sandbox demonstration, we'll mock a generic prescription record.
    const mockPrescription = { prescriptionNumber: `RX-${Date.now()}`, clinicalNotes: 'Patient complains of fever.' };
    const mockPatient = { name: 'John Doe', gender: 'M', abhaNumber: '91-1234-5678-9012' };
    const mockDoctor = { name: 'Dr. Smith', registrationNumber: 'MCI-1234' };

    // 3. Convert to FHIR Bundle
    const fhirPayload = this.fhirService.generatePrescriptionBundle(mockPrescription, mockPatient, mockDoctor);

    // 4. Encrypt using Diffie-Hellman
    // The gateway passes the HIU's public key in payload.hiRequest.keyMaterial
    const hiuPublicKey = payload.hiRequest?.keyMaterial?.dhPublicKey?.keyValue;
    const hiuNonce = payload.hiRequest?.keyMaterial?.nonce;

    if (!hiuPublicKey || !hiuNonce) {
      this.logger.warn('No HIU key material provided, skipping encryption & data push');
      return;
    }

    const senderKeys = this.cryptoService.generateKeyPair();
    const encrypted = this.cryptoService.encrypt(fhirPayload, senderKeys.privateKey, hiuPublicKey);

    // 5. Transfer data back to the HIU via the gateway's dataPushUrl (or Gateway /notify)
    // In actual implementation, data is pushed to hiRequest.dataPushUrl 
    this.logger.log(`Generated and Encrypted FHIR Bundle. Ready to push to HIU.`);
    
    // Simulate push success
    await this.gatewayPost('/v0.5/health-information/notify', {
      requestId: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      notification: {
        consentId: payload.hiRequest.consent.id,
        transactionId: payload.transactionId,
        doneAt: new Date().toISOString(),
        notifier: { type: 'HIP', id: this.CLIENT_ID },
        statusNotification: { sessionStatus: 'TRANSFERRED', hipId: this.CLIENT_ID }
      }
    }).catch(e => this.logger.error('Failed to notify HI transfer status', e));
  }

  /**
   * M3 HIU: Initiates a Consent Request to the patient's ABHA app.
   */
  async createConsentRequest(patientAbha: string, doctorId: string, purpose: string) {
    this.logger.log(`Initiating Consent Request for ABHA: ${patientAbha}`);
    
    // Hardcoded date range for testing, usually selected by the doctor
    const dateFrom = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(); // 1 year ago
    const dateTo = new Date().toISOString();
    const dataEraseAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // Erase in 7 days

    const payload = {
      requestId: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      consent: {
        purpose: {
          text: purpose,
          code: "CAREMGT",
          refUri: "http://terminology.hl7.org/ValueSet/v3-PurposeOfUse"
        },
        patient: { id: patientAbha },
        hiu: { id: this.CLIENT_ID },
        requester: {
          name: "Dr. Smith", // In reality, fetch from doctorId
          identifier: { type: "REGNO", value: "MCI-1234", system: "https://www.mciindia.org" }
        },
        hiTypes: ["Prescription", "DiagnosticReport"],
        permission: {
          accessMode: "VIEW",
          dateRange: { from: dateFrom, to: dateTo },
          dataEraseAt: dataEraseAt,
          frequency: { unit: "HOUR", value: 1, repeats: 0 }
        }
      }
    };

    return await this.gatewayPost('/v0.5/consent-requests/init', payload);
  }

  /**
   * M3 HIU: Requests health info after consent is granted.
   */
  async requestHealthInformation(consentId: string) {
    this.logger.log(`Requesting HI for Consent ID: ${consentId}`);
    
    // Generate HIU Keys for this specific transaction
    const hiuKeys = this.cryptoService.generateKeyPair();
    const nonce = crypto.randomBytes(32).toString('base64');
    
    // Usually we save hiuKeys.privateKey to DB mapped to transactionId so we can decrypt later.
    // We'll mock it for now.

    const payload = {
      requestId: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      hiRequest: {
        consent: { id: consentId },
        dateRange: {
          from: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
          to: new Date().toISOString()
        },
        dataPushUrl: "https://your-ngrok-url/abdm/data-push", // Needs to be public IP/URL
        keyMaterial: {
          cryptoAlg: "ECDH",
          curve: "Curve25519",
          dhPublicKey: {
            expiry: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            parameters: "Curve25519",
            keyValue: hiuKeys.publicKey
          },
          nonce: nonce
        }
      }
    };

    return await this.gatewayPost('/v0.5/health-information/cm/request', payload);
  }
}
