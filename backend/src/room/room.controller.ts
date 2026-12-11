import { Controller, Get, Post, Body, UseGuards, Param, Put, Delete, Query } from '@nestjs/common';
import { RoomService } from './room.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { BedStatus } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@Controller('room')
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Post()
  createRoom(@CurrentUser() user: any, @Body() data: any) {
    return this.roomService.createRoom(user.tenantId, data);
  }

  @Get()
  getRooms(@CurrentUser() user: any) {
    return this.roomService.getRooms(user.tenantId);
  }

  @Delete(':roomId')
  deleteRoom(
    @CurrentUser() user: any,
    @Param('roomId') roomId: string,
  ) {
    return this.roomService.deleteRoom(user.tenantId, roomId);
  }

  @Post('bed/:bedId/allocate')
  allocatePatient(
    @CurrentUser() user: any,
    @Param('bedId') bedId: string,
    @Body() data: any,
  ) {
    return this.roomService.allocatePatient(user.tenantId, bedId, data);
  }

  @Post('bed/:bedId/discharge/:allocationId')
  dischargePatient(
    @CurrentUser() user: any,
    @Param('bedId') bedId: string,
    @Param('allocationId') allocationId: string,
  ) {
    return this.roomService.dischargePatient(user.tenantId, bedId, allocationId);
  }

  @Put('bed/:bedId/status')
  updateBedStatus(
    @CurrentUser() user: any,
    @Param('bedId') bedId: string,
    @Body('status') status: BedStatus,
  ) {
    return this.roomService.updateBedStatus(user.tenantId, bedId, status);
  }

  @Post(':roomId/bed')
  addBed(
    @CurrentUser() user: any,
    @Param('roomId') roomId: string,
    @Body() data: any,
  ) {
    return this.roomService.addBed(user.tenantId, roomId, data);
  }

  @Put('bed/:bedId')
  updateBed(
    @CurrentUser() user: any,
    @Param('bedId') bedId: string,
    @Body() data: any,
  ) {
    return this.roomService.updateBed(user.tenantId, bedId, data);
  }

  @Delete('bed/:bedId')
  deleteBed(
    @CurrentUser() user: any,
    @Param('bedId') bedId: string,
  ) {
    return this.roomService.deleteBed(user.tenantId, bedId);
  }

  @Get('ipd/admissions')
  getIpdAdmissions(
    @CurrentUser() user: any,
    @Query('status') status?: string,
    @Query('date') date?: string
  ) {
    return this.roomService.getIpdAdmissions(user.tenantId, status, date);
  }

  @Get('ipd/admissions/:id')
  getIpdAdmissionDetails(
    @CurrentUser() user: any,
    @Param('id') id: string
  ) {
    return this.roomService.getIpdAdmissionDetails(user.tenantId, id);
  }

  @Post('ipd/admissions/:id/recommend-discharge')
  recommendDischarge(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() data: any
  ) {
    return this.roomService.recommendDischarge(user.tenantId, id, data);
  }

  @Get('patients')
  getPatients(@CurrentUser() user: any) {
    return this.roomService.getPatients(user.tenantId);
  }

  @Get('doctors')
  getDoctors(@CurrentUser() user: any) {
    return this.roomService.getDoctors(user.tenantId);
  }
}
