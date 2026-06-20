import { Controller, Get, Post, Put, Body, Param, UseGuards, Res, Delete } from '@nestjs/common';
import { DoctorService } from './doctor.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator';
import type { Response } from 'express';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.DOCTOR)
@Controller('doctor')
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) {}
  @Get('patients')
  getPatients(@CurrentUser() user: any) {
    return this.doctorService.getPatients(user.tenantId);
  }

  @Post('patients')
  createPatient(
    @CurrentUser() user: any,
    @Body() body: any
  ) {
    return this.doctorService.createPatient(user.tenantId, body);
  }

  @Get('appointments/today')
  getTodaysAppointments(@CurrentUser() user: any) {
    return this.doctorService.getTodaysAppointments(user.tenantId, user.id);
  }

  @Post('patients/:patientId/walkin')
  createWalkinAppointment(@CurrentUser() user: any, @Param('patientId') patientId: string) {
    return this.doctorService.createWalkinAppointment(user.tenantId, user.id, patientId);
  }

  @Get('appointments/:id')
  getAppointmentDetails(@CurrentUser() user: any, @Param('id') id: string) {
    return this.doctorService.getAppointmentDetails(user.tenantId, id);
  }

  @Get('patients/:patientId/history')
  getPatientHistory(@CurrentUser() user: any, @Param('patientId') patientId: string) {
    return this.doctorService.getPatientHistory(user.tenantId, user.id, patientId);
  }

  @Post('appointments/:appointmentId/prescription')
  createPrescription(
    @CurrentUser() user: any,
    @Param('appointmentId') appointmentId: string,
    @Body() body: any
  ) {
    return this.doctorService.createPrescription(user.tenantId, user.id, appointmentId, body);
  }

  @Put('appointments/:appointmentId/prescription/draft')
  upsertPrescriptionDraft(
    @CurrentUser() user: any,
    @Param('appointmentId') appointmentId: string,
    @Body() body: any
  ) {
    return this.doctorService.upsertPrescriptionDraft(user.tenantId, user.id, appointmentId, body);
  }

  @Get('prescriptions/:prescriptionId/pdf')
  async downloadPrescriptionPdf(
    @CurrentUser() user: any,
    @Param('prescriptionId') prescriptionId: string,
    @Res() res: Response
  ) {
    const buffer = await this.doctorService.generatePrescriptionPdf(user.tenantId, user.id, prescriptionId);
    
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Length': buffer.length,
    });
    
    res.end(buffer);
  }

  @Get('pharmacies')
  getPharmacies(@CurrentUser() user: any) {
    return this.doctorService.getPharmacies(user.id);
  }

  @Post('pharmacies/:tenantId/toggle')
  togglePharmacyShortlist(@CurrentUser() user: any, @Param('tenantId') tenantId: string) {
    return this.doctorService.togglePharmacyShortlist(user.id, tenantId);
  }

  @Get('laboratories')
  getLaboratories(@CurrentUser() user: any) {
    return this.doctorService.getLaboratories(user.id);
  }

  @Post('laboratories/:tenantId/toggle')
  toggleLaboratoryShortlist(@CurrentUser() user: any, @Param('tenantId') tenantId: string) {
    return this.doctorService.toggleLaboratoryShortlist(user.id, tenantId);
  }

  @Delete('appointments/:appointmentId')
  deleteAppointment(@CurrentUser() user: any, @Param('appointmentId') appointmentId: string) {
    return this.doctorService.deleteAppointment(user.tenantId, user.id, appointmentId);
  }

  @Put('appointments/:appointmentId/reopen')
  reopenAppointment(@CurrentUser() user: any, @Param('appointmentId') appointmentId: string) {
    return this.doctorService.reopenAppointment(user.tenantId, user.id, appointmentId);
  }
}
