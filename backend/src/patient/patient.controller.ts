import { Controller, Get, Post, Put, Body, UseGuards, Param, Res } from '@nestjs/common';
import { PatientService } from './patient.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator';
import type { Response } from 'express';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.PATIENT)
@Controller('patient')
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  @Get('profile')
  getProfile(@CurrentUser() user: any) {
    return this.patientService.getProfile(user.tenantId, user.id);
  }

  @Put('pin')
  resetPin(
    @CurrentUser() user: any,
    @Body() body?: { newPin?: string }
  ) {
    return this.patientService.resetPin(user.tenantId, user.id, body?.newPin);
  }

  @Get('appointments')
  getAppointments(@CurrentUser() user: any) {
    return this.patientService.getAppointments(user.tenantId, user.id);
  }

  @Get('doctors')
  getDoctors(@CurrentUser() user: any) {
    return this.patientService.getDoctors(user.tenantId);
  }

  @Post('appointments')
  bookAppointment(
    @CurrentUser() user: any,
    @Body() body: any
  ) {
    return this.patientService.bookAppointment(user.tenantId, user.id, body);
  }

  @Put('appointments/:id/cancel')
  cancelAppointment(
    @CurrentUser() user: any,
    @Param('id') id: string
  ) {
    return this.patientService.cancelAppointment(user.tenantId, user.id, id);
  }

  @Get('prescriptions')
  getPrescriptions(@CurrentUser() user: any) {
    return this.patientService.getPrescriptions(user.tenantId, user.id);
  }

  @Get('lab-reports')
  getLabReports(@CurrentUser() user: any) {
    return this.patientService.getLabReports(user.tenantId, user.id);
  }

  @Get('prescriptions/:prescriptionId/pdf')
  async downloadPrescriptionPdf(
    @CurrentUser() user: any,
    @Param('prescriptionId') prescriptionId: string,
    @Res() res: Response
  ) {
    const buffer = await this.patientService.generatePrescriptionPdf(user.tenantId, user.id, prescriptionId);
    
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Length': buffer.length,
    });
    
    res.end(buffer);
  }

  @Get('bills')
  getBills(@CurrentUser() user: any) {
    return this.patientService.getBills(user.tenantId, user.id);
  }

  @Get('bills/:billId/pdf')
  async downloadBillPdf(
    @CurrentUser() user: any,
    @Param('billId') billId: string,
    @Res() res: Response
  ) {
    const { buffer, billNumber } = await this.patientService.generateBillPdf(user.tenantId, user.id, billId);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice-${billNumber}.pdf"`,
      'Content-Length': buffer.length,
    });

    res.end(buffer);
  }
}
