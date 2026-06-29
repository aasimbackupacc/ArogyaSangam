import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(phone: string, otp: string) {
    if (otp !== '123456') {
      throw new UnauthorizedException('Invalid OTP');
    }

    const user = await this.prisma.user.findUnique({ where: { phone } });
    
    if (!user) {
      throw new UnauthorizedException('Phone number not registered. Please sign up first.');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account disabled');
    }

    const payload = { sub: user.id, phone: user.phone, role: user.role, tenantId: user.tenantId };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        phone: user.phone,
        role: user.role,
        tenantId: user.tenantId
      }
    };
  }

  async registerHospital(data: {
    hospitalName: string;
    address: string;
    email: string;
    hospitalPhone: string;
  }) {
    // 1. Check if user phone already exists
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.hospitalPhone } });
    if (existingUser) {
      throw new UnauthorizedException('Hospital phone number is already registered.');
    }

    return this.prisma.$transaction(async (prisma) => {
      // 2. Create Tenant
      const tenant = await prisma.tenant.create({
        data: {
          name: data.hospitalName,
          address: data.address,
          email: data.email,
          contactPhone: data.hospitalPhone,
          subscriptionPlan: 'FREE',
          subscriptionStatus: 'ACTIVE',
        }
      });

      // 3. Create Admin User
      const user = await prisma.user.create({
        data: {
          tenantId: tenant.id,
          phone: data.hospitalPhone,
          name: 'Hospital Admin',
          role: Role.ADMIN,
          isActive: true,
        }
      });

      return {
        message: 'Hospital registered successfully',
        tenantId: tenant.id,
        userId: user.id
      };
    });
  }

  async getHospitals() {
    return this.prisma.tenant.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' }
    });
  }

  async registerDoctor(data: {
    tenantId: string;
    name: string;
    phone: string;
    specialization: string;
    qualification: string;
  }) {
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new UnauthorizedException('Phone number is already registered.');

    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: {
          tenantId: data.tenantId,
          phone: data.phone,
          name: data.name,
          role: Role.DOCTOR,
          isActive: false, // Pending Admin Approval
        }
      });

      const tenant = await prisma.tenant.findUnique({ where: { id: data.tenantId } });

      await prisma.doctor.create({
        data: {
          tenantId: data.tenantId,
          userId: user.id,
          name: data.name,
          phone: data.phone,
          specialization: data.specialization,
          qualification: data.qualification,
          clinicName: tenant?.name || 'Clinic',
        }
      });

      return { message: 'Doctor registered successfully. Please wait for admin approval to log in.' };
    });
  }

  async registerPatient(data: {
    tenantId: string;
    name: string;
    phone: string;
    dob: string;
    gender: string;
  }) {
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new UnauthorizedException('Phone number is already registered.');

    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: {
          tenantId: data.tenantId,
          phone: data.phone,
          name: data.name,
          role: Role.PATIENT,
          isActive: true, // Auto-approved
        }
      });

      await prisma.patient.create({
        data: {
          tenantId: data.tenantId,
          userId: user.id,
          name: data.name,
          phone: data.phone,
          dob: new Date(data.dob),
          gender: data.gender,
        }
      });

      return { message: 'Patient registered successfully. You can now log in.' };
    });
  }

  async registerPharmacy(data: {
    name: string;
    phone: string;
    address: string;
    licenseNumber: string;
    ownerName: string;
  }) {
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new UnauthorizedException('Phone number is already registered.');

    return this.prisma.$transaction(async (prisma) => {
      // 1. Create Independent Tenant
      const tenant = await prisma.tenant.create({
        data: {
          name: data.name,
          address: data.address,
          contactPhone: data.phone,
          subscriptionPlan: 'FREE',
          subscriptionStatus: 'ACTIVE',
        }
      });

      // 2. Create User
      const user = await prisma.user.create({
        data: {
          tenantId: tenant.id,
          phone: data.phone,
          name: data.name,
          role: Role.PHARMACY,
          isActive: true,
        }
      });

      // 3. Create Pharmacist Profile
      await prisma.pharmacist.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          name: data.name,
          phone: data.phone,
          address: data.address,
          licenseNumber: data.licenseNumber,
          ownerName: data.ownerName,
        }
      });

      return { message: 'Pharmacy registered successfully. You can now log in.' };
    });
  }

  async registerLaboratory(data: {
    name: string;
    phone: string;
    address: string;
    licenseNumber: string;
    ownerName: string;
  }) {
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new UnauthorizedException('Phone number is already registered.');

    return this.prisma.$transaction(async (prisma) => {
      // 1. Create Independent Tenant
      const tenant = await prisma.tenant.create({
        data: {
          name: data.name,
          address: data.address,
          contactPhone: data.phone,
          subscriptionPlan: 'FREE',
          subscriptionStatus: 'ACTIVE',
        }
      });

      // 2. Create User
      const user = await prisma.user.create({
        data: {
          tenantId: tenant.id,
          phone: data.phone,
          name: data.name,
          role: Role.LABORATORY,
          isActive: true,
        }
      });

      // 3. Create Laboratory Profile
      await prisma.laboratory.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          name: data.name,
          phone: data.phone,
          address: data.address,
          licenseNumber: data.licenseNumber,
          ownerName: data.ownerName,
        }
      });

      return { message: 'Laboratory registered successfully. You can now log in.' };
    });
  }

  async registerRadiology(data: {
    name: string;
    phone: string;
    address: string;
    licenseNumber: string;
    ownerName: string;
  }) {
    const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
    if (existingUser) throw new UnauthorizedException('Phone number is already registered.');

    return this.prisma.$transaction(async (prisma) => {
      // 1. Create Independent Tenant
      const tenant = await prisma.tenant.create({
        data: {
          name: data.name,
          address: data.address,
          contactPhone: data.phone,
          subscriptionPlan: 'FREE',
          subscriptionStatus: 'ACTIVE',
        }
      });

      // 2. Create User
      const user = await prisma.user.create({
        data: {
          tenantId: tenant.id,
          phone: data.phone,
          name: data.name,
          role: Role.RADIOLOGY,
          isActive: true,
        }
      });

      // 3. Create Radiology Profile
      await prisma.radiology.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          name: data.name,
          phone: data.phone,
          address: data.address,
          licenseNumber: data.licenseNumber,
          ownerName: data.ownerName,
        }
      });

      return { message: 'Radiology center registered successfully. You can now log in.' };
    });
  }

  async getPharmacies() {
    return this.prisma.tenant.findMany({
      where: { users: { some: { role: Role.PHARMACY } } },
      select: { id: true, name: true, address: true },
      orderBy: { name: 'asc' }
    });
  }

  async getLaboratories() {
    return this.prisma.user.findMany({
      where: { role: Role.LABORATORY, isActive: true },
      include: {
        laboratory: true,
        tenant: true
      }
    });
  }

  async getRadiologies() {
    return this.prisma.user.findMany({
      where: { role: Role.RADIOLOGY, isActive: true },
      include: {
        radiology: true,
        tenant: true
      }
    });
  }

  // --- Profile Management ---

  async getProfile(userId: string, role: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        doctor: true,
        patient: true,
        pharmacist: true,
        laboratory: true,
        radiology: true,
        receptionist: true,
      }
    });
    if (!user) throw new NotFoundException('User not found');
    
    // Extract the specific profile based on role
    let profileData = {};
    switch(role) {
      case 'DOCTOR': profileData = user.doctor || {}; break;
      case 'PATIENT': profileData = user.patient || {}; break;
      case 'PHARMACY': profileData = user.pharmacist || {}; break;
      case 'LABORATORY': profileData = user.laboratory || {}; break;
      case 'RADIOLOGY': profileData = user.radiology || {}; break;
      case 'RECEPTIONIST': profileData = user.receptionist || {}; break;
    }
    
    return {
      name: user.name,
      phone: user.phone,
      role: user.role,
      ...profileData
    };
  }

  async sendProfileOtp(newPhone: string) {
    const existingUser = await this.prisma.user.findUnique({ where: { phone: newPhone } });
    if (existingUser) {
      throw new UnauthorizedException('This phone number is already in use by another account');
    }
    // In a real app, send SMS OTP here
    return { message: 'OTP sent successfully to ' + newPhone, mockOtp: '123456' };
  }

  async updateProfile(userId: string, role: string, data: any) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    if (data.phone && data.phone !== user.phone) {
      if (data.otp !== '123456') {
        throw new UnauthorizedException('Invalid OTP');
      }
      const existingUser = await this.prisma.user.findUnique({ where: { phone: data.phone } });
      if (existingUser) {
        throw new UnauthorizedException('This phone number is already in use by another account');
      }
    }

    return this.prisma.$transaction(async (prisma) => {
      // Update User table (name, phone)
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          name: data.name,
          ...(data.phone ? { phone: data.phone } : {})
        }
      });

      // Update specific role profile
      switch(role) {
        case 'DOCTOR':
          await prisma.doctor.update({
            where: { userId },
            data: {
              name: data.name,
              specialization: data.specialization,
              qualification: data.qualification,
              registrationNumber: data.registrationNumber,
              signatureUrl: data.signatureUrl,
              experience: data.experience !== undefined ? Number(data.experience) : undefined,
              consultationFees: data.consultationFees !== undefined ? Number(data.consultationFees) : undefined,
              schedule: data.schedule,
              availability: data.availability,
              abdmApaarId: data.abdmApaarId,
              abhaLinkedConsultation: data.abhaLinkedConsultation,
              ...(data.phone ? { phone: data.phone } : {})
            }
          });
          break;
        case 'PATIENT':
          await prisma.patient.update({
            where: { userId },
            data: {
              name: data.name,
              dob: data.dob ? new Date(data.dob) : undefined,
              gender: data.gender,
              ...(data.phone ? { phone: data.phone } : {})
            }
          });
          break;
        case 'PHARMACY':
          await prisma.pharmacist.update({
            where: { userId },
            data: {
              name: data.name,
              address: data.address,
              licenseNumber: data.licenseNumber,
              ownerName: data.ownerName,
              ...(data.phone ? { phone: data.phone } : {})
            }
          });
          break;
        case 'LABORATORY':
          await prisma.laboratory.update({
            where: { userId },
            data: {
              name: data.name,
              address: data.address,
              licenseNumber: data.licenseNumber,
              ownerName: data.ownerName,
              ...(data.phone ? { phone: data.phone } : {})
            }
          });
          break;
        case 'RADIOLOGY':
          await prisma.radiology.update({
            where: { userId },
            data: {
              name: data.name,
              address: data.address,
              licenseNumber: data.licenseNumber,
              ownerName: data.ownerName,
              ...(data.phone ? { phone: data.phone } : {})
            }
          });
          break;
        case 'RECEPTIONIST':
          await prisma.receptionist.update({
            where: { userId },
            data: {
              name: data.name,
              ...(data.phone ? { phone: data.phone } : {})
            }
          });
          break;
      }
      return { message: 'Profile updated successfully', user: updatedUser };
    });
  }
}
