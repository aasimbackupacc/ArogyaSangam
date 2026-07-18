import { Controller, Get, Query, Param } from '@nestjs/common';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  async globalSearch(
    @Query('city') city: string,
    @Query('q') query: string,
  ) {
    return this.searchService.searchAll(city, query);
  }

  @Get('category/:type')
  async searchByCategory(
    @Param('type') type: string,
    @Query('city') city: string,
  ) {
    return this.searchService.searchByCategory(type, city);
  }

  @Get('hospital/:id')
  async getHospitalDetails(
    @Param('id') id: string,
  ) {
    return this.searchService.getHospitalDetails(id);
  }

  @Get('doctor/:id')
  async getDoctorDetails(
    @Param('id') id: string,
  ) {
    return this.searchService.getDoctorDetails(id);
  }

  @Get('doctor/:id/slots')
  async getDoctorSlots(
    @Param('id') id: string,
    @Query('date') date: string,
  ) {
    return this.searchService.getDoctorSlots(id, date);
  }
}
