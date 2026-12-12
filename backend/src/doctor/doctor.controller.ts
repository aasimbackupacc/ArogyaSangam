import { Controller, Get, Post, Put, Body, Param, UseGuards, Res, Delete, Query } from '@nestjs/common';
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
  @Get('dashboard/stats')
  getDashboardStats(@CurrentUser() user: any) {
    return this.doctorService.getDashboardStats(user.tenantId, user.id);
  }

  @Get('patients')
  getPatients(@CurrentUser() user: any) {
    return this.doctorService.getPatients(user.tenantId, user.id);
  }

  @Post('patients')
  createPatient(
    @CurrentUser() user: any,
    @Body() body: any
  ) {
    return this.doctorService.createPatient(user.tenantId, user.id, body);
  }

  @Get('opd-patients')
  getOpdPatients(@CurrentUser() user: any, @Query('date') date?: string) {
    return this.doctorService.getOpdPatients(user.tenantId, user.id, date);
  }

  @Post('opd-patients/:patientId/add')
  addOpdPatient(
    @CurrentUser() user: any,
    @Param('patientId') patientId: string,
    @Body() body?: { date?: string }
  ) {
    return this.doctorService.addOpdPatient(user.tenantId, user.id, patientId, body?.date);
  }

  @Get('patients/search')
  searchPatientsGlobally(@CurrentUser() user: any, @Query('phone') phone: string) {
    return this.doctorService.searchPatientsGlobally(user.tenantId, phone);
  }

  @Get('appointments/today')
  getTodaysAppointments(@CurrentUser() user: any, @Query('date') dateString?: string) {
    return this.doctorService.getTodaysAppointments(user.tenantId, user.id, dateString);
  }

  @Get('appointments/status')
  getAppointmentStatuses(@CurrentUser() user: any) {
    return this.doctorService.getAppointmentStatuses(user.tenantId, user.id);
  }

  @Post('patients/:patientId/walkin')
  createWalkinAppointment(
    @CurrentUser() user: any,
    @Param('patientId') patientId: string,
    @Body() body?: { reason?: string }
  ) {
    return this.doctorService.createWalkinAppointment(user.tenantId, user.id, patientId, body?.reason);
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
    @Query('mode') mode: 'full' | 'medicines' | 'tests' = 'full',
    @Res() res: Response
  ) {
    const buffer = await this.doctorService.generatePrescriptionPdf(user.tenantId, user.id, prescriptionId, mode);
    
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

  @Get('pharmacies/:pharmacyTenantId/prescriptions')
  getPharmacyPrescriptions(
    @CurrentUser() user: any,
    @Param('pharmacyTenantId') pharmacyTenantId: string
  ) {
    return this.doctorService.getPharmacyPrescriptions(user.id, pharmacyTenantId);
  }

  @Get('laboratories')
  getLaboratories(@CurrentUser() user: any) {
    return this.doctorService.getLaboratories(user.id);
  }

  @Post('laboratories/:tenantId/toggle')
  toggleLaboratoryShortlist(@CurrentUser() user: any, @Param('tenantId') tenantId: string) {
    return this.doctorService.toggleLaboratoryShortlist(user.id, tenantId);
  }

  @Get('laboratories/:labTenantId/prescriptions')
  getLaboratoryPrescriptions(
    @CurrentUser() user: any,
    @Param('labTenantId') labTenantId: string
  ) {
    return this.doctorService.getLaboratoryPrescriptions(user.id, labTenantId);
  }

  @Get('radiologies')
  getRadiologies(@CurrentUser() user: any) {
    return this.doctorService.getRadiologies(user.id);
  }

  @Post('radiologies/:tenantId/toggle')
  toggleRadiologyShortlist(@CurrentUser() user: any, @Param('tenantId') tenantId: string) {
    return this.doctorService.toggleRadiologyShortlist(user.id, tenantId);
  }

  @Get('radiologies/:radiologyTenantId/prescriptions')
  getRadiologyPrescriptions(
    @CurrentUser() user: any,
    @Param('radiologyTenantId') radiologyTenantId: string
  ) {
    return this.doctorService.getRadiologyPrescriptions(user.id, radiologyTenantId);
  }

  @Delete('appointments/:appointmentId')
  deleteAppointment(@CurrentUser() user: any, @Param('appointmentId') appointmentId: string) {
    return this.doctorService.deleteAppointment(user.tenantId, user.id, appointmentId);
  }

  @Put('appointments/:appointmentId/reopen')
  reopenAppointment(@CurrentUser() user: any, @Param('appointmentId') appointmentId: string) {
    return this.doctorService.reopenAppointment(user.tenantId, user.id, appointmentId);
  }



  @Post('ipd/admissions/:id/progress-note')
  createIpdProgressNote(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('note') note: string
  ) {
    return this.doctorService.createIpdProgressNote(user.tenantId, user.id, id, note);
  }

  @Post('ipd/admissions/:id/vitals')
  createIpdVitals(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any
  ) {
    return this.doctorService.createIpdVitals(user.tenantId, user.id, id, body);
  }

  @Post('ipd/admissions/:id/prescription')
  createIpdPrescription(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any
  ) {
    return this.doctorService.createIpdPrescription(user.tenantId, user.id, id, body);
  }

  @Post('ipd/admissions/:id/discharge')
  recommendDischarge(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any
  ) {
    return this.doctorService.recommendDischarge(user.tenantId, user.id, id, body);
  }
}
