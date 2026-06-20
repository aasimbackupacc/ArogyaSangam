import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PharmacyService {
  constructor(private prisma: PrismaService) {}

  async getPrescriptions(tenantId: string) {
    return this.prisma.prescription.findMany({
      where: { 
        routedPharmacies: { some: { id: tenantId } }
      },
      include: {
        patient: { select: { name: true, phone: true } },
        doctor: { select: { name: true } },
        medicines: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markDispensed(tenantId: string, id: string) {
    const prescription = await this.prisma.prescription.findUnique({
      where: { id, tenantId }
    });

    if (!prescription) {
      throw new NotFoundException('Prescription not found');
    }

    return this.prisma.prescription.update({
      where: { id },
      data: { isDispensed: true }
    });
  }
}
