import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardMetrics(tenantId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    const [
      totalPatients,
      totalAppointments,
      totalDoctors,
      todaysAppointments,
      opdPatients,
      ipdPatients,
      pharmacies,
      laboratories,
      radiologies,
      beds,
      rooms,
      todaysBills,
      monthlyBills,
      yearlyBills
    ] = await Promise.all([
      this.prisma.patient.count({ where: { tenantId } }),
      this.prisma.appointment.count({ where: { tenantId } }),
      this.prisma.doctor.count({ where: { tenantId } }),
      this.prisma.appointment.count({
        where: {
          tenantId,
          date: { gte: today, lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) },
        },
      }),
      this.prisma.patient.count({
        where: { tenantId, opdVisits: { some: {} } }
      }),
      this.prisma.patient.count({
        where: { tenantId, bedAllocations: { some: {} } }
      }),
      this.prisma.pharmacist.count({ where: { tenantId } }),
      this.prisma.laboratory.count({ where: { tenantId } }),
      this.prisma.radiology.count({ where: { tenantId } }),
      this.prisma.bed.count({ where: { tenantId } }),
      this.prisma.room.count({ where: { tenantId } }),
      this.prisma.bill.aggregate({
        where: { tenantId, status: 'PAID', date: { gte: today } },
        _sum: { total: true }
      }),
      this.prisma.bill.aggregate({
        where: { tenantId, status: 'PAID', date: { gte: startOfMonth } },
        _sum: { total: true }
      }),
      this.prisma.bill.aggregate({
        where: { tenantId, status: 'PAID', date: { gte: startOfYear } },
        _sum: { total: true }
      })
    ]);

    return {
      totalPatients,
      totalAppointments,
      totalDoctors,
      todaysAppointments,
      opdPatients,
      ipdPatients,
      pharmacies,
      laboratories,
      radiologies,
      beds,
      rooms,
      todaysRevenue: todaysBills._sum.total || 0,
      monthlyRevenue: monthlyBills._sum.total || 0,
      yearlyRevenue: yearlyBills._sum.total || 0
    };
  }

  // --- Doctors ---
  async getDoctors(tenantId: string) {
    return this.prisma.doctor.findMany({
      where: { tenantId },
      include: { user: { select: { isActive: true, phone: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createDoctor(tenantId: string, data: any) {
    // Check if phone already exists in User table
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new BadRequestException('Phone number already in use');

    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: { tenantId, phone: data.phone, role: Role.DOCTOR, isActive: true },
      });

      return prisma.doctor.create({
        data: {
          tenantId,
          userId: user.id,
          name: data.name,
          phone: data.phone,
          qualification: data.qualification || '',
          specialization: data.specialization || '',
          clinicName: data.clinicName || 'N/A',
          dob: data.dob ? new Date(data.dob) : null,
          gender: data.gender || null,
          addressLine1: data.addressLine1 || null,
          addressLine2: data.addressLine2 || null,
          state: data.state || null,
          district: data.district || null,
          postalCode: data.postalCode || null,
          country: data.country || 'India',
          signatureUrl: data.signatureUrl || null,
          profileImage: data.profileImage || null,
        },
      });
    });
  }

  async updateDoctor(tenantId: string, id: string, data: any) {
    // Basic update on Doctor table
    return this.prisma.doctor.update({
      where: { id, tenantId },
      data,
    });
  }

  async toggleDoctorStatus(tenantId: string, doctorId: string, isActive: boolean) {
    const doctor = await this.prisma.doctor.findUnique({ where: { id: doctorId, tenantId } });
    if (!doctor) throw new BadRequestException('Doctor not found');

    return this.prisma.user.update({
      where: { id: doctor.userId, tenantId },
      data: { isActive },
    });
  }

  // --- Receptionists ---
  async getReceptionists(tenantId: string) {
    return this.prisma.receptionist.findMany({
      where: { tenantId },
      include: { user: { select: { isActive: true, phone: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createReceptionist(tenantId: string, data: { name: string; phone: string }) {
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new BadRequestException('Phone number already in use');

    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: { tenantId, phone: data.phone, role: Role.RECEPTIONIST, isActive: true },
      });

      return prisma.receptionist.create({
        data: {
          tenantId,
          userId: user.id,
          name: data.name,
          phone: data.phone,
        },
      });
    });
  }

  async toggleReceptionistStatus(tenantId: string, receptionistId: string, isActive: boolean) {
    const receptionist = await this.prisma.receptionist.findUnique({ where: { id: receptionistId, tenantId } });
    if (!receptionist) throw new BadRequestException('Receptionist not found');

    return this.prisma.user.update({
      where: { id: receptionist.userId, tenantId },
      data: { isActive },
    });
  }
}
