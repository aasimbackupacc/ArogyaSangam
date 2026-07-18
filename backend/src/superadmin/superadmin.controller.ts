import { Controller, Get, Put, Delete, Param, Body, UseGuards } from '@nestjs/common';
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

  @Delete('users/:id')
  deleteUser(@Param('id') id: string) {
    return this.superadminService.deleteUser(id);
  }

  @Delete('hospitals/:id')
  deleteHospital(@Param('id') id: string) {
    return this.superadminService.deleteHospital(id);
  }
}
