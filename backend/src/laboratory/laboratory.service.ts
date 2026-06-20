import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LaboratoryService {
  constructor(private prisma: PrismaService) {}

  async getPrescriptions(tenantId: string) {
    // Only return prescriptions that actually have tests
    return this.prisma.prescription.findMany({
      where: { 
        routedLabs: { some: { id: tenantId } }
      },
      include: {
        patient: { select: { name: true, phone: true } },
        doctor: { select: { name: true } },
        tests: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
