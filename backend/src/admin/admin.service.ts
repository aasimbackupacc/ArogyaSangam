import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardMetrics(tenantId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalPatients, totalAppointments, totalDoctors, todaysAppointments] = await Promise.all([
      this.prisma.patient.count({ where: { tenantId } }),
      this.prisma.appointment.count({ where: { tenantId } }),
      this.prisma.doctor.count({ where: { tenantId } }),
      this.prisma.appointment.count({
        where: {
          tenantId,
          date: { gte: today, lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) },
        },
      }),
    ]);

    return { totalPatients, totalAppointments, totalDoctors, todaysAppointments };
  }

  // --- Doctors ---
  async getDoctors(tenantId: string) {
    return this.prisma.doctor.findMany({
      where: { tenantId },
      include: { user: { select: { isActive: true, phone: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createDoctor(tenantId: string, data: { name: string; phone: string; qualification: string; specialization: string; clinicName: string }) {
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
          qualification: data.qualification,
          specialization: data.specialization,
          clinicName: data.clinicName,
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
