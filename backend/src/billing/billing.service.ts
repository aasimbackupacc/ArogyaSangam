import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BillingService {
  constructor(private prisma: PrismaService) {}

  async getPatients(tenantId: string) {
    return this.prisma.patient.findMany({
      where: { tenantId },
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

  async createInvoice(tenantId: string, data: any) {
    const lastBill = await this.prisma.bill.findFirst({
      where: { tenantId },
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

    return this.prisma.bill.create({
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
}
