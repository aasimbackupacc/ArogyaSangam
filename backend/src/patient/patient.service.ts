import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PatientService {
  constructor(private prisma: PrismaService) {}

  private async getPatientByUserId(tenantId: string, userId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId, tenantId },
      include: { user: { select: { phone: true } } }
    });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return patient;
  }

  async getProfile(tenantId: string, userId: string) {
    return this.getPatientByUserId(tenantId, userId);
  }

  async getAppointments(tenantId: string, userId: string) {
    const patient = await this.getPatientByUserId(tenantId, userId);

    return this.prisma.appointment.findMany({
      where: { tenantId, patientId: patient.id },
      include: {
        doctor: { select: { name: true, specialization: true } },
        prescription: { select: { id: true, diagnosisNotes: true } }
      },
      orderBy: { date: 'desc' }
    });
  }

  async getDoctors(tenantId: string) {
    return this.prisma.doctor.findMany({
      where: { tenantId, user: { isActive: true } },
      select: { id: true, name: true, specialization: true },
    });
  }

  async bookAppointment(tenantId: string, userId: string, data: { doctorId: string; date: Date; reason: string }) {
    const patient = await this.getPatientByUserId(tenantId, userId);

    return this.prisma.appointment.create({
      data: {
        tenantId,
        patientId: patient.id,
        doctorId: data.doctorId,
        date: new Date(data.date),
        reason: data.reason,
        status: 'SCHEDULED',
      },
    });
  }
}
