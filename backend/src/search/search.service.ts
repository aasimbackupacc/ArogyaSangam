import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async searchAll(city: string, query: string) {
    if (!city || !query) {
      return { doctors: [], hospitals: [], labs: [], pharmacies: [] };
    }

    const cityFilter = { contains: city, mode: 'insensitive' as any };
    const queryFilter = { contains: query, mode: 'insensitive' as any };

    // Find Doctors in the city matching the query
    const doctors = await this.prisma.doctor.findMany({
      where: {
        AND: [
          { tenant: { address: cityFilter } },
          {
            OR: [
              { name: queryFilter },
              { specialization: queryFilter },
              { clinicName: queryFilter },
            ],
          },
        ],
      },
      take: 5,
      include: {
        tenant: { select: { address: true } }
      }
    });

    // Find Hospitals (Tenants)
    const hospitals = await this.prisma.tenant.findMany({
      where: {
        address: cityFilter,
        name: queryFilter,
      },
      take: 5,
    });

    // Find Labs
    const labs = await this.prisma.laboratory.findMany({
      where: {
        address: cityFilter,
        name: queryFilter,
      },
      take: 5,
    });

    // Find Pharmacies
    const pharmacies = await this.prisma.pharmacist.findMany({
      where: {
        address: cityFilter,
        name: queryFilter,
      },
      take: 5,
    });

    return {
      doctors: doctors.map(d => ({ id: d.id, name: d.name, type: 'Doctor', desc: d.specialization, address: d.tenant?.address || '' })),
      hospitals: hospitals.map(h => ({ id: h.id, name: h.name, type: 'Hospital', desc: 'Healthcare Center', address: h.address || '' })),
      labs: labs.map(l => ({ id: l.id, name: l.name, type: 'Laboratory', desc: 'Diagnostic Center', address: l.address || '' })),
      pharmacies: pharmacies.map(p => ({ id: p.id, name: p.name, type: 'Pharmacy', desc: 'Medical Store', address: p.address || '' })),
    };
  }
}
