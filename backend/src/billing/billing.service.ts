import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PdfService } from '../pdf/pdf.service';

@Injectable()
export class BillingService {
  constructor(
    private prisma: PrismaService,
    private pdfService: PdfService
  ) {}

  async getPatients(tenantId: string) {
    return this.prisma.patient.findMany({
      where: { 
        OR: [
          { tenantId },
          { appointments: { some: { tenantId } } },
          { opdVisits: { some: { tenantId } } },
          { bedAllocations: { some: { tenantId } } }
        ]
      },
      select: {
        id: true,
        name: true,
        phone: true,
        gender: true,
        dob: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async getTemplates(tenantId: string) {
    return this.prisma.billingTemplate.findMany({
      where: { tenantId },
      include: {
        items: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async createTemplate(tenantId: string, data: any) {
    return this.prisma.billingTemplate.create({
      data: {
        tenantId,
        name: data.name,
        description: data.description,
        items: {
          create: (data.items || []).map((it: any) => ({
            description: it.description,
            unitPrice: parseFloat(it.unitPrice || 0),
            quantity: parseFloat(it.quantity || 1),
          })),
        },
      },
      include: {
        items: true,
      },
    });
  }

  async deleteTemplate(tenantId: string, id: string) {
    const template = await this.prisma.billingTemplate.findFirst({
      where: { id, tenantId },
    });
    if (!template) throw new NotFoundException('Template not found');

    return this.prisma.billingTemplate.delete({
      where: { id },
    });
  }

  async getInvoices(tenantId: string, date?: string) {
    let dateFilter = {};
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      dateFilter = {
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      };
    }

    return this.prisma.bill.findMany({
      where: { 
        tenantId,
        ...dateFilter
      },
      include: {
        patient: true,
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getPendingDischarges(tenantId: string) {
    return this.prisma.bedAllocation.findMany({
      where: {
        tenantId,
        status: 'DISCHARGE_RECOMMENDED',
      },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            phone: true,
            gender: true,
            dob: true,
          },
        },
        bed: {
          include: { room: true },
        },
        doctor: {
          select: { id: true, name: true, specialization: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async createInvoice(tenantId: string, data: any) {
    return this.prisma.$transaction(async (prisma) => {
      const lastBill = await prisma.bill.findFirst({
        orderBy: { createdAt: 'desc' },
      });

      let nextNum = 10001;
      if (lastBill && lastBill.billNumber && lastBill.billNumber.startsWith('INV-')) {
        const numPart = parseInt(lastBill.billNumber.replace('INV-', ''), 10);
        if (!isNaN(numPart)) {
          nextNum = numPart + 1;
        }
      }
      const billNumber = `INV-${nextNum}`;

      const bill = await prisma.bill.create({
        data: {
          tenantId,
          patientId: data.patientId,
          billNumber,
          date: data.date ? new Date(data.date) : new Date(),
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
          status: data.status || 'UNPAID',
          paymentMethod: data.paymentMethod || null,
          discount: parseFloat(data.discount || 0),
          tax: parseFloat(data.tax || 0),
          subtotal: parseFloat(data.subtotal || 0),
          total: parseFloat(data.total || 0),
          notes: data.notes || '',
          items: {
            create: (data.items || []).map((it: any) => {
              const up = parseFloat(it.unitPrice || 0);
              const qty = parseFloat(it.quantity || 1);
              return {
                description: it.description,
                unitPrice: up,
                quantity: qty,
                totalPrice: up * qty,
              };
            }),
          },
        },
        include: {
          patient: true,
          items: true,
        },
      });

      let dischargedAllocation: any = null;
      if (data.allocationId) {
        const allocation = await prisma.bedAllocation.findFirst({
          where: { id: data.allocationId, tenantId },
        });
        if (allocation && allocation.status !== 'DISCHARGED') {
          dischargedAllocation = await prisma.bedAllocation.update({
            where: { id: allocation.id },
            data: {
              status: 'DISCHARGED',
              dischargedAt: new Date(),
            },
          });
          await prisma.bed.update({
            where: { id: allocation.bedId },
            data: { status: 'AVAILABLE' },
          });
        }
      }

      return {
        ...bill,
        discharged: !!dischargedAllocation,
      };
    });
  }

  async deleteInvoice(tenantId: string, id: string) {
    const bill = await this.prisma.bill.findFirst({
      where: { id, tenantId },
    });
    if (!bill) throw new NotFoundException('Invoice not found');

    return this.prisma.bill.delete({
      where: { id },
    });
  }

  async generateInvoicePdf(tenantId: string, id: string): Promise<{ buffer: Buffer; billNumber: string }> {
    const bill = await this.prisma.bill.findFirst({
      where: { id, tenantId },
      include: {
        patient: true,
        items: true,
        tenant: { select: { name: true, address: true, contactPhone: true } },
      },
    });
    if (!bill) throw new NotFoundException('Invoice not found');

    const buffer = await this.pdfService.generateInvoicePdf(bill);
    return { buffer, billNumber: bill.billNumber };
  }
}
