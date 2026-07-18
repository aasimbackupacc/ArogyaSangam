import { Controller, Get, UseGuards, Request, Param, Res, Post, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { RadiologyService } from './radiology.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import type { Response } from 'express';

@Controller('radiology')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('RADIOLOGY')
export class RadiologyController {
  constructor(private readonly radiologyService: RadiologyService) {}

  @Get('prescriptions')
  async getPrescriptions(@Request() req) {
    return this.radiologyService.getPrescriptions(req.user.tenantId);
  }

  @Get('prescriptions/:id/pdf')
  async getPrescriptionsPdf(
    @Request() req,
    @Param('id') id: string,
    @Res() res: Response
  ) {
    const buffer = await this.radiologyService.generatePrescriptionPdf(req.user.tenantId, id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  @Post('prescriptions/:id/report')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
    })
  )
  async uploadReport(
    @Request() req,
    @Param('id') id: string,
    @UploadedFile() file: any
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    return this.radiologyService.uploadRadiologyReport(req.user.tenantId, id, file);
  }
}
