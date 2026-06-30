import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PdfService } from '../pdf/pdf.service';

@Injectable()
export class LaboratoryService {
  constructor(
    private prisma: PrismaService,
    private pdfService: PdfService
  ) {}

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
        labReports: {
          where: { labTenantId: tenantId }
        }
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async uploadLabReport(tenantId: string, prescriptionId: string, filename: string) {
    const prescription = await this.prisma.prescription.findFirst({
      where: { 
        id: prescriptionId, 
        routedLabs: { some: { id: tenantId } } 
      }
    });

    if (!prescription) {
      throw new NotFoundException('Prescription not found');
    }

    // Clean up any existing reports for this prescription from this lab
    await this.prisma.labReport.deleteMany({
      where: { prescriptionId, labTenantId: tenantId }
    });

    return this.prisma.labReport.create({
      data: {
        prescriptionId,
        labTenantId: tenantId,
        fileName: filename,
        fileUrl: `http://localhost:3001/uploads/${filename}`
      }
    });
  }

  async generatePrescriptionPdf(tenantId: string, prescriptionId: string): Promise<Buffer> {
    const prescription = await this.prisma.prescription.findFirst({
      where: { 
        id: prescriptionId, 
        routedLabs: { some: { id: tenantId } } 
      },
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

    return this.pdfService.generatePrescriptionPdf(pdfData, 'lab');
  }
}
