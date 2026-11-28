import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Not, Repository } from 'typeorm';
import { RentalRequest } from './rental-request.entity';
import { CreateRentalRequestDto } from './dto/create-rental-request.dto';
import { UpdateRentalStatusDto } from './dto/update-rental-status.dto';
import { QueryRentalRequestsDto } from './dto/query-rental-requests.dto';
import { Vehicle } from '../vehicles/vehicle.entity';
import { User } from '../users/user.entity';
import { AuthUser } from '../common/auth-user.interface';
import { AvailabilityStatus, RequestStatus, Role } from '../common/enums';
import { assertSelfOrAdmin } from '../common/access.util';
import { DateRangeDto } from '../common/dto/date-range.dto';
import { rentalDays, todayDateOnly } from '../common/date.util';

export const MAX_RENTAL_DAYS = 30;

const ALLOWED_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  [RequestStatus.Pending]: [RequestStatus.Approved, RequestStatus.Rejected],
  [RequestStatus.Approved]: [RequestStatus.Completed],
  [RequestStatus.Rejected]: [],
  [RequestStatus.Completed]: [],
};

@Injectable()
export class RentalRequestsService {
  constructor(
    @InjectRepository(RentalRequest) private readonly rentals: Repository<RentalRequest>,
    @InjectRepository(Vehicle) private readonly vehicles: Repository<Vehicle>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateRentalRequestDto, actor: AuthUser): Promise<RentalRequest> {
    this.validateDates(dto, true);

    return this.dataSource.transaction(async (manager) => {
      const vehicle = await this.lockVehicle(manager, dto.vehicleId);
      if (vehicle.availabilityStatus !== AvailabilityStatus.Available) {
        throw new ConflictException('This vehicle is currently unavailable for rental.');
      }
      if (await this.hasOverlap(manager, dto.vehicleId, dto.startDate, dto.endDate, [RequestStatus.Approved])) {
        throw new ConflictException('The requested dates conflict with an approved booking for this vehicle.');
      }
      const duplicate = await manager
        .createQueryBuilder(RentalRequest, 'r')
        .where('r.vehicleId = :vehicleId AND r.userId = :userId', { vehicleId: dto.vehicleId, userId: actor.userId })
        .andWhere('r.requestStatus = :pending', { pending: RequestStatus.Pending })
        .andWhere('r.startDate < :endDate AND r.endDate > :startDate', dto)
        .getExists();
      if (duplicate) {
        throw new ConflictException('You already have a pending request for this vehicle on overlapping dates.');
      }

      const rental = manager.create(RentalRequest, {
        userId: actor.userId,
        vehicleId: dto.vehicleId,
        startDate: dto.startDate,
        endDate: dto.endDate,
        totalCost: this.calculateCost(vehicle.dailyRate, dto.startDate, dto.endDate),
        requestStatus: RequestStatus.Pending,
      });
      const saved = await manager.save(rental);
      return manager.findOneOrFail(RentalRequest, { where: { rentalId: saved.rentalId } });
    });
  }

  findAll(query: QueryRentalRequestsDto, actor: AuthUser): Promise<RentalRequest[]> {
    if (query.userId !== undefined && actor.role !== Role.Admin && query.userId !== actor.userId) {
      throw new ForbiddenException('You can only view your own rental requests.');
    }
    const userId = actor.role === Role.Admin ? query.userId : actor.userId;
    return this.rentals.find({
      where: {
        ...(userId !== undefined && { userId }),
        ...(query.vehicleId !== undefined && { vehicleId: query.vehicleId }),
        ...(query.requestStatus !== undefined && { requestStatus: query.requestStatus }),
      },
      order: { rentalId: 'DESC' },
    });
  }

  async findOne(id: number, actor: AuthUser): Promise<RentalRequest> {
    const rental = await this.findById(id);
    assertSelfOrAdmin(actor, rental.userId);
    return rental;
  }

  async updateStatus(id: number, dto: UpdateRentalStatusDto): Promise<RentalRequest> {
    return this.dataSource.transaction(async (manager) => {
      const rental = await manager.findOne(RentalRequest, { where: { rentalId: id } });
      if (!rental) throw new NotFoundException(`No rental request exists with ID ${id}.`);

      const next = dto.requestStatus;
      if (!ALLOWED_TRANSITIONS[rental.requestStatus].includes(next)) {
        throw new BadRequestException(
          `Cannot change a request from ${rental.requestStatus} to ${next}.`,
        );
      }

      if (next === RequestStatus.Approved) {
        const vehicle = await this.lockVehicle(manager, rental.vehicleId);
        if (vehicle.availabilityStatus !== AvailabilityStatus.Available) {
          throw new ConflictException('This vehicle is currently unavailable and the request cannot be approved.');
        }
        const overlap = await this.hasOverlap(
          manager,
          rental.vehicleId,
          rental.startDate,
          rental.endDate,
          [RequestStatus.Approved],
          rental.rentalId,
        );
        if (overlap) {
          throw new ConflictException('This vehicle already has an approved booking that overlaps these dates.');
        }
      }

      await manager.update(RentalRequest, id, { requestStatus: next });
      return manager.findOneOrFail(RentalRequest, { where: { rentalId: id } });
    });
  }

  async remove(id: number, actor: AuthUser): Promise<void> {
    const rental = await this.findById(id);
    assertSelfOrAdmin(actor, rental.userId);
    if (rental.requestStatus === RequestStatus.Approved || rental.requestStatus === RequestStatus.Completed) {
      throw new ConflictException(
        `Request ${id} is ${rental.requestStatus} and is kept as a booking record; only Pending or Rejected requests can be deleted.`,
      );
    }
    await this.rentals.delete(id);
  }

  async findByUser(userId: number, actor: AuthUser): Promise<RentalRequest[]> {
    assertSelfOrAdmin(actor, userId);
    const exists = await this.users.exist({ where: { userId } });
    if (!exists) throw new NotFoundException(`No user exists with ID ${userId}.`);
    return this.rentals.find({ where: { userId }, order: { rentalId: 'DESC' } });
  }

  async findByVehicle(vehicleId: number): Promise<RentalRequest[]> {
    const exists = await this.vehicles.exist({ where: { vehicleId } });
    if (!exists) throw new NotFoundException(`No vehicle exists with ID ${vehicleId}.`);
    return this.rentals.find({ where: { vehicleId }, order: { startDate: 'ASC' } });
  }

  async checkAvailability(vehicleId: number, range: DateRangeDto) {
    this.validateDates(range, false);
    const vehicle = await this.vehicles.findOne({ where: { vehicleId } });
    if (!vehicle) throw new NotFoundException(`No vehicle exists with ID ${vehicleId}.`);

    const conflicts = await this.rentals
      .createQueryBuilder('r')
      .select(['r.startDate', 'r.endDate'])
      .where('r.vehicleId = :vehicleId', { vehicleId })
      .andWhere('r.requestStatus = :approved', { approved: RequestStatus.Approved })
      .andWhere('r.startDate < :endDate AND r.endDate > :startDate', range)
      .orderBy('r.startDate', 'ASC')
      .getMany();

    const listed = vehicle.availabilityStatus === AvailabilityStatus.Available;
    return {
      vehicleId,
      startDate: range.startDate,
      endDate: range.endDate,
      available: listed && conflicts.length === 0,
      reason: !listed
        ? 'Vehicle is marked as Unavailable.'
        : conflicts.length > 0
          ? 'Vehicle has approved bookings on these dates.'
          : null,
      conflictingBookings: conflicts.map((c) => ({ startDate: c.startDate, endDate: c.endDate })),
      days: rentalDays(range.startDate, range.endDate),
      estimatedCost: this.calculateCost(vehicle.dailyRate, range.startDate, range.endDate),
    };
  }


  private async findById(id: number): Promise<RentalRequest> {
    const rental = await this.rentals.findOne({ where: { rentalId: id } });
    if (!rental) throw new NotFoundException(`No rental request exists with ID ${id}.`);
    return rental;
  }

  private async lockVehicle(manager: EntityManager, vehicleId: number): Promise<Vehicle> {
    const vehicle = await manager
      .createQueryBuilder(Vehicle, 'v')
      .setLock('pessimistic_write')
      .where('v.vehicleId = :vehicleId', { vehicleId })
      .getOne();
    if (!vehicle) throw new NotFoundException(`No vehicle exists with ID ${vehicleId}.`);
    return vehicle;
  }

  private hasOverlap(
    manager: EntityManager,
    vehicleId: number,
    startDate: string,
    endDate: string,
    statuses: RequestStatus[],
    excludeRentalId?: number,
  ): Promise<boolean> {
    const qb = manager
      .createQueryBuilder(RentalRequest, 'r')
      .where('r.vehicleId = :vehicleId', { vehicleId })
      .andWhere('r.requestStatus IN (:...statuses)', { statuses })
      .andWhere('r.startDate < :endDate AND r.endDate > :startDate', { startDate, endDate });
    if (excludeRentalId) qb.andWhere({ rentalId: Not(excludeRentalId) });
    return qb.getExists();
  }

  private validateDates(range: DateRangeDto, mustBeFuture: boolean) {
    const { startDate, endDate } = range;
    if (Number.isNaN(Date.parse(`${startDate}T00:00:00Z`)) || Number.isNaN(Date.parse(`${endDate}T00:00:00Z`))) {
      throw new BadRequestException('startDate and endDate must be real calendar dates.');
    }
    for (const d of [startDate, endDate]) {
      if (new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) !== d) {
        throw new BadRequestException(`${d} is not a valid calendar date.`);
      }
    }
    if (endDate <= startDate) throw new BadRequestException('endDate must be after startDate.');
    if (mustBeFuture && startDate < todayDateOnly()) {
      throw new BadRequestException('startDate cannot be in the past.');
    }
    if (rentalDays(startDate, endDate) > MAX_RENTAL_DAYS) {
      throw new BadRequestException(`A rental cannot be longer than ${MAX_RENTAL_DAYS} days.`);
    }
  }

  private calculateCost(dailyRate: number, startDate: string, endDate: string): number {
    return Math.round(dailyRate * rentalDays(startDate, endDate) * 100) / 100;
  }
}
