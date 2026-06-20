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
    @Body() body: { name: string; phone: string; qualification: string; specialization: string; clinicName: string }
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
}
