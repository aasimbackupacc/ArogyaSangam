import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ReceptionistService } from './receptionist.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.RECEPTIONIST)
@Controller('receptionist')
export class ReceptionistController {
  constructor(private readonly receptionistService: ReceptionistService) {}

  @Get('patients')
  getPatients(@CurrentUser() user: any) {
    return this.receptionistService.getPatients(user.tenantId);
  }

  @Post('patients')
  createPatient(
    @CurrentUser() user: any,
    @Body() body: any
  ) {
    return this.receptionistService.createPatient(user.tenantId, body);
  }

  @Get('doctors')
  getDoctors(@CurrentUser() user: any) {
    return this.receptionistService.getDoctors(user.tenantId);
  }

  @Get('appointments')
  getAppointments(
    @CurrentUser() user: any,
    @Query('date') date?: string
  ) {
    return this.receptionistService.getAppointments(user.tenantId, date);
  }

  @Post('appointments')
  bookAppointment(
    @CurrentUser() user: any,
    @Body() body: any
  ) {
    return this.receptionistService.bookAppointment(user.tenantId, body);
  }

  @Post('appointments/:id/vitals')
  addVitals(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any
  ) {
    return this.receptionistService.addVitals(user.tenantId, id, body);
  }
}
