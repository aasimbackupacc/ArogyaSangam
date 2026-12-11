import { Controller, Get, Post, Body, Param, Put, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('metrics')
  getDashboardMetrics(@CurrentUser() user: any) {
    return this.adminService.getDashboardMetrics(user.tenantId);
  }

  // --- Doctors ---
  @Get('doctors')
  getDoctors(@CurrentUser() user: any) {
    return this.adminService.getDoctors(user.tenantId);
  }

  @Post('doctors')
  createDoctor(
    @CurrentUser() user: any,
    @Body() body: any
  ) {
    return this.adminService.createDoctor(user.tenantId, body);
  }

  @Put('doctors/:id')
  updateDoctor(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any
  ) {
    return this.adminService.updateDoctor(user.tenantId, id, body);
  }

  @Put('doctors/:id/status')
  toggleDoctorStatus(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { isActive: boolean }
  ) {
    return this.adminService.toggleDoctorStatus(user.tenantId, id, body.isActive);
  }

  // --- Receptionists ---
  @Get('receptionists')
  getReceptionists(@CurrentUser() user: any) {
    return this.adminService.getReceptionists(user.tenantId);
  }

  @Post('receptionists')
  createReceptionist(
    @CurrentUser() user: any,
    @Body() body: { name: string; phone: string }
  ) {
    return this.adminService.createReceptionist(user.tenantId, body);
  }

  @Put('receptionists/:id/status')
  toggleReceptionistStatus(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { isActive: boolean }
  ) {
    return this.adminService.toggleReceptionistStatus(user.tenantId, id, body.isActive);
  }

  // --- Patients ---
  @Get('patients')
  getPatients(@CurrentUser() user: any) {
    return this.adminService.getPatients(user.tenantId);
  }

  @Post('patients')
  createPatient(@CurrentUser() user: any, @Body() body: any) {
    return this.adminService.createPatient(user.tenantId, body);
  }

  // --- Appointments ---
  @Get('appointments')
  getAppointments(@CurrentUser() user: any) {
    return this.adminService.getAppointments(user.tenantId);
  }

  @Post('appointments')
  createAppointment(@CurrentUser() user: any, @Body() body: any) {
    return this.adminService.createAppointment(user.tenantId, body);
  }

  @Put('appointments/:id/status')
  updateAppointmentStatus(@CurrentUser() user: any, @Param('id') id: string, @Body() body: { status: string }) {
    return this.adminService.updateAppointmentStatus(user.tenantId, id, body.status);
  }

  // --- Pharmacies ---
  @Get('pharmacies')
  getPharmacies(@CurrentUser() user: any) {
    return this.adminService.getPharmacies(user.tenantId);
  }

  @Post('pharmacies')
  createPharmacy(@CurrentUser() user: any, @Body() body: any) {
    return this.adminService.createPharmacy(user.tenantId, body);
  }

  // --- Laboratories ---
  @Get('laboratories')
  getLaboratories(@CurrentUser() user: any) {
    return this.adminService.getLaboratories(user.tenantId);
  }

  @Post('laboratories')
  createLaboratory(@CurrentUser() user: any, @Body() body: any) {
    return this.adminService.createLaboratory(user.tenantId, body);
  }

  // --- Radiologies ---
  @Get('radiologies')
  getRadiologies(@CurrentUser() user: any) {
    return this.adminService.getRadiologies(user.tenantId);
  }

  @Post('radiologies')
  createRadiology(@CurrentUser() user: any, @Body() body: any) {
    return this.adminService.createRadiology(user.tenantId, body);
  }

  // --- Reports ---
  @Get('reports')
  getReports(@CurrentUser() user: any) {
    return this.adminService.getReports(user.tenantId);
  }

  // --- Settings ---
  @Get('settings')
  getSettings(@CurrentUser() user: any) {
    return this.adminService.getSettings(user.tenantId);
  }

  @Put('settings')
  updateSettings(@CurrentUser() user: any, @Body() body: any) {
    return this.adminService.updateSettings(user.tenantId, body);
  }
}
