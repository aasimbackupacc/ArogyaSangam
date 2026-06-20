import { Controller, Get, Put, Param, UseGuards, Request } from '@nestjs/common';
import { PharmacyService } from './pharmacy.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('pharmacy')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PHARMACY')
export class PharmacyController {
  constructor(private readonly pharmacyService: PharmacyService) {}

  @Get('prescriptions')
  async getPrescriptions(@Request() req) {
    return this.pharmacyService.getPrescriptions(req.user.tenantId);
  }

  @Put('prescriptions/:id/dispense')
  async markDispensed(@Request() req, @Param('id') id: string) {
    return this.pharmacyService.markDispensed(req.user.tenantId, id);
  }
}
