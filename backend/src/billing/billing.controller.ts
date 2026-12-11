import { Controller, Get, Post, Delete, Body, Param, UseGuards, Query, Res } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { BillingService } from './billing.service';
import type { Response } from 'express';

@Controller('billing')
@UseGuards(JwtAuthGuard)
export class BillingController {
  constructor(private billingService: BillingService) {}

  @Get('patients')
  getPatients(@CurrentUser() user: any) {
    return this.billingService.getPatients(user.tenantId);
  }

  @Get('pending-discharges')
  getPendingDischarges(@CurrentUser() user: any) {
    return this.billingService.getPendingDischarges(user.tenantId);
  }

  @Get('templates')
  getTemplates(@CurrentUser() user: any) {
    return this.billingService.getTemplates(user.tenantId);
  }

  @Post('templates')
  createTemplate(@CurrentUser() user: any, @Body() data: any) {
    return this.billingService.createTemplate(user.tenantId, data);
  }

  @Delete('templates/:id')
  deleteTemplate(@CurrentUser() user: any, @Param('id') id: string) {
    return this.billingService.deleteTemplate(user.tenantId, id);
  }

  @Get('invoices')
  getInvoices(@CurrentUser() user: any, @Query('date') date?: string) {
    return this.billingService.getInvoices(user.tenantId, date);
  }

  @Post('invoices')
  createInvoice(@CurrentUser() user: any, @Body() data: any) {
    return this.billingService.createInvoice(user.tenantId, data);
  }

  @Delete('invoices/:id')
  deleteInvoice(@CurrentUser() user: any, @Param('id') id: string) {
    return this.billingService.deleteInvoice(user.tenantId, id);
  }

  @Get('invoices/:id/pdf')
  async downloadInvoicePdf(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Res() res: Response
  ) {
    const { buffer, billNumber } = await this.billingService.generateInvoicePdf(user.tenantId, id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice-${billNumber}.pdf"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }
}
