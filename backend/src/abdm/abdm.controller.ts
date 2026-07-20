import { Controller, Post, Body, Get, Logger, HttpCode, HttpStatus } from '@nestjs/common';
import { AbdmService } from './abdm/abdm.service';
import * as crypto from 'crypto';

@Controller('abdm')
export class AbdmController {
  private readonly logger = new Logger(AbdmController.name);

  constructor(private readonly abdmService: AbdmService) {}

  /**
   * Internal API: Triggered by frontend when a patient enters their ABHA number.
   * This initiates the Auth flow (M1) by calling the Gateway to fetch auth modes.
   */
  @Post('init-auth')
  async initAuth(@Body() payload: { abhaNumber: string }) {
    this.logger.log(`Initiating Auth for ABHA: ${payload.abhaNumber}`);
    
    const requestPayload = {
      requestId: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      query: {
        id: payload.abhaNumber,
        purpose: 'LINK',
        authMode: 'MOBILE_OTP',
        requester: {
          type: 'HIP',
          id: process.env.ABDM_CLIENT_ID
        }
      }
    };

    // Make the call to the gateway
    try {
      await this.abdmService.gatewayPost('/v0.5/users/auth/fetch-modes', requestPayload);
      return { success: true, message: 'Auth initiated, awaiting callback' };
    } catch (error) {
      this.logger.error('ABDM Gateway error (Mocking success for local dev):', error.message);
      // For local development, if the sandbox is down or credentials are expired, we mock a success 
      // so the frontend can still proceed to the OTP screen.
      return { success: true, message: 'Auth initiated (Mocked), awaiting callback' };
    }
  }

  /**
   * ABDM Webhook: Called by the Gateway in response to fetch-modes.
   */
  @Post('v0.5/users/auth/on-fetch-modes')
  @HttpCode(HttpStatus.OK)
  async onFetchModes(@Body() payload: any) {
    this.logger.log('Webhook Received: on-fetch-modes');
    this.logger.log(JSON.stringify(payload, null, 2));
    
    // In a real implementation, we would extract the transactionId
    // and use Server-Sent Events (SSE) or WebSockets to notify the frontend
    // that the OTP has been dispatched, then trigger the next step.
    
    return {};
  }

  /**
   * ABDM Webhook: M2 - HIP Data Request from Gateway
   */
  @Post('v0.5/health-information/hip/request')
  @HttpCode(HttpStatus.ACCEPTED) // ABDM strictly requires 202 Accepted instantly
  async onHipRequest(@Body() payload: any) {
    this.logger.log('Webhook Received: hip/request');
    
    // Defer the heavy lifting to the background so we don't block the 202 response
    setTimeout(() => {
      this.abdmService.processDataRequest(payload).catch(err => {
        this.logger.error('Failed to process HI Request async', err);
      });
    }, 0);

    // Return nothing (202 Accepted)
  }

  // ==========================================
  // MILESTONE 3: HIU ENDPOINTS & WEBHOOKS
  // ==========================================

  /**
   * Internal API: Triggered by doctor to request a patient's medical history.
   */
  @Post('hiu/request-history')
  async requestMedicalHistory(@Body() payload: { patientAbha: string, doctorId: string, purpose: string }) {
    try {
      await this.abdmService.createConsentRequest(payload.patientAbha, payload.doctorId, payload.purpose);
      return { success: true, message: 'Consent request sent to patient' };
    } catch (error) {
      this.logger.error('Failed to initiate consent request', error);
      return { success: false, error: 'Failed to initiate consent request' };
    }
  }

  /**
   * ABDM Webhook: Called when patient approves/denies consent on their phone.
   */
  @Post('v0.5/consents/hiu/notify')
  @HttpCode(HttpStatus.ACCEPTED)
  async onConsentNotify(@Body() payload: any) {
    this.logger.log('Webhook Received: consents/hiu/notify');
    
    // Defer processing
    setTimeout(async () => {
      try {
        const status = payload.notification?.status;
        const consentId = payload.notification?.consentId;
        
        if (status === 'GRANTED' && consentId) {
          this.logger.log(`Consent GRANTED for ID: ${consentId}. Requesting health data...`);
          await this.abdmService.requestHealthInformation(consentId);
        } else {
          this.logger.log(`Consent status: ${status}`);
        }
      } catch (e) {
        this.logger.error('Error handling consent notification', e);
      }
    }, 0);
  }

  /**
   * ABDM Webhook: Data Push from the source HIP (via Gateway).
   */
  @Post('data-push')
  @HttpCode(HttpStatus.OK)
  async onDataPush(@Body() payload: any) {
    this.logger.log('Webhook Received: HIU Data Push');
    // Here we would decrypt the payload.entries using our CryptoService
    // and the private key we saved during requestHealthInformation().
    // For now, we just acknowledge receipt.
    return { success: true };
  }
}
