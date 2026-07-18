import { Module } from '@nestjs/common';
import { RadiologyController } from './radiology.controller';
import { RadiologyService } from './radiology.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PdfModule } from '../pdf/pdf.module';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [PrismaModule, PdfModule, UploadModule],
  controllers: [RadiologyController],
  providers: [RadiologyService]
})
export class RadiologyModule {}
