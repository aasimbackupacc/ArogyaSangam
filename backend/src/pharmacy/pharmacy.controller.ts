import { Controller, Get, Put, Param, UseGuards, Request, Res, Body } from '@nestjs/common';
import { PharmacyService } from './pharmacy.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import type { Response } from 'express';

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
  async markDispensed(
    @Request() req,
    @Param('id') id: string,
    @Body() body: { dispensedMedicineIds: string[] }
  ) {
    return this.pharmacyService.markDispensed(req.user.tenantId, id, body);
  }

  @Get('prescriptions/:id/pdf')
  async getPrescriptionsPdf(
    @Request() req,
    @Param('id') id: string,
    @Res() res: Response
  ) {
    const buffer = await this.pharmacyService.generatePrescriptionPdf(req.user.tenantId, id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }
}
