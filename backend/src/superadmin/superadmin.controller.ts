import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { SuperadminService } from './superadmin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role, SubscriptionPlan, SubscriptionStatus } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN)
@Controller('superadmin')
export class SuperadminController {
  constructor(private readonly superadminService: SuperadminService) {}

  @Get('hospitals')
  getAllHospitals() {
    return this.superadminService.getAllHospitals();
  }

  @Put('hospitals/:id/subscription')
  updateSubscription(
    @Param('id') id: string,
    @Body() body: { plan: SubscriptionPlan, status: SubscriptionStatus }
  ) {
    return this.superadminService.updateSubscription(id, body);
  }

  @Get('users')
  getAllUsers() {
    return this.superadminService.getAllUsers();
  }

  @Get('pending-requests')
  getPendingRequests() {
    return this.superadminService.getPendingRequests();
  }

  @Put('users/:id/approve')
  approveUser(@Param('id') id: string) {
    return this.superadminService.approveUser(id);
  }

  @Put('users/:id/reject')
  rejectUser(@Param('id') id: string, @Body() body: { reason?: string }) {
    return this.superadminService.rejectUser(id, body?.reason);
  }

  @Put('users/:id/status')
  toggleUserStatus(@Param('id') id: string, @Body() body: { isActive: boolean }) {
    return this.superadminService.toggleUserStatus(id, body.isActive);
  }

  @Delete('users/:id')
  deleteUser(@Param('id') id: string) {
    return this.superadminService.deleteUser(id);
  }

  @Get('dashboard-stats')
  getDashboardStats() {
    return this.superadminService.getDashboardStats();
  }

  @Get('doctors')
  getAllDoctors() {
    return this.superadminService.getAllDoctors();
  }

  @Get('patients')
  getAllPatients() {
    return this.superadminService.getAllPatients();
  }

  @Delete('hospitals/:id')
  deleteHospital(@Param('id') id: string) {
    return this.superadminService.deleteHospital(id);
  }

  @Get('logs')
  getSystemLogs() {
    return this.superadminService.getSystemLogs();
  }

  @Get('settings')
  getSettings() {
    return this.superadminService.getSettings();
  }

  @Put('settings')
  updateSettings(@Body() body: any) {
    return this.superadminService.updateSettings(body);
  }

  @Get('support/tickets')
  getSupportTickets() {
    return this.superadminService.getSupportTickets();
  }

  @Put('support/tickets/:id')
  updateSupportTicket(@Param('id') id: string, @Body() body: { status?: string; responseMessage?: string }) {
    return this.superadminService.updateSupportTicket(id, body);
  }

  @Post('support/tickets')
  createSupportTicket(@Body() body: any) {
    return this.superadminService.createSupportTicket(body);
  }
}
