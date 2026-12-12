import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PdfService } from '../pdf/pdf.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class PatientService {
  constructor(
    private prisma: PrismaService,
    private pdfService: PdfService
  ) {}

  private async getPatientByUserId(tenantId: string, userId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: { user: { select: { phone: true, loginPin: true } } }
    });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return patient;
  }

  async getProfile(tenantId: string, userId: string) {
    return this.getPatientByUserId(tenantId, userId);
  }

  async resetPin(tenantId: string, userId: string, newPin?: string) {
    const patient = await this.getPatientByUserId(tenantId, userId);
    const trimmed = typeof newPin === 'string' ? newPin.trim() : '';

    if (trimmed && !/^\d{4}$/.test(trimmed)) {
      throw new BadRequestException('PIN must be exactly 4 digits');
    }

    const pin = trimmed || crypto.randomInt(1000, 10000).toString();
    const pinHash = await bcrypt.hash(pin, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: { pinHash, loginPin: pin },
    });

    return { loginPin: pin, patientId: patient.id };
  }

  async getAppointments(tenantId: string, userId: string) {
    const patient = await this.getPatientByUserId(tenantId, userId);

    return this.prisma.appointment.findMany({
      where: { patientId: patient.id }, // Removed tenantId filter so patients see appointments across all hospitals
      include: {
        doctor: { select: { name: true, specialization: true } },
        prescription: { select: { id: true, diagnosisNotes: true } }
      },
      orderBy: { date: 'desc' }
    });
  }

  async getDoctors(tenantId: string) {
    return this.prisma.doctor.findMany({
      where: { user: { isActive: true } }, // Removed tenantId filter so patients can see all doctors globally
      select: { id: true, name: true, specialization: true },
    });
  }

  async bookAppointment(tenantId: string, userId: string, data: { doctorId: string; date: Date; timeSlot?: string; reason: string }) {
    const patient = await this.getPatientByUserId(tenantId, userId);

    const doctor = await this.prisma.doctor.findUnique({ where: { id: data.doctorId } });
    if (!doctor) throw new NotFoundException('Doctor not found');

    return this.prisma.$transaction(async (prisma) => {
      const appointment = await prisma.appointment.create({
        data: {
          tenantId: doctor.tenantId, // Store the appointment under the Doctor's hospital tenant
          patientId: patient.id,
          doctorId: data.doctorId,
          date: new Date(data.date),
          timeSlot: data.timeSlot,
          reason: data.reason,
          status: 'SCHEDULED',
        },
      });

      await prisma.doctorPatient.upsert({
        where: {
          doctorId_patientId: {
            doctorId: doctor.id,
            patientId: patient.id,
          },
        },
        update: {},
        create: {
          tenantId: doctor.tenantId,
          doctorId: doctor.id,
          patientId: patient.id,
        },
      });

      return appointment;
    });
  }

  async cancelAppointment(tenantId: string, userId: string, appointmentId: string) {
    const patient = await this.getPatientByUserId(tenantId, userId);

    const appointment = await this.prisma.appointment.findFirst({
      where: { id: appointmentId, patientId: patient.id },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    if (appointment.status === 'COMPLETED') {
      throw new BadRequestException('Cannot cancel a completed consultation.');
    }

    if (appointment.status === 'CANCELLED') {
      return appointment;
    }

    return this.prisma.appointment.update({
      where: { id: appointment.id },
      data: { status: 'CANCELLED' },
    });
  }

  async getPrescriptions(tenantId: string, userId: string) {
    const patient = await this.getPatientByUserId(tenantId, userId);

    return this.prisma.prescription.findMany({
      where: { patientId: patient.id }, // Removed tenantId filter so patients see prescriptions across all hospitals
      include: {
        doctor: { select: { name: true, specialization: true } },
        appointment: { select: { date: true } },
        medicines: true,
        tests: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async generatePrescriptionPdf(tenantId: string, userId: string, prescriptionId: string): Promise<Buffer> {
    const patient = await this.getPatientByUserId(tenantId, userId);

    const prescription = await this.prisma.prescription.findFirst({
      where: { id: prescriptionId, patientId: patient.id }, // Removed tenantId filter
      include: {
        medicines: true,
        tests: true,
        patient: true,
        doctor: true,
        tenant: true,
        appointment: { include: { vitals: true } }
      }
    });

    if (!prescription) {
      throw new NotFoundException('Prescription not found');
    }

    const pdfData = {
      clinicName: prescription.tenant.name,
      doctorName: prescription.doctor.name,
      doctorQualifications: prescription.doctor.qualification,
      doctorSpecialization: prescription.doctor.specialization,
      doctorRegistrationNumber: prescription.doctor.registrationNumber,
      doctorSignatureUrl: prescription.doctor.signatureUrl,
      patientName: prescription.patient.name,
      patientAge: prescription.patient.dob ? 
        new Date().getFullYear() - new Date(prescription.patient.dob).getFullYear() : 'N/A',
      patientGender: prescription.patient.gender,
      patientPhone: prescription.patient.phone,
      patientWeight: prescription.appointment?.vitals?.weight || 'N/A',
      date: prescription.createdAt,
      opdNumber: prescription.appointment?.opdNumber || 'N/A',
      consultationType: prescription.appointment?.consultationType || 'IPD',
      vitals: prescription.appointment?.vitals || null,
      chiefComplaints: prescription.chiefComplaints,
      diagnosis: prescription.diagnosisNotes,
      advice: prescription.advice,
      followUpDate: prescription.followUpDate,
      isDispensed: prescription.isDispensed,
      medicines: prescription.medicines,
      tests: prescription.tests,
    };

    return this.pdfService.generatePrescriptionPdf(pdfData);
  }

  async getLabReports(tenantId: string, userId: string) {
    const patient = await this.getPatientByUserId(tenantId, userId);

    return this.prisma.labReport.findMany({
      where: {
        prescription: {
          patientId: patient.id // Removed tenantId filter
        }
      },
      include: {
        prescription: {
          include: {
            doctor: { select: { name: true, specialization: true } },
            tests: true
          }
        },
        labTenant: { select: { name: true } }
      },
      orderBy: { uploadedAt: 'desc' }
    });
  }

  async getBills(tenantId: string, userId: string) {
    const patient = await this.getPatientByUserId(tenantId, userId);

    return this.prisma.bill.findMany({
      where: {
        OR: [
          { patientId: patient.id },
          ...(patient.phone ? [{ patient: { phone: patient.phone } }] : []),
        ],
      },
      include: {
        items: true,
        patient: { select: { id: true, name: true, phone: true, gender: true, dob: true } },
        tenant: { select: { id: true, name: true, address: true, contactPhone: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async generateBillPdf(tenantId: string, userId: string, billId: string): Promise<{ buffer: Buffer; billNumber: string }> {
    const patient = await this.getPatientByUserId(tenantId, userId);

    const bill = await this.prisma.bill.findFirst({
      where: {
        id: billId,
        OR: [
          { patientId: patient.id },
          ...(patient.phone ? [{ patient: { phone: patient.phone } }] : []),
        ],
      },
      include: {
        items: true,
        patient: true,
        tenant: { select: { name: true, address: true, contactPhone: true } },
      },
    });

    if (!bill) {
      throw new NotFoundException('Invoice not found');
    }

    const buffer = await this.pdfService.generateInvoicePdf(bill);
    return { buffer, billNumber: bill.billNumber };
  }
}
