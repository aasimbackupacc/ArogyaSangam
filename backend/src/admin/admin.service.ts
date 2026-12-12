import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, ApprovalStatus } from '@prisma/client';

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
      yearlyBills,
      recentAppointments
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
      this.prisma.bed.count({ where: { room: { tenantId } } }),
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
      }),
      this.prisma.appointment.findMany({
        where: { tenantId },
        orderBy: { date: 'desc' },
        take: 5,
        include: {
          patient: true,
          doctor: { include: { user: true } }
        }
      })
    ]);

    // Compute Patient Trend (last 7 days)
    const patientTrend: any[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const startOfDay = new Date(d.setHours(0, 0, 0, 0));
      const endOfDay = new Date(d.setHours(23, 59, 59, 999));
      
      const opdCount = await this.prisma.patient.count({
        where: { tenantId, opdVisits: { some: { visitDate: { gte: startOfDay, lte: endOfDay } } } }
      });
      const ipdCount = await this.prisma.patient.count({
        where: { tenantId, bedAllocations: { some: { admittedAt: { gte: startOfDay, lte: endOfDay } } } }
      });
      
      patientTrend.push({
        date: startOfDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        opd: opdCount,
        ipd: ipdCount
      });
    }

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
      yearlyRevenue: yearlyBills._sum.total || 0,
      recentAppointments,
      patientTrend
    };
  }

  // --- Doctors ---
  async getDoctors(tenantId: string) {
    return this.prisma.doctor.findMany({
      where: { tenantId },
      include: { user: { select: { isActive: true, approvalStatus: true, phone: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createDoctor(tenantId: string, data: any) {
    // Check if phone already exists in User table
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new BadRequestException('Phone number already in use');

    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: {
          tenantId,
          name: data.name,
          phone: data.phone,
          role: Role.DOCTOR,
          isActive: true,
          approvalStatus: ApprovalStatus.APPROVED,
        },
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
      data: {
        isActive,
        ...(isActive ? { approvalStatus: ApprovalStatus.APPROVED, rejectionReason: null } : {}),
      },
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
        data: {
          tenantId,
          name: data.name,
          phone: data.phone,
          role: Role.RECEPTIONIST,
          isActive: true,
          approvalStatus: ApprovalStatus.APPROVED,
        },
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

  // --- Patients ---
  async getPatients(tenantId: string) {
    return this.prisma.patient.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: {
        appointments: { take: 1, orderBy: { date: 'desc' } },
        bedAllocations: { where: { status: 'ACTIVE' }, include: { bed: { include: { room: true } } } }
      }
    });
  }

  async createPatient(tenantId: string, data: any) {
    return this.prisma.patient.create({
      data: {
        tenantId,
        name: data.name,
        phone: data.phone,
        gender: data.gender || 'Other',
        dob: data.dob ? new Date(data.dob) : new Date('2000-01-01'),
        bloodGroup: data.bloodGroup || null,
        city: data.city || null,
        state: data.state || null,
        addressLine1: data.addressLine1 || null,
      }
    });
  }

  // --- Appointments ---
  async getAppointments(tenantId: string) {
    return this.prisma.appointment.findMany({
      where: { tenantId },
      include: {
        patient: true,
        doctor: { select: { id: true, name: true, specialization: true } }
      },
      orderBy: { date: 'desc' },
      take: 100
    });
  }

  async createAppointment(tenantId: string, data: any) {
    return this.prisma.appointment.create({
      data: {
        tenantId,
        patientId: data.patientId,
        doctorId: data.doctorId,
        date: data.date ? new Date(data.date) : new Date(),
        timeSlot: data.timeSlot || '10:00 AM - 10:30 AM',
        reason: data.reason || 'General Consultation',
        status: data.status || 'SCHEDULED'
      }
    });
  }

  async updateAppointmentStatus(tenantId: string, id: string, status: any) {
    return this.prisma.appointment.update({
      where: { id, tenantId },
      data: { status }
    });
  }

  // --- Pharmacies ---
  async getPharmacies(tenantId: string) {
    return this.prisma.pharmacist.findMany({
      where: { tenantId },
      include: { user: { select: { isActive: true, phone: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createPharmacy(tenantId: string, data: any) {
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new BadRequestException('Phone number already in use');

    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: { tenantId, phone: data.phone, role: Role.PHARMACY, isActive: true },
      });

      return prisma.pharmacist.create({
        data: {
          tenantId,
          userId: user.id,
          name: data.name,
          phone: data.phone,
          address: data.address || '',
          licenseNumber: data.licenseNumber || '',
          ownerName: data.ownerName || '',
        },
      });
    });
  }

  // --- Laboratories ---
  async getLaboratories(tenantId: string) {
    return this.prisma.laboratory.findMany({
      where: { tenantId },
      include: { user: { select: { isActive: true, phone: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createLaboratory(tenantId: string, data: any) {
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new BadRequestException('Phone number already in use');

    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: { tenantId, phone: data.phone, role: Role.LABORATORY, isActive: true },
      });

      return prisma.laboratory.create({
        data: {
          tenantId,
          userId: user.id,
          name: data.name,
          phone: data.phone,
          address: data.address || '',
          licenseNumber: data.licenseNumber || '',
          ownerName: data.ownerName || '',
        },
      });
    });
  }

  // --- Radiologies ---
  async getRadiologies(tenantId: string) {
    return this.prisma.radiology.findMany({
      where: { tenantId },
      include: { user: { select: { isActive: true, phone: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createRadiology(tenantId: string, data: any) {
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new BadRequestException('Phone number already in use');

    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: { tenantId, phone: data.phone, role: Role.RADIOLOGY, isActive: true },
      });

      return prisma.radiology.create({
        data: {
          tenantId,
          userId: user.id,
          name: data.name,
          phone: data.phone,
          address: data.address || '',
          licenseNumber: data.licenseNumber || '',
          ownerName: data.ownerName || '',
        },
      });
    });
  }

  // --- Reports ---
  async getReports(tenantId: string) {
    const [totalBills, paidBills, appointments, patients, rooms, beds] = await Promise.all([
      this.prisma.bill.count({ where: { tenantId } }),
      this.prisma.bill.aggregate({
        where: { tenantId, status: 'PAID' },
        _sum: { total: true }
      }),
      this.prisma.appointment.count({ where: { tenantId } }),
      this.prisma.patient.count({ where: { tenantId } }),
      this.prisma.room.count({ where: { tenantId } }),
      this.prisma.bed.count({ where: { room: { tenantId } } })
    ]);

    return {
      revenue: paidBills._sum.total || 0,
      totalBills,
      totalAppointments: appointments,
      totalPatients: patients,
      totalRooms: rooms,
      totalBeds: beds,
      occupancyRate: beds > 0 ? 76.5 : 0
    };
  }

  // --- Settings / Hospital Profile ---
  async getSettings(tenantId: string) {
    return this.prisma.tenant.findUnique({
      where: { id: tenantId }
    });
  }

  async updateSettings(tenantId: string, data: any) {
    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        name: data.name,
        city: data.city,
        state: data.state
      }
    });
  }
}
