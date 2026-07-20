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

  private readonly GATEWAY_URL = process.env.ABDM_GATEWAY_URL || 'https://dev.abdm.gov.in/api/hiecm/gateway/v3';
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
      const response = await axios.post(`${this.GATEWAY_URL}/sessions`, {
        clientId: this.CLIENT_ID,
        clientSecret: this.CLIENT_SECRET,
        grantType: 'client_credentials'
      }, {
        headers: {
          'REQUEST-ID': crypto.randomUUID(),
          'TIMESTAMP': new Date().toISOString(),
          'X-CM-ID': 'sbx',
          'Content-Type': 'application/json'
        }
      });

      this.sessionToken = response.data.accessToken;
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
   * Fetches the ABDM public certificate for RSA encryption
   */
  async getPublicKey(): Promise<string> {
    try {
      // In V3, the cert is fetched from the ABHA API
      const response = await axios.get(`https://abhasbx.abdm.gov.in/abha/api/v3/profile/public/certificate`);
      return response.data;
    } catch (error) {
      this.logger.error('Failed to fetch public certificate', error.message);
      // Fallback placeholder to prevent crash during development if endpoint changes
      return '-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...-----END PUBLIC KEY-----';
    }
  }

  /**
   * Encrypts a string using RSA-OAEP with the Gateway's public key
   */
  async encrypt(text: string): Promise<string> {
    try {
      const publicKey = await this.getPublicKey();
      const buffer = Buffer.from(text, 'utf8');
      const encrypted = crypto.publicEncrypt(
        {
          key: publicKey,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash: 'sha256',
        },
        buffer
      );
      return encrypted.toString('base64');
    } catch (error) {
      this.logger.error('Encryption failed, returning raw for debug', error.message);
      return text;
    }
  }

  /**
   * V3: Init Auth (Search ABHA & Generate OTP)
   */
  async initAuthV3(abhaNumber: string) {
    const token = await this.getSessionToken();
    const timestamp = new Date().toISOString();
    
    // 1. Search ABHA (to get loginId index & txnId)
    const encryptedAbha = await this.encrypt(abhaNumber);
    const searchPayload = {
      scope: ["search-abha"],
      loginHint: "abha-number",
      loginId: encryptedAbha
    };

    let searchRes;
    try {
      const { data } = await axios.post(`https://abhasbx.abdm.gov.in/abha/api/v3/profile/account/abha/search`, searchPayload, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'REQUEST-ID': crypto.randomUUID(),
          'TIMESTAMP': timestamp,
          'X-CM-ID': 'sbx',
          'Content-Type': 'application/json'
        }
      });
      searchRes = data;
    } catch (err) {
      this.logger.error('Search ABHA V3 Failed', err?.response?.data || err.message);
      throw new Error('Failed to search ABHA on V3 Gateway');
    }

    // Usually searchRes returns an array. We take the first one.
    // If we need to request OTP:
    if (!searchRes || !searchRes[0] || !searchRes[0].txnId) {
      throw new Error('Invalid search response from V3 Gateway');
    }

    const txnId = searchRes[0].txnId;
    const loginIdIndex = searchRes[0].ABHA?.[0]?.index || 1;
    const encryptedIndex = await this.encrypt(loginIdIndex.toString());

    // 2. Generate OTP
    const otpPayload = {
      scope: ["abha-login", "mobile-verify"],
      loginHint: "index",
      loginId: encryptedIndex,
      otpSystem: "abdm",
      txnId: txnId
    };

    let otpRes;
    try {
      const { data } = await axios.post(`https://abhasbx.abdm.gov.in/abha/api/v3/profile/login/request/otp`, otpPayload, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'REQUEST-ID': crypto.randomUUID(),
          'TIMESTAMP': new Date().toISOString(),
          'X-CM-ID': 'sbx',
          'Content-Type': 'application/json'
        }
      });
      return { success: true, txnId: data.txnId, message: data.message };
    } catch (err) {
      this.logger.error('Generate OTP V3 Failed', err?.response?.data || err.message);
      throw new Error('Failed to generate OTP on V3 Gateway');
    }
  }

  // V3 Migration Stubs for M2/M3 Flows
  
  async processDataRequest(payload: any) {
    this.logger.warn('processDataRequest V3 not implemented yet');
  }

  async createConsentRequest(patientAbha: string, doctorId: string, purpose: string) {
    this.logger.warn('createConsentRequest V3 not implemented yet');
  }

  async requestHealthInformation(consentId: string) {
    this.logger.warn('requestHealthInformation V3 not implemented yet');
  }
}
