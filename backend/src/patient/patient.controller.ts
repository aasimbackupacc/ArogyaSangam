import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { PatientService } from './patient.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.PATIENT)
@Controller('patient')
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  @Get('profile')
  getProfile(@CurrentUser() user: any) {
    return this.patientService.getProfile(user.tenantId, user.id);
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
}
