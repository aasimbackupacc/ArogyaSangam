import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { ReceptionistModule } from './receptionist/receptionist.module';
import { DoctorModule } from './doctor/doctor.module';
import { PatientModule } from './patient/patient.module';
import { PdfModule } from './pdf/pdf.module';
import { SuperadminModule } from './superadmin/superadmin.module';
import { PharmacyModule } from './pharmacy/pharmacy.module';
import { LaboratoryModule } from './laboratory/laboratory.module';
import { SearchModule } from './search/search.module';

import { RoomModule } from './room/room.module';
import { RadiologyModule } from './radiology/radiology.module';
import { BillingModule } from './billing/billing.module';
import { AbdmModule } from './abdm/abdm.module';
import { UploadModule } from './upload/upload.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    AdminModule,
    ReceptionistModule,
    DoctorModule,
    PatientModule,
    PdfModule,
    SuperadminModule,
    PharmacyModule,
    LaboratoryModule,
    SearchModule,
    RoomModule,
    RadiologyModule,
    BillingModule,
    AbdmModule,
    UploadModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
