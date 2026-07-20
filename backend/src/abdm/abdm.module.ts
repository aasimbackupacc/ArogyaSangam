import { Module } from '@nestjs/common';
import { AbdmController } from './abdm.controller';
import { AbdmService } from './abdm/abdm.service';
import { CryptoService } from './crypto/crypto.service';
import { FhirService } from './fhir/fhir.service';
import { PhrController } from './phr/phr.controller';
import { PhrService } from './phr/phr.service';

@Module({
  controllers: [AbdmController, PhrController],
  providers: [AbdmService, CryptoService, FhirService, PhrService]
})
export class AbdmModule {}
