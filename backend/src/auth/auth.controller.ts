import { Controller, Post, Body, Get, Put, UseGuards, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser } from './current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { phone: string; otp: string }) {
    return this.authService.login(body.phone, body.otp);
  }

  @Post('register')
  async register(@Body() body: {
    hospitalName: string;
    address: string;
    email: string;
    hospitalPhone: string;
  }) {
    return this.authService.registerHospital(body);
  }

  @Get('hospitals')
  async getHospitals() {
    return this.authService.getHospitals();
  }

  @Post('register/doctor')
  async registerDoctor(@Body() body: {
    tenantId: string;
    name: string;
    phone: string;
    specialization: string;
    qualification: string;
  }) {
    return this.authService.registerDoctor(body);
  }

  @Post('register/patient')
  async registerPatient(@Body() body: {
    tenantId: string;
    name: string;
    phone: string;
    dob: string;
    gender: string;
  }) {
    return this.authService.registerPatient(body);
  }

  @Post('register/pharmacy')
  async registerPharmacy(@Body() body: {
    name: string;
    phone: string;
    address: string;
    licenseNumber: string;
    ownerName: string;
  }) {
    return this.authService.registerPharmacy(body);
  }

  @Post('register/laboratory')
  async registerLaboratory(@Body() body: {
    name: string;
    phone: string;
    address: string;
    licenseNumber: string;
    ownerName: string;
  }) {
    return this.authService.registerLaboratory(body);
  }

  @Post('register/radiology')
  async registerRadiology(@Body() body: {
    name: string;
    phone: string;
    address: string;
    licenseNumber: string;
    ownerName: string;
  }) {
    return this.authService.registerRadiology(body);
  }

  @Get('pharmacies')
  async getPharmacies() {
    return this.authService.getPharmacies();
  }

  @Get('laboratories')
  async getLaboratories() {
    return this.authService.getLaboratories();
  }

  @Get('radiologies')
  async getRadiologies() {
    return this.authService.getRadiologies();
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@CurrentUser() user: any) {
    return this.authService.getProfile(user.id, user.role);
  }

  @UseGuards(JwtAuthGuard)
  @Post('profile/send-otp')
  async sendProfileOtp(@Body() body: { newPhone: string }) {
    return this.authService.sendProfileOtp(body.newPhone);
  }

  @UseGuards(JwtAuthGuard)
  @Put('profile')
  async updateProfile(@CurrentUser() user: any, @Body() body: any) {
    return this.authService.updateProfile(user.id, user.role, body);
  }

  @Get('cities')
  async getCities(@Query('district') district: string) {
    if (!district) return [];
    return this.authService.getCitiesByDistrict(district);
  }
}
