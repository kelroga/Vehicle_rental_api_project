import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { ReplaceVehicleDto } from './dto/replace-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { QueryVehiclesDto } from './dto/query-vehicles.dto';
import { DateRangeDto } from '../common/dto/date-range.dto';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums';
import { RentalRequestsService } from '../rental-requests/rental-requests.service';

@Controller('vehicles')
export class VehiclesController {
  constructor(
    private readonly vehiclesService: VehiclesService,
    private readonly rentalsService: RentalRequestsService,
  ) {}

  @Public()
  @Get()
  findAll(@Query() query: QueryVehiclesDto) {
    return this.vehiclesService.findAll(query);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.findOne(id);
  }

  @Public()
  @Get(':id/availability')
  checkAvailability(@Param('id', ParseIntPipe) id: number, @Query() range: DateRangeDto) {
    return this.rentalsService.checkAvailability(id, range);
  }

  @Roles(Role.Admin)
  @Post()
  create(@Body() dto: CreateVehicleDto) {
    return this.vehiclesService.create(dto);
  }

  @Roles(Role.Admin)
  @Put(':id')
  replace(@Param('id', ParseIntPipe) id: number, @Body() dto: ReplaceVehicleDto) {
    return this.vehiclesService.replace(id, dto);
  }

  @Roles(Role.Admin)
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateVehicleDto) {
    return this.vehiclesService.update(id, dto);
  }

  @Roles(Role.Admin)
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.remove(id);
  }

  @Roles(Role.Admin)
  @Get(':id/rental-requests')
  async findRentals(@Param('id', ParseIntPipe) id: number) {
    return { data: await this.rentalsService.findByVehicle(id) };
  }
}
