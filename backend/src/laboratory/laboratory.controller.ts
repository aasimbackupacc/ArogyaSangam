import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { LaboratoryService } from './laboratory.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('laboratory')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('LABORATORY')
export class LaboratoryController {
  constructor(private readonly laboratoryService: LaboratoryService) {}

  @Get('prescriptions')
  async getPrescriptions(@Request() req) {
    return this.laboratoryService.getPrescriptions(req.user.tenantId);
  }
}
