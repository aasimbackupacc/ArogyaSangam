import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BedStatus } from '@prisma/client';

@Injectable()
export class RoomService {
  constructor(private prisma: PrismaService) {}

  async createRoom(tenantId: string, data: any) {
    return this.prisma.$transaction(async (prisma) => {
      const room = await prisma.room.create({
        data: {
          tenantId,
          roomNumber: data.roomNumber,
          type: data.type,
          floor: data.floor,
          capacity: data.capacity,
        }
      });
      
      const beds: any[] = [];
      for (let i = 1; i <= data.capacity; i++) {
        beds.push({
          roomId: room.id,
          bedNumber: `${data.roomNumber}-${i}`,
          status: 'AVAILABLE' as BedStatus,
          pricePerDay: data.pricePerDay ? Number(data.pricePerDay) : null,
        });
      }
      
      await prisma.bed.createMany({ data: beds });
      return room;
    });
  }

  async getRooms(tenantId: string) {
    return this.prisma.room.findMany({
      where: { tenantId },
      include: {
        beds: {
          include: {
            allocations: {
              where: { status: { in: ['ACTIVE', 'DISCHARGE_RECOMMENDED'] } },
              include: { patient: true, doctor: { select: { name: true } } }
            }
          },
          orderBy: { bedNumber: 'asc' }
        }
      },
      orderBy: { roomNumber: 'asc' }
    });
  }

  async allocatePatient(tenantId: string, bedId: string, data: any) {
    return this.prisma.$transaction(async (prisma) => {
      const bed = await prisma.bed.findUnique({ where: { id: bedId }, include: { room: true } });
      if (!bed || bed.room.tenantId !== tenantId) throw new BadRequestException('Invalid bed');
      if (bed.status !== 'AVAILABLE') throw new BadRequestException('Bed is not available');
      
      await prisma.bed.update({
        where: { id: bedId },
        data: { status: 'OCCUPIED' }
      });
      
      return prisma.bedAllocation.create({
        data: {
          tenantId,
          bedId,
          patientId: data.patientId,
          doctorId: data.doctorId || null,
          notes: data.notes,
        }
      });
    });
  }

  async dischargePatient(tenantId: string, bedId: string, allocationId: string) {
    return this.prisma.$transaction(async (prisma) => {
      const allocation = await prisma.bedAllocation.findUnique({ where: { id: allocationId, tenantId } });
      if (!allocation || allocation.status === 'DISCHARGED') throw new BadRequestException('Invalid allocation');
      
      await prisma.bedAllocation.update({
        where: { id: allocationId },
        data: {
          status: 'DISCHARGED',
          dischargedAt: new Date(),
        }
      });
      
      return prisma.bed.update({
        where: { id: bedId },
        data: { status: 'AVAILABLE' }
      });
    });
  }

  async recommendDischarge(tenantId: string, id: string, data: any) {
    const admission = await this.prisma.bedAllocation.findFirst({ where: { id, tenantId } });
    if (!admission) throw new NotFoundException('Admission not found');
    if (admission.status === 'DISCHARGED') throw new BadRequestException('Patient is already discharged');

    return this.prisma.bedAllocation.update({
      where: { id },
      data: {
        status: 'DISCHARGE_RECOMMENDED',
        dischargeDiagnosis: data.dischargeDiagnosis || null,
        treatmentSummary: data.treatmentSummary || null,
        homeMedicines: data.homeMedicines || null,
        followUpAdvice: data.followUpAdvice || null,
      },
    });
  }

  async deleteRoom(tenantId: string, roomId: string) {
    return this.prisma.$transaction(async (prisma) => {
      const room = await prisma.room.findUnique({
        where: { id: roomId, tenantId },
        include: { beds: true }
      });
      if (!room) throw new BadRequestException('Room not found');

      const hasOccupiedBeds = room.beds.some(b => b.status === 'OCCUPIED');
      if (hasOccupiedBeds) {
        throw new BadRequestException('Cannot delete room with occupied beds');
      }

      const bedIds = room.beds.map(b => b.id);
      if (bedIds.length > 0) {
        await prisma.bedAllocation.deleteMany({
          where: { bedId: { in: bedIds } }
        });
      }

      await prisma.bed.deleteMany({
        where: { roomId }
      });

      return prisma.room.delete({
        where: { id: roomId }
      });
    });
  }

  async updateBedStatus(tenantId: string, bedId: string, status: BedStatus) {
    const bed = await this.prisma.bed.findUnique({ where: { id: bedId }, include: { room: true } });
    if (!bed || bed.room.tenantId !== tenantId) throw new BadRequestException('Invalid bed');
    
    return this.prisma.bed.update({
      where: { id: bedId },
      data: { status }
    });
  }

  async addBed(tenantId: string, roomId: string, data: any) {
    return this.prisma.$transaction(async (prisma) => {
      const room = await prisma.room.findUnique({ where: { id: roomId, tenantId } });
      if (!room) throw new BadRequestException('Room not found');

      const bed = await prisma.bed.create({
        data: {
          roomId,
          bedNumber: data.bedNumber,
          pricePerDay: data.pricePerDay ? Number(data.pricePerDay) : null,
          status: 'AVAILABLE'
        }
      });

      await prisma.room.update({
        where: { id: roomId },
        data: { capacity: { increment: 1 } }
      });

      return bed;
    });
  }

  async updateBed(tenantId: string, bedId: string, data: any) {
    const bed = await this.prisma.bed.findUnique({ where: { id: bedId }, include: { room: true } });
    if (!bed || bed.room.tenantId !== tenantId) throw new BadRequestException('Invalid bed');

    return this.prisma.bed.update({
      where: { id: bedId },
      data: {
        bedNumber: data.bedNumber,
        pricePerDay: data.pricePerDay ? Number(data.pricePerDay) : null,
      }
    });
  }

  async deleteBed(tenantId: string, bedId: string) {
    return this.prisma.$transaction(async (prisma) => {
      const bed = await this.prisma.bed.findUnique({ where: { id: bedId }, include: { room: true } });
      if (!bed || bed.room.tenantId !== tenantId) throw new BadRequestException('Invalid bed');
      if (bed.status === 'OCCUPIED') throw new BadRequestException('Cannot delete an occupied bed');

      await prisma.bedAllocation.deleteMany({ where: { bedId } });
      
      const deletedBed = await prisma.bed.delete({ where: { id: bedId } });

      await prisma.room.update({
        where: { id: bed.roomId },
        data: { capacity: { decrement: 1 } }
      });

      return deletedBed;
    });
  }

  async getIpdAdmissions(tenantId: string, status?: string, date?: string) {
    const isDischarged = status === 'DISCHARGED';
    
    let dateFilter = {};
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      dateFilter = {
        OR: [
          { admittedAt: { gte: startOfDay, lte: endOfDay } },
          { dischargedAt: { gte: startOfDay, lte: endOfDay } }
        ]
      };
    }

    return this.prisma.bedAllocation.findMany({
      where: {
        tenantId,
        status: isDischarged ? 'DISCHARGED' : { in: ['ACTIVE', 'DISCHARGE_RECOMMENDED'] },
        ...dateFilter
      },
      include: {
        patient: true,
        bed: {
          include: { room: true }
        },
        doctor: {
          select: { name: true, specialization: true }
        }
      },
      orderBy: { admittedAt: 'desc' }
    });
  }

  async getIpdAdmissionDetails(tenantId: string, id: string) {
    const admission = await this.prisma.bedAllocation.findFirst({
      where: { id, tenantId },
      include: {
        patient: true,
        bed: {
          include: { room: true }
        },
        doctor: {
          select: { name: true, specialization: true }
        },
        vitals: {
          orderBy: { createdAt: 'desc' }
        },
        ipdProgressNotes: {
          include: {
            doctor: { select: { name: true } }
          },
          orderBy: { createdAt: 'desc' }
        },
        prescriptions: {
          include: {
            medicines: true,
            tests: true,
            doctor: { select: { name: true } }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!admission) throw new NotFoundException('Admission record not found');
    return admission;
  }

  async getPatients(tenantId: string) {
    return this.prisma.patient.findMany({
      where: { tenantId },
      include: { user: { select: { phone: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async getDoctors(tenantId: string) {
    return this.prisma.doctor.findMany({
      where: { tenantId },
      select: { id: true, name: true, specialization: true },
      orderBy: { name: 'asc' },
    });
  }
}
