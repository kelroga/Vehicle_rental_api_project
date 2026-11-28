import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { RentalRequestsService } from './rental-requests.service';
import { CreateRentalRequestDto } from './dto/create-rental-request.dto';
import { UpdateRentalStatusDto } from './dto/update-rental-status.dto';
import { QueryRentalRequestsDto } from './dto/query-rental-requests.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthUser } from '../common/auth-user.interface';
import { Role } from '../common/enums';

@Controller('rental-requests')
export class RentalRequestsController {
  constructor(private readonly rentalsService: RentalRequestsService) {}

  @Post()
  create(@Body() dto: CreateRentalRequestDto, @CurrentUser() user: AuthUser) {
    return this.rentalsService.create(dto, user);
  }

  @Get()
  async findAll(@Query() query: QueryRentalRequestsDto, @CurrentUser() user: AuthUser) {
    return { data: await this.rentalsService.findAll(query, user) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.rentalsService.findOne(id, user);
  }

  @Roles(Role.Admin)
  @Patch(':id')
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRentalStatusDto) {
    return this.rentalsService.updateStatus(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.rentalsService.remove(id, user);
  }
}
