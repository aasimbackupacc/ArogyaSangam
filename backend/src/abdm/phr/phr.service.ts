import { Injectable, Logger } from '@nestjs/common';
import { AbdmService } from '../abdm/abdm.service';
import * as crypto from 'crypto';

@Injectable()
export class PhrService {
  private readonly logger = new Logger(PhrService.name);

  constructor(private readonly abdmService: AbdmService) {}

  /**
   * Request OTP for ABHA Login
   */
  async requestOtp(abhaAddress: string) {
    this.logger.log(`Requesting OTP for ABHA: ${abhaAddress}`);
    return await this.abdmService.gatewayPost('/v1/auth/init', {
      authMethod: "OTP",
      healthid: abhaAddress
    });
  }

  /**
   * Verify OTP to get X-Token
   */
  async verifyOtp(txnId: string, otp: string) {
    this.logger.log(`Verifying OTP for txn: ${txnId}`);
    return await this.abdmService.gatewayPost('/v1/auth/confirmWithOtp', {
      transactionId: txnId,
      otp: otp
    });
  }

  /**
   * Get Pending Consents for a Patient
   * Usually fetched from Gateway via `/v0.5/consent-requests/on-fetch` 
   * after triggering `/v0.5/consent-requests/fetch`
   */
  async fetchConsentRequests(patientAbha: string) {
    // In a real sandbox, this involves an async callback flow.
    // For our M4/PHR integration demo, we'll return a mocked pending request 
    // to demonstrate the patient UI functionality.
    return [
      {
        id: crypto.randomUUID(),
        status: 'REQUESTED',
        createdAt: new Date().toISOString(),
        purpose: { text: 'Consultation' },
        requester: { name: 'Dr. Smith' },
        hiTypes: ['Prescription', 'DiagnosticReport']
      }
    ];
  }

  /**
   * Approve a Consent Request
   */
  async approveConsent(consentRequestId: string, linkedRecords: any[]) {
    this.logger.log(`Approving consent request: ${consentRequestId}`);
    
    // NHA Gateway call to approve consent:
    // Requires generating the Consent Artefacts, signing them with the PHR app's private key,
    // and sending to /v0.5/consents/approve
    
    // Simulate Gateway Approval
    return { success: true, consentId: crypto.randomUUID() };
  }

  /**
   * Deny a Consent Request
   */
  async denyConsent(consentRequestId: string) {
    this.logger.log(`Denying consent request: ${consentRequestId}`);
    // NHA Gateway call: /v0.5/consents/deny
    return { success: true };
  }
}
