import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async searchAll(city: string, query: string) {
    if (!city || !query) {
      return { doctors: [], hospitals: [], labs: [], pharmacies: [], radiologies: [] };
    }

    const cityFilter = { contains: city, mode: 'insensitive' as any };
    const queryFilter = { contains: query, mode: 'insensitive' as any };

    // Find Doctors in the city matching the query
    const doctors = await this.prisma.doctor.findMany({
      where: {
        AND: [
          { tenant: { address: cityFilter } },
          {
            OR: [
              { name: queryFilter },
              { specialization: queryFilter },
              { clinicName: queryFilter },
            ],
          },
        ],
      },
      take: 5,
      include: {
        tenant: { select: { address: true } }
      }
    });

    // Find Hospitals (Tenants with ADMIN user)
    const hospitals = await this.prisma.tenant.findMany({
      where: {
        address: cityFilter,
        name: queryFilter,
        users: { some: { role: 'ADMIN' } } // Ensure it's a Hospital
      },
      take: 5,
    });

    // Find Labs
    const labs = await this.prisma.laboratory.findMany({
      where: {
        address: cityFilter,
        name: queryFilter,
      },
      take: 5,
    });

    // Find Pharmacies
    const pharmacies = await this.prisma.pharmacist.findMany({
      where: {
        address: cityFilter,
        name: queryFilter,
      },
      take: 5,
    });

    // Find Radiologies
    const radiologies = await this.prisma.radiology.findMany({
      where: {
        address: cityFilter,
        name: queryFilter,
      },
      take: 5,
    });

    const buildFullAddress = (item: any) => {
      const parts = [
        item.addressLine1,
        item.addressLine2,
        item.city || item.address,
        item.state,
        item.postalCode
      ].filter(Boolean);
      return parts.length > 0 ? parts.join(', ') : (item.address || '');
    };

    return {
      doctors: doctors.map(d => ({ id: d.id, name: d.name, type: 'Doctor', desc: d.specialization, address: d.tenant?.address || '' })),
      hospitals: hospitals.map(h => ({ id: h.id, name: h.name, type: 'Hospital', desc: 'Healthcare Center', address: buildFullAddress(h) })),
      labs: labs.map(l => ({ id: l.id, name: l.name, type: 'Laboratory', desc: 'Diagnostic Center', address: buildFullAddress(l) })),
      pharmacies: pharmacies.map(p => ({ id: p.id, name: p.name, type: 'Pharmacy', desc: 'Medical Store', address: buildFullAddress(p) })),
      radiologies: radiologies.map(r => ({ id: r.id, name: r.name, type: 'Radiology', desc: 'Imaging Center', address: buildFullAddress(r) })),
    };
  }

  async searchByCategory(type: string, city: string) {
    let inLocation: any[] = [];
    let otherLocations: any[] = [];

    const formatResult = (item: any, itemType: string, desc: string) => {
      // Build full address string if detailed fields exist
      let fullAddress = '';
      if (itemType === 'Doctor') {
        fullAddress = item.tenant?.address || '';
      } else {
        const parts = [
          item.addressLine1,
          item.addressLine2,
          item.city || item.address, // fallback to standard address if city isn't set
          item.state,
          item.postalCode
        ].filter(Boolean);
        
        fullAddress = parts.length > 0 ? parts.join(', ') : (item.address || '');
      }

      return {
        id: item.id,
        name: item.name,
        type: itemType,
        desc: itemType === 'Doctor' ? item.specialization : desc,
        address: fullAddress,
        phone: item.contactPhone || item.phone || '',
        image: item.profileImage || null
      };
    };

    try {
      switch (type) {
        case 'hospitals':
          const hospitals = await this.prisma.tenant.findMany({
            where: {
              users: { some: { role: 'ADMIN' } } // Ensure it's a Hospital
            }
          });
          inLocation = hospitals.filter(h => city && h.address?.toLowerCase().includes(city.toLowerCase())).map(h => formatResult(h, 'Hospital', 'Healthcare Center'));
          otherLocations = hospitals.filter(h => !(city && h.address?.toLowerCase().includes(city.toLowerCase()))).map(h => formatResult(h, 'Hospital', 'Healthcare Center'));
          break;
        case 'doctors':
          const doctors = await this.prisma.doctor.findMany({ include: { tenant: true } });
          inLocation = doctors.filter(d => city && d.tenant?.address?.toLowerCase().includes(city.toLowerCase())).map(d => formatResult(d, 'Doctor', ''));
          otherLocations = doctors.filter(d => !(city && d.tenant?.address?.toLowerCase().includes(city.toLowerCase()))).map(d => formatResult(d, 'Doctor', ''));
          break;
        case 'labs':
          const labs = await this.prisma.laboratory.findMany();
          inLocation = labs.filter(l => city && l.address?.toLowerCase().includes(city.toLowerCase())).map(l => formatResult(l, 'Laboratory', 'Diagnostic Center'));
          otherLocations = labs.filter(l => !(city && l.address?.toLowerCase().includes(city.toLowerCase()))).map(l => formatResult(l, 'Laboratory', 'Diagnostic Center'));
          break;
        case 'pharmacies':
          const pharmacies = await this.prisma.pharmacist.findMany();
          inLocation = pharmacies.filter(p => city && p.address?.toLowerCase().includes(city.toLowerCase())).map(p => formatResult(p, 'Pharmacy', 'Medical Store'));
          otherLocations = pharmacies.filter(p => !(city && p.address?.toLowerCase().includes(city.toLowerCase()))).map(p => formatResult(p, 'Pharmacy', 'Medical Store'));
          break;
        case 'radiologies':
          const radiologies = await this.prisma.radiology.findMany();
          inLocation = radiologies.filter(r => city && r.address?.toLowerCase().includes(city.toLowerCase())).map(r => formatResult(r, 'Radiology', 'Imaging Center'));
          otherLocations = radiologies.filter(r => !(city && r.address?.toLowerCase().includes(city.toLowerCase()))).map(r => formatResult(r, 'Radiology', 'Imaging Center'));
          break;
      }
    } catch (error) {
      console.error('Error fetching category data', error);
    }

    return { inLocation, otherLocations };
  }

  async getHospitalDetails(id: string) {
    try {
      const hospital = await this.prisma.tenant.findUnique({
        where: { id },
        include: {
          doctors: true,
        },
      });
      if (!hospital) {
        return null;
      }
      
      const parts = [
        hospital.addressLine1,
        hospital.addressLine2,
        hospital.city || hospital.address,
        hospital.state,
        hospital.postalCode
      ].filter(Boolean);
      const fullAddress = parts.length > 0 ? parts.join(', ') : (hospital.address || '');

      return {
        id: hospital.id,
        name: hospital.name,
        address: fullAddress,
        phone: hospital.contactPhone,
        email: hospital.email,
        image: hospital.profileImage,
        doctors: hospital.doctors.map(d => ({
          id: d.id,
          name: d.name,
          type: 'Doctor',
          desc: d.specialization,
          address: fullAddress,
          phone: d.phone,
          image: d.profileImage || null
        })),
      };
    } catch (error) {
      return null;
    }
  }

  async getDoctorDetails(id: string) {
    try {
      const doctor = await this.prisma.doctor.findUnique({
        where: { id },
        include: { tenant: true },
      });
      if (!doctor) return null;
      
      return {
        id: doctor.id,
        name: doctor.name,
        specialization: doctor.specialization,
        qualification: doctor.qualification,
        experienceYears: doctor.experience,
        phone: doctor.phone,
        image: doctor.profileImage,
        hospitalName: doctor.tenant?.name || 'Platform Doctor',
        address: doctor.tenant?.address || ''
      };
    } catch (e) {
      return null;
    }
  }

  async getDoctorSlots(doctorId: string, dateStr: string) {
    try {
      const doctor = await this.prisma.doctor.findUnique({ where: { id: doctorId } });
      if (!doctor || !doctor.schedule) {
        return { slots: [] };
      }

      const scheduleConfig = JSON.parse(doctor.schedule);
      const date = new Date(dateStr);
      const dayOfWeek = date.getDay(); // 0 is Sunday, 1 is Monday...

      if (!scheduleConfig.days || !scheduleConfig.days.includes(dayOfWeek)) {
        return { slots: [] };
      }

      // Generate slots
      const startTimeParts = scheduleConfig.startTime.split(':');
      const endTimeParts = scheduleConfig.endTime.split(':');
      
      const startMinutes = parseInt(startTimeParts[0]) * 60 + parseInt(startTimeParts[1]);
      const endMinutes = parseInt(endTimeParts[0]) * 60 + parseInt(endTimeParts[1]);
      const duration = parseInt(scheduleConfig.slotDuration) || 30;

      const generatedSlots: string[] = [];
      for (let m = startMinutes; m + duration <= endMinutes; m += duration) {
        const h = Math.floor(m / 60).toString().padStart(2, '0');
        const min = (m % 60).toString().padStart(2, '0');
        generatedSlots.push(`${h}:${min}`);
      }

      // Query appointments for this doctor on this date
      const startOfDay = new Date(date);
      startOfDay.setUTCHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setUTCHours(23, 59, 59, 999);

      const appointments = await this.prisma.appointment.findMany({
        where: {
          doctorId,
          date: {
            gte: startOfDay,
            lte: endOfDay,
          },
          status: {
            not: 'CANCELLED'
          }
        },
        select: { timeSlot: true }
      });

      const bookedSlots = appointments.map(a => a.timeSlot).filter(Boolean);
      
      const slots = generatedSlots.map(s => ({
        time: s,
        isBooked: bookedSlots.includes(s)
      }));
      
      const availableCount = slots.filter(s => !s.isBooked).length;

      return { slots, availableCount };
    } catch (error) {
      console.error('Error fetching doctor slots:', error);
      return { slots: [], availableCount: 0 };
    }
  }
}
