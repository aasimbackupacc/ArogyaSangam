import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionPlan, SubscriptionStatus } from '@prisma/client';

@Injectable()
export class SuperadminService {
  constructor(private prisma: PrismaService) {}

  async getAllHospitals() {
    return this.prisma.tenant.findMany({
      select: {
        id: true,
        name: true,
        subscriptionPlan: true,
        subscriptionStatus: true,
        createdAt: true,
        _count: {
          select: { doctors: true, patients: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async updateSubscription(
    id: string, 
    data: { plan: SubscriptionPlan, status: SubscriptionStatus }
  ) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id } });
    if (!tenant) throw new NotFoundException('Hospital not found');

    return this.prisma.tenant.update({
      where: { id },
      data: {
        subscriptionPlan: data.plan,
        subscriptionStatus: data.status,
      }
    });
  }
}
