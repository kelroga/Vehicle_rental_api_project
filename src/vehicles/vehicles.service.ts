import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from './vehicle.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { ReplaceVehicleDto } from './dto/replace-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { QueryVehiclesDto } from './dto/query-vehicles.dto';
import { RentalRequest } from '../rental-requests/rental-request.entity';

@Injectable()
export class VehiclesService {
  constructor(
    @InjectRepository(Vehicle) private readonly vehicles: Repository<Vehicle>,
    @InjectRepository(RentalRequest) private readonly rentals: Repository<RentalRequest>,
  ) {}

  async findAll(q: QueryVehiclesDto) {
    if (q.minRate !== undefined && q.maxRate !== undefined && q.minRate > q.maxRate) {
      throw new BadRequestException('minRate cannot be greater than maxRate.');
    }
    const qb = this.vehicles.createQueryBuilder('v');
    if (q.vehicleType) qb.andWhere('v.vehicleType = :vehicleType', { vehicleType: q.vehicleType });
    if (q.brand) qb.andWhere('v.brand = :brand', { brand: q.brand });
    if (q.availabilityStatus) qb.andWhere('v.availabilityStatus = :status', { status: q.availabilityStatus });
    if (q.minRate !== undefined) qb.andWhere('v.dailyRate >= :minRate', { minRate: q.minRate });
    if (q.maxRate !== undefined) qb.andWhere('v.dailyRate <= :maxRate', { maxRate: q.maxRate });

    const [data, total] = await qb
      .orderBy('v.vehicleId', 'ASC')
      .skip((q.page - 1) * q.limit)
      .take(q.limit)
      .getManyAndCount();

    return { data, page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) };
  }

  async findOne(id: number): Promise<Vehicle> {
    const vehicle = await this.vehicles.findOne({ where: { vehicleId: id } });
    if (!vehicle) throw new NotFoundException(`No vehicle exists with ID ${id}.`);
    return vehicle;
  }

  async create(dto: CreateVehicleDto): Promise<Vehicle> {
    await this.ensurePlateIsFree(dto.plateNumber);
    const saved = await this.vehicles.save(this.vehicles.create(dto));
    return this.findOne(saved.vehicleId);
  }

  async replace(id: number, dto: ReplaceVehicleDto): Promise<Vehicle> {
    const vehicle = await this.findOne(id);
    if (dto.plateNumber !== vehicle.plateNumber) await this.ensurePlateIsFree(dto.plateNumber, id);
    await this.vehicles.update(id, {
      vehicleType: dto.vehicleType,
      brand: dto.brand,
      model: dto.model,
      plateNumber: dto.plateNumber,
      dailyRate: dto.dailyRate,
      availabilityStatus: dto.availabilityStatus,
    });
    return this.findOne(id);
  }

  async update(id: number, dto: UpdateVehicleDto): Promise<Vehicle> {
    const vehicle = await this.findOne(id);
    const changes = Object.fromEntries(Object.entries(dto).filter(([, v]) => v !== undefined));
    if (Object.keys(changes).length === 0) {
      throw new BadRequestException('Provide at least one vehicle field to update.');
    }
    if (dto.plateNumber && dto.plateNumber !== vehicle.plateNumber) await this.ensurePlateIsFree(dto.plateNumber, id);
    await this.vehicles.update(id, changes);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    const count = await this.rentals.count({ where: { vehicleId: id } });
    if (count > 0) {
      throw new ConflictException(
        `Vehicle ${id} has ${count} rental request(s) and cannot be deleted. Set it to Unavailable instead.`,
      );
    }
    await this.vehicles.delete(id);
  }

  private async ensurePlateIsFree(plateNumber: string, exceptId?: number) {
    const existing = await this.vehicles.findOne({ where: { plateNumber } });
    if (existing && existing.vehicleId !== exceptId) {
      throw new ConflictException(`A vehicle with plate number ${plateNumber} already exists.`);
    }
  }
}
