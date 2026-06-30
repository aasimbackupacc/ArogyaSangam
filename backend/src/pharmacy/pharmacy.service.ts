import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PdfService } from '../pdf/pdf.service';

@Injectable()
export class PharmacyService {
  constructor(
    private prisma: PrismaService,
    private pdfService: PdfService
  ) {}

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

  async markDispensed(tenantId: string, id: string, body: { dispensedMedicineIds: string[] }) {
    const prescription = await this.prisma.prescription.findFirst({
      where: { id, routedPharmacies: { some: { id: tenantId } } },
      include: { medicines: true }
    });

    if (!prescription) {
      throw new NotFoundException('Prescription not found');
    }

    const dispensedMedicineIds = body?.dispensedMedicineIds || [];

    await this.prisma.$transaction(
      prescription.medicines.map((med) =>
        this.prisma.prescriptionMedicine.update({
          where: { id: med.id },
          data: { isDispensed: dispensedMedicineIds.includes(med.id) }
        })
      )
    );

    return this.prisma.prescription.update({
      where: { id },
      data: { isDispensed: true }
    });
  }

  async generatePrescriptionPdf(tenantId: string, prescriptionId: string): Promise<Buffer> {
    const prescription = await this.prisma.prescription.findFirst({
      where: { 
        id: prescriptionId, 
        routedPharmacies: { some: { id: tenantId } } 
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

    return this.pdfService.generatePrescriptionPdf(pdfData, 'medicines');
  }
}
