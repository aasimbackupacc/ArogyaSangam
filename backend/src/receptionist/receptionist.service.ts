import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class ReceptionistService {
  constructor(private prisma: PrismaService) {}

  // --- Patients ---
  async getPatients(tenantId: string) {
    return this.prisma.patient.findMany({
      where: { tenantId },
      include: { user: { select: { phone: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createPatient(tenantId: string, data: { name: string; phone: string; dateOfBirth: Date; gender: string; address: string; bloodGroup: string }) {
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new BadRequestException('Phone number already in use');

    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: { tenantId, phone: data.phone, role: Role.PATIENT, isActive: true },
      });

      return prisma.patient.create({
        data: {
          tenantId,
          userId: user.id,
          name: data.name,
          phone: data.phone,
          dob: new Date(data.dateOfBirth),
          gender: data.gender,
        },
      });
    });
  }

  // --- Doctors ---
  async getDoctors(tenantId: string) {
    return this.prisma.doctor.findMany({
      where: { tenantId },
      select: { id: true, name: true, specialization: true },
    });
  }

  // --- Appointments ---
  async getAppointments(tenantId: string, dateStr?: string) {
    const date = dateStr ? new Date(dateStr) : new Date();
    date.setHours(0, 0, 0, 0);

    return this.prisma.appointment.findMany({
      where: {
        tenantId,
        date: { gte: date, lt: new Date(date.getTime() + 24 * 60 * 60 * 1000) },
      },
      include: {
        patient: true,
        doctor: { select: { name: true } },
        vitals: true,
      },
      orderBy: { date: 'asc' },
    });
  }

  async bookAppointment(tenantId: string, data: { patientId: string; doctorId: string; date: Date; reason: string }) {
    return this.prisma.appointment.create({
      data: {
        tenantId,
        patientId: data.patientId,
        doctorId: data.doctorId,
        date: new Date(data.date),
        reason: data.reason,
        status: 'SCHEDULED',
      },
    });
  }

  // --- Vitals ---
  async addVitals(tenantId: string, appointmentId: string, data: { height: string; weight: string; bloodPressure: string; temperature: string }) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId, tenantId },
    });

    if (!appointment) throw new NotFoundException('Appointment not found');

    return this.prisma.vitals.create({
      data: {
        tenantId,
        appointmentId,
        patientId: appointment.patientId,
        height: parseFloat(data.height),
        weight: parseFloat(data.weight),
        bloodPressure: data.bloodPressure,
        temperature: parseFloat(data.temperature),
      },
    });
  }
}
