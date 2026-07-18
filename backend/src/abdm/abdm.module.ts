import { Module } from '@nestjs/common';
import { AbdmController } from './abdm.controller';
import { AbdmService } from './abdm/abdm.service';
import { CryptoService } from './crypto/crypto.service';
import { FhirService } from './fhir/fhir.service';

@Module({
  controllers: [AbdmController],
  providers: [AbdmService, CryptoService, FhirService]
})
export class AbdmModule {}
