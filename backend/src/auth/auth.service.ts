import { Injectable, UnauthorizedException, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { getIndiaPincode } from 'india-pincode';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

let indiaPincodeInstance: any = null;

function getPincodeInstance() {
  if (!indiaPincodeInstance) {
    indiaPincodeInstance = getIndiaPincode();
  }
  return indiaPincodeInstance;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(phone: string, otp: string) {
    const cleanPhone = phone?.trim();
    const user = await this.prisma.user.findUnique({ where: { phone: cleanPhone } });
    
    if (!user) {
      throw new UnauthorizedException('Phone number not registered. Please sign up first.');
    }

    if (user.approvalStatus === 'PENDING') {
      if (user.role === Role.DOCTOR) {
        throw new UnauthorizedException('Your registration is pending approval by your Hospital Admin. Please wait for approval before logging in.');
      }
      throw new UnauthorizedException('Your registration is pending approval by Super Admin. Please wait for approval before logging in.');
    }

    if (user.approvalStatus === 'REJECTED') {
      throw new UnauthorizedException(
        user.rejectionReason
          ? `Your registration was rejected: ${user.rejectionReason}`
          : user.role === Role.DOCTOR
            ? 'Your registration was rejected by your Hospital Admin. Please contact your clinic.'
            : 'Your registration was rejected by Super Admin. Please contact support.'
      );
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account disabled. Please contact Super Admin.');
    }

    if (user.pinHash) {
      const isPinValid = await bcrypt.compare(otp || '', user.pinHash);
      if (!isPinValid) {
        throw new UnauthorizedException('Invalid 4-digit PIN');
      }
    } else if (otp !== '123456') {
      throw new UnauthorizedException('Invalid OTP');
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
    email: string;
    hospitalPhone: string;
    password?: string;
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
          email: data.email,
          contactPhone: data.hospitalPhone,
          profileImage: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=250&auto=format&fit=crop', // Default hospital building image
          subscriptionPlan: 'FREE',
          subscriptionStatus: 'ACTIVE',
        }
      });

      // 3. Create Admin User (Pending Super Admin Approval)
      const user = await prisma.user.create({
        data: {
          tenantId: tenant.id,
          phone: data.hospitalPhone,
          name: data.hospitalName + ' Admin',
          role: Role.ADMIN,
          isActive: false,
          approvalStatus: 'PENDING',
        }
      });

      return {
        message: 'Hospital registration submitted successfully! Your account is waiting for approval from the Super Admin. You can log in once approved.',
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
          isActive: false, // Pending Hospital Admin Approval
          approvalStatus: 'PENDING',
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

      return { message: 'Doctor registration submitted successfully! Please wait for Hospital Admin approval to log in.' };
    });
  }

  async registerPatient(data: {
    name: string;
    phone: string;
    dob?: string;
    gender?: string;
  }) {
    const cleanName = data.name?.trim();
    const cleanPhone = data.phone?.trim();
    if (!cleanName) throw new BadRequestException('Full name is required.');
    if (!cleanPhone) throw new BadRequestException('Mobile number is required.');

    const existingUser = await this.prisma.user.findUnique({ where: { phone: cleanPhone } });
    const existingPatient = await this.prisma.patient.findFirst({ where: { phone: cleanPhone } });
    if (existingUser || existingPatient) {
      throw new ConflictException('Mobile number already exists. Please log in with your mobile number and 4-digit PIN.');
    }

    // Generate a random 4-digit login PIN unique per patient signup
    const pin = crypto.randomInt(1000, 10000).toString();
    const pinHash = await bcrypt.hash(pin, 10);

    // Ensure a global tenant exists for patients
    let globalTenant = await this.prisma.tenant.findFirst({
      where: { name: 'Platform Patients' }
    });

    if (!globalTenant) {
      globalTenant = await this.prisma.tenant.create({
        data: {
          name: 'Platform Patients',
          email: 'patients@platform.com'
        }
      });
    }

    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: {
          tenantId: globalTenant.id,
          phone: cleanPhone,
          name: cleanName,
          role: Role.PATIENT,
          isActive: true,
          approvalStatus: 'APPROVED',
          pinHash,
          loginPin: pin,
        }
      });

      await prisma.patient.create({
        data: {
          tenantId: globalTenant.id,
          userId: user.id,
          name: cleanName,
          phone: cleanPhone,
          dob: data.dob ? new Date(data.dob) : null,
          gender: data.gender || null,
        }
      });

      return {
        message: 'Patient registered successfully! Use your mobile number and generated 4-digit PIN to log in.',
        pin,
        phone: cleanPhone,
        name: cleanName,
      };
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

      // 2. Create User (Auto-approved; only Hospital Admin requires Super Admin approval)
      const user = await prisma.user.create({
        data: {
          tenantId: tenant.id,
          phone: data.phone,
          name: data.name,
          role: Role.PHARMACY,
          isActive: true,
          approvalStatus: 'APPROVED',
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

      // 2. Create User (Auto-approved; only Hospital Admin requires Super Admin approval)
      const user = await prisma.user.create({
        data: {
          tenantId: tenant.id,
          phone: data.phone,
          name: data.name,
          role: Role.LABORATORY,
          isActive: true,
          approvalStatus: 'APPROVED',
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

      // 2. Create User (Auto-approved; only Hospital Admin requires Super Admin approval)
      const user = await prisma.user.create({
        data: {
          tenantId: tenant.id,
          phone: data.phone,
          name: data.name,
          role: Role.RADIOLOGY,
          isActive: true,
          approvalStatus: 'APPROVED',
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
        tenant: true,
      }
    });
    if (!user) throw new NotFoundException('User not found');
    
    // Extract the specific profile based on role
    let profileData: any = {};
    switch(role) {
      case 'ADMIN': 
        if (user.tenant) {
          profileData = {
            hospitalName: user.tenant.name,
            addressLine1: user.tenant.addressLine1,
            addressLine2: user.tenant.addressLine2,
            city: user.tenant.city,
            state: user.tenant.state,
            district: user.tenant.district,
            postalCode: user.tenant.postalCode,
            country: user.tenant.country,
          };
        }
        break;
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
      profileImage: user.profileImage,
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
      // Update User table only if there are fields to update
      let updatedUser = user;
      const userDataToUpdate: any = {};
      if (data.name !== undefined) userDataToUpdate.name = data.name;
      if (data.profileImage !== undefined) userDataToUpdate.profileImage = data.profileImage;
      if (data.phone !== undefined) userDataToUpdate.phone = data.phone;

      if (Object.keys(userDataToUpdate).length > 0) {
        updatedUser = await prisma.user.update({
          where: { id: userId },
          data: userDataToUpdate
        });
      }

      // Update specific role profile
      switch(role) {
        case 'ADMIN':
          await prisma.tenant.update({
            where: { id: user.tenantId },
            data: {
              ...(data.hospitalName ? { name: data.hospitalName } : {}),
              profileImage: data.profileImage, // Sync logo for search directory
              addressLine1: data.addressLine1,
              addressLine2: data.addressLine2,
              city: data.city,
              state: data.state,
              district: data.district,
              postalCode: data.postalCode,
              country: data.country,
            }
          });
          break;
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
              profileImage: data.profileImage,
              dob: data.dob ? new Date(data.dob) : undefined,
              gender: data.gender,
              addressLine1: data.addressLine1,
              addressLine2: data.addressLine2,
              city: data.city,
              state: data.state,
              district: data.district,
              postalCode: data.postalCode,
              country: data.country,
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
              bloodGroup: data.bloodGroup,
              profileImage: data.profileImage,
              addressLine1: data.addressLine1,
              addressLine2: data.addressLine2,
              city: data.city,
              state: data.state,
              district: data.district,
              postalCode: data.postalCode,
              country: data.country,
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

  async getCitiesByDistrict(district: string) {
    try {
      const ip = getPincodeInstance();
      let searchDistrict = district.trim().toUpperCase();
      
      let res = ip.getByDistrict(searchDistrict, { limit: 10000 });
      
      if ((!res || !res.success || !res.data || res.data.data.length === 0) && searchDistrict.endsWith(' CITY')) {
        searchDistrict = searchDistrict.replace(' CITY', '').trim();
        res = ip.getByDistrict(searchDistrict, { limit: 10000 });
      }
      
      if ((!res || !res.success || !res.data || res.data.data.length === 0) && searchDistrict.endsWith(' DISTRICT')) {
        searchDistrict = searchDistrict.replace(' DISTRICT', '').trim();
        res = ip.getByDistrict(searchDistrict, { limit: 10000 });
      }

      if (res && res.success && res.data && res.data.data) {
        const uniqueCities = new Map<string, string>();
        for (const item of res.data.data) {
          if (item.area && item.pincode && !uniqueCities.has(item.area)) {
            uniqueCities.set(item.area, item.pincode);
          }
        }
        const cityList = Array.from(uniqueCities.entries()).map(([name, pincode]) => ({
          name,
          pincode
        })).sort((a, b) => a.name.localeCompare(b.name));
        return cityList;
      }
      return [];
    } catch (e) {
      console.error('Error fetching cities by district:', e);
      return [];
    }
  }
}
