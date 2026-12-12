import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PdfService } from '../pdf/pdf.service';
import { Role, ApprovalStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class DoctorService {
  constructor(
    private prisma: PrismaService,
    private pdfService: PdfService
  ) {}

  private async getDoctorByUserId(tenantId: string, userId: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { userId, tenantId },
      include: { tenant: true }
    });
    if (!doctor) throw new NotFoundException('Doctor profile not found');
    return doctor;
  }
  async getDashboardStats(tenantId: string, userId: string) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);
    const [opdPatients, ipdPatients, appointments] = await Promise.all([
      this.prisma.patient.count({
        where: { tenantId, opdVisits: { some: { doctorId: doctor.id } } }
      }),
      this.prisma.patient.count({
        where: { tenantId, bedAllocations: { some: { doctorId: doctor.id } } }
      }),
      this.prisma.appointment.count({
        where: { tenantId, doctorId: doctor.id }
      })
    ]);
    return { opdPatients, ipdPatients, appointments };
  }

  async getPatients(tenantId: string, userId: string) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);
    return this.prisma.patient.findMany({
      where: {
        OR: [
          { tenantId },
          { savedByDoctors: { some: { doctorId: doctor.id } } },
          { opdVisits: { some: { doctorId: doctor.id } } },
          { appointments: { some: { doctorId: doctor.id } } },
          { bedAllocations: { some: { doctorId: doctor.id } } }
        ]
      },
      include: {
        user: { select: { id: true, phone: true, loginPin: true, isActive: true, createdAt: true } },
        appointments: {
          where: { doctorId: doctor.id },
          orderBy: { date: 'desc' },
          take: 5,
          include: {
            vitals: true,
            prescription: {
              select: {
                id: true,
                prescriptionNumber: true,
                diagnosisNotes: true,
                medicines: { select: { id: true, medicineName: true } },
                tests: { select: { id: true, testName: true } },
              },
            },
          },
        },
        opdVisits: {
          where: { doctorId: doctor.id },
          orderBy: { visitDate: 'desc' },
          take: 5,
        },
        bedAllocations: {
          where: { doctorId: doctor.id },
          orderBy: { admittedAt: 'desc' },
          take: 3,
          include: {
            bed: {
              include: {
                room: true,
              },
            },
          },
        },
        _count: {
          select: {
            appointments: true,
            prescriptions: true,
            opdVisits: true,
            bedAllocations: true,
            bills: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private parseDateRange(date?: string) {
    if (!date) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const [year, month, day] = date.split('-').map(Number);
      return {
        startOfDay: new Date(year, month - 1, day, 0, 0, 0, 0),
        endOfDay: new Date(year, month - 1, day, 23, 59, 59, 999),
      };
    }
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return null;
    const startOfDay = new Date(parsed);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(parsed);
    endOfDay.setHours(23, 59, 59, 999);
    return { startOfDay, endOfDay };
  }

  async getOpdPatients(tenantId: string, userId: string, date?: string) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);
    const dateRange = this.parseDateRange(date);

    const [appointments, visits] = await Promise.all([
      this.prisma.appointment.findMany({
        where: {
          tenantId,
          doctorId: doctor.id,
          status: { not: 'CANCELLED' },
          ...(dateRange ? { date: { gte: dateRange.startOfDay, lte: dateRange.endOfDay } } : {}),
        },
        include: {
          patient: true,
        },
        orderBy: { date: 'asc' },
      }),
      this.prisma.opdVisit.findMany({
        where: {
          tenantId,
          doctorId: doctor.id,
          ...(dateRange ? { visitDate: { gte: dateRange.startOfDay, lte: dateRange.endOfDay } } : {}),
        },
        include: {
          patient: true,
        },
        orderBy: { visitDate: 'desc' },
      }),
    ]);

    const patientsMap = new Map<string, any>();

    appointments.forEach((appt) => {
      const isWalkinReason = /walk-?in/i.test(appt.reason || '');
      const opdType = isWalkinReason ? 'WALK_IN' : 'APPOINTMENT';
      const existing = patientsMap.get(appt.patientId);

      // Prefer scheduled/booked APPOINTMENT details over a secondary walk-in entry on the same day
      if (!existing || (existing.opdType === 'WALK_IN' && opdType === 'APPOINTMENT')) {
        patientsMap.set(appt.patientId, {
          ...appt.patient,
          opdType,
          appointmentId: appt.id,
          appointmentStatus: appt.status,
          timeSlot: appt.timeSlot || null,
          reason: appt.reason || null,
          visitDate: appt.date,
        });
      }
    });

    visits.forEach((v) => {
      if (!patientsMap.has(v.patientId)) {
        patientsMap.set(v.patientId, {
          ...v.patient,
          opdType: 'WALK_IN',
          appointmentId: null,
          appointmentStatus: null,
          timeSlot: null,
          reason: 'Walk-in OPD Visit',
          visitDate: v.visitDate,
        });
      }
    });

    return Array.from(patientsMap.values());
  }

  async addOpdPatient(tenantId: string, userId: string, patientId: string, date?: string) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);
    
    const patient = await this.prisma.patient.findFirst({
      where: {
        id: patientId,
        OR: [
          { tenantId },
          { savedByDoctors: { some: { doctorId: doctor.id } } },
          { appointments: { some: { doctorId: doctor.id } } },
        ],
      }
    });
    
    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    await this.prisma.doctorPatient.upsert({
      where: {
        doctorId_patientId: {
          doctorId: doctor.id,
          patientId,
        },
      },
      update: {},
      create: {
        tenantId,
        doctorId: doctor.id,
        patientId,
      },
    });

    let visitDate = new Date();
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const todayStr = new Date().toLocaleDateString('en-CA');
      if (date !== todayStr) {
        const [year, month, day] = date.split('-').map(Number);
        visitDate = new Date(year, month - 1, day, 12, 0, 0, 0);
      }
    }

    await this.prisma.opdVisit.create({
      data: {
        tenantId,
        doctorId: doctor.id,
        patientId,
        visitDate,
      }
    });
    
    return { success: true, message: 'Patient added to OPD list' };
  }

  async searchPatientsGlobally(tenantId: string, phone: string) {
    if (!phone) return [];
    
    return this.prisma.patient.findMany({
      where: {
        phone: {
          contains: phone,
        },
        OR: [
          { tenantId },
          { savedByDoctors: { some: { tenantId } } },
          { appointments: { some: { tenantId } } },
        ],
      },
      take: 20,
    });
  }

  async createPatient(
    tenantId: string,
    doctorUserId: string,
    data: {
      name: string;
      phone: string;
      dob?: string | Date;
      dateOfBirth?: string | Date;
      gender?: string;
      address?: string;
      addressLine1?: string;
      city?: string;
      state?: string;
      bloodGroup?: string;
    },
  ) {
    const cleanName = data.name?.trim();
    if (!cleanName) throw new BadRequestException('Patient name is required');

    const cleanPhone = data.phone?.trim();
    if (!cleanPhone) throw new BadRequestException('Phone number is required');

    const doctor = await this.getDoctorByUserId(tenantId, doctorUserId);

    const existingUser = await this.prisma.user.findUnique({ where: { phone: cleanPhone } });
    if (existingUser && existingUser.role !== Role.PATIENT) {
      throw new ConflictException('This mobile number is already registered with a non-patient account');
    }

    const existingPatient = await this.prisma.patient.findFirst({
      where: existingUser
        ? { OR: [{ userId: existingUser.id }, { phone: cleanPhone }] }
        : { phone: cleanPhone },
      include: {
        user: { select: { id: true, phone: true, loginPin: true, isActive: true, createdAt: true } },
      },
    });

    const rawDob = data.dob || data.dateOfBirth;
    const parsedDob = rawDob ? new Date(rawDob) : null;
    const dob = parsedDob && !Number.isNaN(parsedDob.getTime()) ? parsedDob : null;
    const gender = data.gender || null;
    const addressLine1 = data.addressLine1?.trim() || data.address?.trim() || null;

    if (existingPatient) {
      let patientUser = existingPatient.user;

      if (!existingPatient.userId) {
        const generatedPin = crypto.randomInt(1000, 10000).toString();
        const generatedPinHash = await bcrypt.hash(generatedPin, 10);

        const linkedUser = existingUser
          ? await this.prisma.user.update({
              where: { id: existingUser.id },
              data: existingUser.pinHash
                ? { isActive: true, approvalStatus: ApprovalStatus.APPROVED }
                : { pinHash: generatedPinHash, loginPin: generatedPin, isActive: true, approvalStatus: ApprovalStatus.APPROVED },
              select: { id: true, phone: true, loginPin: true, isActive: true, createdAt: true },
            })
          : await this.prisma.user.create({
              data: {
                tenantId: existingPatient.tenantId,
                name: cleanName,
                phone: cleanPhone,
                role: Role.PATIENT,
                isActive: true,
                approvalStatus: ApprovalStatus.APPROVED,
                pinHash: generatedPinHash,
                loginPin: generatedPin,
              },
              select: { id: true, phone: true, loginPin: true, isActive: true, createdAt: true },
            });

        await this.prisma.patient.update({
          where: { id: existingPatient.id },
          data: { userId: linkedUser.id },
        });
        patientUser = linkedUser;
      }

      await this.prisma.doctorPatient.upsert({
        where: {
          doctorId_patientId: {
            doctorId: doctor.id,
            patientId: existingPatient.id,
          },
        },
        update: {},
        create: {
          tenantId,
          doctorId: doctor.id,
          patientId: existingPatient.id,
        },
      });

      return {
        ...existingPatient,
        userId: patientUser?.id || existingPatient.userId,
        user: patientUser,
        pin: patientUser?.loginPin || null,
      };
    }

    const generatedPin = crypto.randomInt(1000, 10000).toString();
    const generatedPinHash = await bcrypt.hash(generatedPin, 10);

    return this.prisma.$transaction(async (prisma) => {
      const user = existingUser
        ? await prisma.user.update({
            where: { id: existingUser.id },
            data: existingUser.pinHash
              ? { isActive: true, approvalStatus: ApprovalStatus.APPROVED }
              : { pinHash: generatedPinHash, loginPin: generatedPin, isActive: true, approvalStatus: ApprovalStatus.APPROVED },
          })
        : await prisma.user.create({
            data: {
              tenantId,
              name: cleanName,
              phone: cleanPhone,
              role: Role.PATIENT,
              isActive: true,
              approvalStatus: ApprovalStatus.APPROVED,
              pinHash: generatedPinHash,
              loginPin: generatedPin,
            },
          });

      const createdPatient = await prisma.patient.create({
        data: {
          tenantId,
          userId: user.id,
          name: cleanName,
          phone: cleanPhone,
          dob,
          gender,
          addressLine1,
          city: data.city?.trim() || null,
          state: data.state?.trim() || null,
          bloodGroup: data.bloodGroup || null,
        },
        include: {
          user: { select: { id: true, phone: true, loginPin: true, isActive: true, createdAt: true } },
        },
      });

      await prisma.doctorPatient.upsert({
        where: {
          doctorId_patientId: {
            doctorId: doctor.id,
            patientId: createdPatient.id,
          },
        },
        update: {},
        create: {
          tenantId,
          doctorId: doctor.id,
          patientId: createdPatient.id,
        },
      });

      return {
        ...createdPatient,
        pin: createdPatient.user?.loginPin || generatedPin,
      };
    });
  }

  async getTodaysAppointments(tenantId: string, userId: string, dateString?: string) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);
    
    let targetDate = new Date();
    if (dateString) {
      targetDate = new Date(dateString);
    }
    targetDate.setHours(0, 0, 0, 0);

    return this.prisma.appointment.findMany({
      where: {
        tenantId,
        doctorId: doctor.id,
        date: { gte: targetDate, lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000) },
      },
      include: {
        patient: true,
        vitals: true,
      },
      orderBy: { date: 'asc' }
    });
  }

  async getAppointmentStatuses(tenantId: string, userId: string) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);
    
    return this.prisma.appointment.findMany({
      where: {
        tenantId,
        doctorId: doctor.id,
      },
      select: {
        date: true,
        status: true,
      }
    });
  }

  async createWalkinAppointment(tenantId: string, userId: string, patientId: string, reason?: string) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);

    const existingAppointment = await this.prisma.appointment.findFirst({
      where: {
        tenantId,
        patientId,
        doctorId: doctor.id,
        status: 'IN_CONSULTATION',
      },
      orderBy: {
        date: 'desc'
      }
    });

    if (existingAppointment) {
      return existingAppointment;
    }

    const now = new Date();
    const timeSlot = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const appointment = await this.prisma.appointment.create({
      data: {
        tenantId,
        patientId,
        doctorId: doctor.id,
        date: now,
        timeSlot,
        reason: reason?.trim() || 'Direct Walk-in Consultation',
        status: 'IN_CONSULTATION',
      }
    });

    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const existingVisit = await this.prisma.opdVisit.findFirst({
      where: {
        tenantId,
        doctorId: doctor.id,
        patientId,
        visitDate: { gte: startOfDay },
      },
    });
    if (!existingVisit) {
      await this.prisma.opdVisit.create({
        data: {
          tenantId,
          doctorId: doctor.id,
          patientId,
          visitDate: now,
        },
      });
    }
    
    await this.prisma.doctorPatient.upsert({
      where: {
        doctorId_patientId: {
          doctorId: doctor.id,
          patientId,
        },
      },
      update: {},
      create: {
        tenantId,
        doctorId: doctor.id,
        patientId,
      },
    });

    return appointment;
  }

  async getAppointmentDetails(tenantId: string, appointmentId: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId, tenantId },
      include: { 
        patient: true, 
        vitals: true, 
        prescription: {
          include: { medicines: true, tests: true }
        }, 
        doctor: true 
      },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');
    return appointment;
  }

  async deleteAppointment(tenantId: string, userId: string, appointmentId: string) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);

    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId, tenantId, doctorId: doctor.id },
      include: { prescription: true, vitals: true }
    });

    if (!appointment) throw new NotFoundException('Appointment not found');

    return this.prisma.$transaction(async (prisma) => {
      if (appointment.prescription) {
        await prisma.prescriptionMedicine.deleteMany({ where: { prescriptionId: appointment.prescription.id } });
        await prisma.prescriptionTest.deleteMany({ where: { prescriptionId: appointment.prescription.id } });
        await prisma.prescription.delete({ where: { id: appointment.prescription.id } });
      }
      if (appointment.vitals) {
        await prisma.vitals.delete({ where: { appointmentId } });
      }
      return prisma.appointment.delete({ where: { id: appointmentId } });
    });
  }

  async reopenAppointment(tenantId: string, userId: string, appointmentId: string) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);
    
    return this.prisma.appointment.update({
      where: { id: appointmentId, tenantId, doctorId: doctor.id },
      data: { status: 'IN_CONSULTATION' }
    });
  }

  async getPatientHistory(tenantId: string, userId: string, patientId: string) {
    await this.getDoctorByUserId(tenantId, userId); // Ensure doctor exists
    
    return this.prisma.appointment.findMany({
      where: { 
        tenantId, 
        patientId, 
        status: { in: ['COMPLETED', 'IN_CONSULTATION'] }
      },
      include: {
        vitals: true,
        prescription: {
          include: { medicines: true, tests: true }
        },
        doctor: { select: { name: true, specialization: true } }
      },
      orderBy: { date: 'desc' }
    });
  }

  async createPrescription(tenantId: string, userId: string, appointmentId: string, data: any) {
    console.log('--- createPrescription Payload ---', JSON.stringify(data, null, 2));
    const doctor = await this.getDoctorByUserId(tenantId, userId);
    
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId, tenantId },
      include: { patient: true }
    });

    if (!appointment) throw new NotFoundException('Appointment not found');

    try {
      return await this.prisma.$transaction(async (prisma) => {
        // Update Appointment with visit details and COMPLETED status
      await prisma.appointment.update({
        where: { id: appointmentId },
        data: {
          opdNumber: data.opdNumber,
          consultationType: data.consultationType,
          status: 'COMPLETED'
        }
      });

      // Add Vitals
      if (data.vitals) {
        await prisma.vitals.upsert({
          where: { appointmentId },
          create: {
            tenantId,
            patientId: appointment.patientId,
            appointmentId,
            bloodPressure: data.vitals.bloodPressure,
            pulseRate: data.vitals.pulseRate ? parseInt(data.vitals.pulseRate) : null,
            temperature: data.vitals.temperature ? parseFloat(data.vitals.temperature) : null,
            weight: data.vitals.weight ? parseFloat(data.vitals.weight) : null,
            spo2: data.vitals.spo2 ? parseFloat(data.vitals.spo2) : null,
            sugarLevel: data.vitals.sugarLevel,
            respiratoryRate: data.vitals.respiratoryRate ? parseInt(data.vitals.respiratoryRate) : null,
          },
          update: {
            bloodPressure: data.vitals.bloodPressure,
            pulseRate: data.vitals.pulseRate ? parseInt(data.vitals.pulseRate) : null,
            temperature: data.vitals.temperature ? parseFloat(data.vitals.temperature) : null,
            weight: data.vitals.weight ? parseFloat(data.vitals.weight) : null,
            spo2: data.vitals.spo2 ? parseFloat(data.vitals.spo2) : null,
            sugarLevel: data.vitals.sugarLevel,
            respiratoryRate: data.vitals.respiratoryRate ? parseInt(data.vitals.respiratoryRate) : null,
          }
        });
      }

      // Upsert Prescription
      let prescription = await prisma.prescription.findUnique({ where: { appointmentId } });
      const routedPharmaciesData = data.routedPharmacyTenantIds?.map((id: string) => ({ id })) || [];
      const routedLabsData = data.routedLabTenantIds?.map((id: string) => ({ id })) || [];
      const routedRadiologiesData = data.routedRadiologyTenantIds?.map((id: string) => ({ id })) || [];

      const prescriptionData = {
        tenantId,
        appointmentId,
        doctorId: doctor.id,
        patientId: appointment.patientId,
        prescriptionNumber: prescription ? prescription.prescriptionNumber : `PR-${Date.now()}`,
        chiefComplaints: data.chiefComplaints || null,
        diagnosisNotes: data.diagnosis || null,
        clinicalNotes: data.notes || null,
        advice: data.advice || null,
        followUpDate: data.followUpDate ? (data.followUpDate.includes('/') ? new Date(data.followUpDate.split('/').reverse().join('-')) : new Date(data.followUpDate)) : null,
      };

      if (prescription) {
        prescription = await prisma.prescription.update({
          where: { appointmentId },
          data: {
            ...prescriptionData,
            routedPharmacies: { set: routedPharmaciesData },
            routedLabs: { set: routedLabsData },
            routedRadiologies: { set: routedRadiologiesData }
          }
        });
        await prisma.prescriptionMedicine.deleteMany({ where: { prescriptionId: prescription.id } });
        await prisma.prescriptionTest.deleteMany({ where: { prescriptionId: prescription.id } });
      } else {
        prescription = await prisma.prescription.create({
          data: {
            ...prescriptionData,
            routedPharmacies: { connect: routedPharmaciesData },
            routedLabs: { connect: routedLabsData },
            routedRadiologies: { connect: routedRadiologiesData }
          }
        });
      }

      // Add medicines
      if (data.medicines && data.medicines.length > 0) {
        await prisma.prescriptionMedicine.createMany({
          data: data.medicines.map((m: any) => ({
            prescriptionId: prescription!.id,
            medicineName: m.name,
            strength: m.strength,
            dosage: m.dosage,
            route: m.route,
            timing: m.timing,
            duration: m.duration,
            notes: m.notes,
          }))
        });
      }

      // Add tests
      if (data.tests && data.tests.length > 0) {
        await prisma.prescriptionTest.createMany({
          data: data.tests.map((t: any) => ({
            prescriptionId: prescription!.id,
            testName: t.name,
            notes: t.notes,
          }))
        });
      }

      // Mark appointment as COMPLETED
      await prisma.appointment.update({
        where: { id: appointmentId },
        data: { status: 'COMPLETED' }
      });

      return prescription;
    });
    } catch (err: any) {
      require('fs').writeFileSync('/tmp/err.log', err.stack || err.message || String(err));
      throw err;
    }
  }

  async upsertPrescriptionDraft(tenantId: string, userId: string, appointmentId: string, data: any) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);
    
    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId, tenantId },
      include: { patient: true }
    });

    if (!appointment) throw new NotFoundException('Appointment not found');

    return this.prisma.$transaction(async (prisma) => {
      // Update Appointment with visit details, change status to IN_CONSULTATION if it is SCHEDULED
      await prisma.appointment.update({
        where: { id: appointmentId },
        data: {
          opdNumber: data.opdNumber || null,
          consultationType: data.consultationType || null,
          status: appointment.status === 'SCHEDULED' ? 'IN_CONSULTATION' : appointment.status,
        }
      });

      // Add Vitals
      if (data.vitals) {
        await prisma.vitals.upsert({
          where: { appointmentId },
          create: {
            tenantId,
            patientId: appointment.patientId,
            appointmentId,
            bloodPressure: data.vitals.bloodPressure,
            pulseRate: data.vitals.pulseRate ? parseInt(data.vitals.pulseRate) : null,
            temperature: data.vitals.temperature ? parseFloat(data.vitals.temperature) : null,
            weight: data.vitals.weight ? parseFloat(data.vitals.weight) : null,
            spo2: data.vitals.spo2 ? parseFloat(data.vitals.spo2) : null,
            sugarLevel: data.vitals.sugarLevel,
            respiratoryRate: data.vitals.respiratoryRate ? parseInt(data.vitals.respiratoryRate) : null,
          },
          update: {
            bloodPressure: data.vitals.bloodPressure,
            pulseRate: data.vitals.pulseRate ? parseInt(data.vitals.pulseRate) : null,
            temperature: data.vitals.temperature ? parseFloat(data.vitals.temperature) : null,
            weight: data.vitals.weight ? parseFloat(data.vitals.weight) : null,
            spo2: data.vitals.spo2 ? parseFloat(data.vitals.spo2) : null,
            sugarLevel: data.vitals.sugarLevel,
            respiratoryRate: data.vitals.respiratoryRate ? parseInt(data.vitals.respiratoryRate) : null,
          }
        });
      }

      // Upsert Prescription
      let prescription = await prisma.prescription.findUnique({ where: { appointmentId } });
      const routedPharmaciesData = data.routedPharmacyTenantIds?.map((id: string) => ({ id })) || [];
      const routedLabsData = data.routedLabTenantIds?.map((id: string) => ({ id })) || [];
      const routedRadiologiesData = data.routedRadiologyTenantIds?.map((id: string) => ({ id })) || [];

      const prescriptionData = {
        tenantId,
        appointmentId,
        doctorId: doctor.id,
        patientId: appointment.patientId,
        prescriptionNumber: prescription ? prescription.prescriptionNumber : `PR-${Date.now()}`,
        chiefComplaints: data.chiefComplaints || null,
        diagnosisNotes: data.diagnosis || null,
        clinicalNotes: data.notes || null,
        advice: data.advice || null,
        followUpDate: data.followUpDate ? (data.followUpDate.includes('/') ? new Date(data.followUpDate.split('/').reverse().join('-')) : new Date(data.followUpDate)) : null,
      };

      if (prescription) {
        prescription = await prisma.prescription.update({
          where: { appointmentId },
          data: {
            ...prescriptionData,
            routedPharmacies: { set: routedPharmaciesData },
            routedLabs: { set: routedLabsData },
            routedRadiologies: { set: routedRadiologiesData }
          }
        });
        // Clear old medicines and tests to replace
        await prisma.prescriptionMedicine.deleteMany({ where: { prescriptionId: prescription.id } });
        await prisma.prescriptionTest.deleteMany({ where: { prescriptionId: prescription.id } });
      } else {
        prescription = await prisma.prescription.create({
          data: {
            ...prescriptionData,
            routedPharmacies: { connect: routedPharmaciesData },
            routedLabs: { connect: routedLabsData },
            routedRadiologies: { connect: routedRadiologiesData }
          }
        });
      }

      // Add medicines
      if (data.medicines && data.medicines.length > 0) {
        await prisma.prescriptionMedicine.createMany({
          data: data.medicines.map((m: any) => ({
            prescriptionId: prescription!.id,
            medicineName: m.name,
            strength: m.strength,
            dosage: m.dosage,
            route: m.route,
            timing: m.timing,
            duration: m.duration,
            notes: m.notes,
          }))
        });
      }

      // Add tests
      if (data.tests && data.tests.length > 0) {
        await prisma.prescriptionTest.createMany({
          data: data.tests.map((t: any) => ({
            prescriptionId: prescription!.id,
            testName: t.name,
            notes: t.notes,
          }))
        });
      }

      return prescription;
    });
  }

  async getPrescription(tenantId: string, prescriptionId: string) {
    const prescription = await this.prisma.prescription.findUnique({
      where: { id: prescriptionId, tenantId },
      include: {
        medicines: true,
        tests: true,
        patient: true,
        doctor: true,
        tenant: true,
        appointment: { include: { vitals: true } }
      }
    });

    if (!prescription) throw new NotFoundException('Prescription not found');

    return prescription;
  }

  async generatePrescriptionPdf(
    tenantId: string, 
    userId: string, 
    prescriptionId: string,
    mode: 'full' | 'medicines' | 'tests' = 'full'
  ): Promise<Buffer> {
    const prescription = await this.getPrescription(tenantId, prescriptionId);

    // format for PDF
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

    return this.pdfService.generatePrescriptionPdf(pdfData, mode);
  }

  async getPharmacies(userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId }, include: { shortlistedPharmacies: true } });
    const shortlistedIds = new Set(doctor?.shortlistedPharmacies.map(p => p.id) || []);
    
    const allPharmacies = await this.prisma.tenant.findMany({
      where: { users: { some: { role: 'PHARMACY' } } },
      select: { id: true, name: true, address: true }
    });

    return allPharmacies.map(p => ({
      ...p,
      isShortlisted: shortlistedIds.has(p.id)
    }));
  }

  async togglePharmacyShortlist(userId: string, tenantId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId }, include: { shortlistedPharmacies: true } });
    if (!doctor) throw new NotFoundException('Doctor not found');

    const isShortlisted = doctor.shortlistedPharmacies.some(p => p.id === tenantId);
    
    await this.prisma.doctor.update({
      where: { id: doctor.id },
      data: {
        shortlistedPharmacies: isShortlisted 
          ? { disconnect: { id: tenantId } }
          : { connect: { id: tenantId } }
      }
    });
    return { success: true };
  }

  async getLaboratories(userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId }, include: { shortlistedLabs: true } });
    const shortlistedIds = new Set(doctor?.shortlistedLabs.map(l => l.id) || []);
    
    const allLabs = await this.prisma.tenant.findMany({
      where: { users: { some: { role: 'LABORATORY' } } },
      select: { id: true, name: true, address: true }
    });

    return allLabs.map(l => ({
      ...l,
      isShortlisted: shortlistedIds.has(l.id)
    }));
  }

  async toggleLaboratoryShortlist(userId: string, tenantId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId }, include: { shortlistedLabs: true } });
    if (!doctor) throw new NotFoundException('Doctor not found');

    const isShortlisted = doctor.shortlistedLabs.some(l => l.id === tenantId);
    
    await this.prisma.doctor.update({
      where: { id: doctor.id },
      data: {
        shortlistedLabs: isShortlisted 
          ? { disconnect: { id: tenantId } }
          : { connect: { id: tenantId } }
      }
    });
    return { success: true };
  }

  async getPharmacyPrescriptions(userId: string, pharmacyTenantId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new NotFoundException('Doctor not found');

    return this.prisma.prescription.findMany({
      where: {
        doctorId: doctor.id,
        routedPharmacies: { some: { id: pharmacyTenantId } }
      },
      include: {
        patient: { select: { name: true, phone: true } },
        medicines: true,
        tests: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getLaboratoryPrescriptions(userId: string, labTenantId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new NotFoundException('Doctor not found');

    return this.prisma.prescription.findMany({
      where: {
        doctorId: doctor.id,
        routedLabs: { some: { id: labTenantId } }
      },
      include: {
        patient: { select: { name: true, phone: true } },
        tests: true,
        labReports: {
          where: { labTenantId: labTenantId }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getRadiologies(userId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId }, include: { shortlistedRadiologies: true } });
    const shortlistedIds = new Set(doctor?.shortlistedRadiologies.map(l => l.id) || []);
    
    const allRadiologies = await this.prisma.tenant.findMany({
      where: { users: { some: { role: 'RADIOLOGY' } } },
      select: { id: true, name: true, address: true }
    });

    return allRadiologies.map(l => ({
      ...l,
      isShortlisted: shortlistedIds.has(l.id)
    }));
  }

  async toggleRadiologyShortlist(userId: string, tenantId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId }, include: { shortlistedRadiologies: true } });
    if (!doctor) throw new NotFoundException('Doctor not found');

    const isShortlisted = doctor.shortlistedRadiologies.some(l => l.id === tenantId);
    
    await this.prisma.doctor.update({
      where: { id: doctor.id },
      data: {
        shortlistedRadiologies: isShortlisted 
          ? { disconnect: { id: tenantId } }
          : { connect: { id: tenantId } }
      }
    });
    return { success: true };
  }

  async getRadiologyPrescriptions(userId: string, radiologyTenantId: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new NotFoundException('Doctor not found');

    return this.prisma.prescription.findMany({
      where: {
        doctorId: doctor.id,
        routedRadiologies: { some: { id: radiologyTenantId } }
      },
      include: {
        patient: { select: { name: true, phone: true } },
        tests: true,
        labReports: {
          where: { labTenantId: radiologyTenantId }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }



  async createIpdProgressNote(tenantId: string, userId: string, id: string, note: string) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);
    const admission = await this.prisma.bedAllocation.findFirst({ where: { id, tenantId } });
    if (!admission) throw new NotFoundException('Admission not found');

    return this.prisma.ipdProgressNote.create({
      data: {
        tenantId,
        bedAllocationId: id,
        doctorId: doctor.id,
        note
      }
    });
  }

  async createIpdVitals(tenantId: string, userId: string, id: string, data: any) {
    await this.getDoctorByUserId(tenantId, userId);
    const admission = await this.prisma.bedAllocation.findFirst({ where: { id, tenantId } });
    if (!admission) throw new NotFoundException('Admission not found');

    return this.prisma.vitals.create({
      data: {
        tenantId,
        patientId: admission.patientId,
        bedAllocationId: id,
        height: data.height ? parseFloat(data.height) : null,
        weight: data.weight ? parseFloat(data.weight) : null,
        bloodPressure: data.bloodPressure || null,
        temperature: data.temperature ? parseFloat(data.temperature) : null,
        pulseRate: data.pulseRate ? parseInt(data.pulseRate) : null,
        spo2: data.spo2 ? parseFloat(data.spo2) : null,
        sugarLevel: data.sugarLevel || null,
        respiratoryRate: data.respiratoryRate ? parseInt(data.respiratoryRate) : null
      }
    });
  }

  async createIpdPrescription(tenantId: string, userId: string, id: string, data: any) {
    const doctor = await this.getDoctorByUserId(tenantId, userId);
    const admission = await this.prisma.bedAllocation.findFirst({ where: { id, tenantId } });
    if (!admission) throw new NotFoundException('Admission not found');

    const prescriptionNumber = `PR-IPD-${Date.now()}`;
    
    const routedPharmaciesData = data.routedPharmacyTenantIds?.map((id: string) => ({ id })) || [];
    const routedLabsData = data.routedLabTenantIds?.map((id: string) => ({ id })) || [];
    const routedRadiologiesData = data.routedRadiologyTenantIds?.map((id: string) => ({ id })) || [];

    return this.prisma.prescription.create({
      data: {
        tenantId,
        patientId: admission.patientId,
        doctorId: doctor.id,
        bedAllocationId: id,
        prescriptionNumber,
        diagnosisNotes: data.diagnosis || null,
        clinicalNotes: data.notes || null,
        chiefComplaints: data.chiefComplaints || null,
        advice: data.advice || null,
        medicines: {
          create: data.medicines?.map((m: any) => ({
            medicineName: m.medicineName,
            strength: m.strength || null,
            dosage: m.dosage,
            route: m.route || null,
            timing: m.timing || null,
            duration: m.duration,
            notes: m.notes || null
          }))
        },
        tests: {
          create: data.tests?.map((t: any) => ({
            testName: t.testName,
            notes: t.notes || null
          }))
        },
        routedPharmacies: { connect: routedPharmaciesData },
        routedLabs: { connect: routedLabsData },
        routedRadiologies: { connect: routedRadiologiesData }
      }
    });
  }

  async recommendDischarge(tenantId: string, userId: string, id: string, data: any) {
    await this.getDoctorByUserId(tenantId, userId);
    const admission = await this.prisma.bedAllocation.findFirst({ where: { id, tenantId } });
    if (!admission) throw new NotFoundException('Admission not found');

    return this.prisma.bedAllocation.update({
      where: { id },
      data: {
        status: 'DISCHARGE_RECOMMENDED',
        dischargeDiagnosis: data.dischargeDiagnosis || null,
        treatmentSummary: data.treatmentSummary || null,
        homeMedicines: data.homeMedicines || null,
        followUpAdvice: data.followUpAdvice || null
      }
    });
  }
}

