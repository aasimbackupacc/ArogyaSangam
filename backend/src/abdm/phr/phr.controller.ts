import { Controller, Post, Body, Get, Param, Query, UseGuards, Request } from '@nestjs/common';
import { PhrService } from './phr.service';

@Controller('phr')
export class PhrController {
  constructor(private readonly phrService: PhrService) {}

  @Post('login/init')
  async loginInit(@Body() body: { abhaAddress: string }) {
    try {
      const result = await this.phrService.requestOtp(body.abhaAddress);
      return { success: true, txnId: result.transactionId || 'mock-txn-123' };
    } catch (e) {
      return { success: false, message: 'Failed to send OTP' };
    }
  }

  @Post('login/verify')
  async loginVerify(@Body() body: { txnId: string; otp: string }) {
    try {
      const result = await this.phrService.verifyOtp(body.txnId, body.otp);
      return { success: true, token: result.token || 'mock-x-token-123' };
    } catch (e) {
      return { success: false, message: 'Invalid OTP' };
    }
  }

  // @UseGuards(JwtAuthGuard) // Protect this in real implementation
  @Get('consents/:abha')
  async getConsents(@Param('abha') abha: string) {
    return await this.phrService.fetchConsentRequests(abha);
  }

  // @UseGuards(JwtAuthGuard)
  @Post('consents/:id/approve')
  async approveConsent(@Param('id') consentId: string, @Body() body: { linkedRecords: any[] }) {
    return await this.phrService.approveConsent(consentId, body.linkedRecords);
  }

  // @UseGuards(JwtAuthGuard)
  @Post('consents/:id/deny')
  async denyConsent(@Param('id') consentId: string) {
    return await this.phrService.denyConsent(consentId);
  }
}
