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

  async getAllUsers() {
    return this.prisma.user.findMany({
      where: {
        role: {
          not: 'SUPER_ADMIN' // exclude superadmin from the list
        }
      },
      select: {
        id: true,
        name: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        tenant: {
          select: { name: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async deleteUser(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    // Hard delete - Prisma Cascade will handle related child records
    return this.prisma.user.delete({
      where: { id }
    });
  }

  async deleteHospital(id: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id } });
    if (!tenant) throw new NotFoundException('Hospital not found');

    // Hard delete - Prisma Cascade will obliterate all doctors, patients, appointments, etc.
    return this.prisma.tenant.delete({
      where: { id }
    });
  }
}
