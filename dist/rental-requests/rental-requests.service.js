"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RentalRequestsService = exports.MAX_RENTAL_DAYS = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const rental_request_entity_1 = require("./rental-request.entity");
const vehicle_entity_1 = require("../vehicles/vehicle.entity");
const user_entity_1 = require("../users/user.entity");
const enums_1 = require("../common/enums");
const access_util_1 = require("../common/access.util");
const date_util_1 = require("../common/date.util");
exports.MAX_RENTAL_DAYS = 30;
const ALLOWED_TRANSITIONS = {
    [enums_1.RequestStatus.Pending]: [enums_1.RequestStatus.Approved, enums_1.RequestStatus.Rejected],
    [enums_1.RequestStatus.Approved]: [enums_1.RequestStatus.Completed],
    [enums_1.RequestStatus.Rejected]: [],
    [enums_1.RequestStatus.Completed]: [],
};
let RentalRequestsService = class RentalRequestsService {
    constructor(rentals, vehicles, users, dataSource) {
        this.rentals = rentals;
        this.vehicles = vehicles;
        this.users = users;
        this.dataSource = dataSource;
    }
    async create(dto, actor) {
        this.validateDates(dto, true);
        return this.dataSource.transaction(async (manager) => {
            const vehicle = await this.lockVehicle(manager, dto.vehicleId);
            if (vehicle.availabilityStatus !== enums_1.AvailabilityStatus.Available) {
                throw new common_1.ConflictException('This vehicle is currently unavailable for rental.');
            }
            if (await this.hasOverlap(manager, dto.vehicleId, dto.startDate, dto.endDate, [enums_1.RequestStatus.Approved])) {
                throw new common_1.ConflictException('The requested dates conflict with an approved booking for this vehicle.');
            }
            const duplicate = await manager
                .createQueryBuilder(rental_request_entity_1.RentalRequest, 'r')
                .where('r.vehicleId = :vehicleId AND r.userId = :userId', { vehicleId: dto.vehicleId, userId: actor.userId })
                .andWhere('r.requestStatus = :pending', { pending: enums_1.RequestStatus.Pending })
                .andWhere('r.startDate < :endDate AND r.endDate > :startDate', dto)
                .getExists();
            if (duplicate) {
                throw new common_1.ConflictException('You already have a pending request for this vehicle on overlapping dates.');
            }
            const rental = manager.create(rental_request_entity_1.RentalRequest, {
                userId: actor.userId,
                vehicleId: dto.vehicleId,
                startDate: dto.startDate,
                endDate: dto.endDate,
                totalCost: this.calculateCost(vehicle.dailyRate, dto.startDate, dto.endDate),
                requestStatus: enums_1.RequestStatus.Pending,
            });
            const saved = await manager.save(rental);
            return manager.findOneOrFail(rental_request_entity_1.RentalRequest, { where: { rentalId: saved.rentalId } });
        });
    }
    findAll(query, actor) {
        if (query.userId !== undefined && actor.role !== enums_1.Role.Admin && query.userId !== actor.userId) {
            throw new common_1.ForbiddenException('You can only view your own rental requests.');
        }
        const userId = actor.role === enums_1.Role.Admin ? query.userId : actor.userId;
        return this.rentals.find({
            where: {
                ...(userId !== undefined && { userId }),
                ...(query.vehicleId !== undefined && { vehicleId: query.vehicleId }),
                ...(query.requestStatus !== undefined && { requestStatus: query.requestStatus }),
            },
            order: { rentalId: 'DESC' },
        });
    }
    async findOne(id, actor) {
        const rental = await this.findById(id);
        (0, access_util_1.assertSelfOrAdmin)(actor, rental.userId);
        return rental;
    }
    async updateStatus(id, dto) {
        return this.dataSource.transaction(async (manager) => {
            const rental = await manager.findOne(rental_request_entity_1.RentalRequest, { where: { rentalId: id } });
            if (!rental)
                throw new common_1.NotFoundException(`No rental request exists with ID ${id}.`);
            const next = dto.requestStatus;
            if (!ALLOWED_TRANSITIONS[rental.requestStatus].includes(next)) {
                throw new common_1.BadRequestException(`Cannot change a request from ${rental.requestStatus} to ${next}.`);
            }
            if (next === enums_1.RequestStatus.Approved) {
                const vehicle = await this.lockVehicle(manager, rental.vehicleId);
                if (vehicle.availabilityStatus !== enums_1.AvailabilityStatus.Available) {
                    throw new common_1.ConflictException('This vehicle is currently unavailable and the request cannot be approved.');
                }
                const overlap = await this.hasOverlap(manager, rental.vehicleId, rental.startDate, rental.endDate, [enums_1.RequestStatus.Approved], rental.rentalId);
                if (overlap) {
                    throw new common_1.ConflictException('This vehicle already has an approved booking that overlaps these dates.');
                }
            }
            await manager.update(rental_request_entity_1.RentalRequest, id, { requestStatus: next });
            return manager.findOneOrFail(rental_request_entity_1.RentalRequest, { where: { rentalId: id } });
        });
    }
    async remove(id, actor) {
        const rental = await this.findById(id);
        (0, access_util_1.assertSelfOrAdmin)(actor, rental.userId);
        if (rental.requestStatus === enums_1.RequestStatus.Approved || rental.requestStatus === enums_1.RequestStatus.Completed) {
            throw new common_1.ConflictException(`Request ${id} is ${rental.requestStatus} and is kept as a booking record; only Pending or Rejected requests can be deleted.`);
        }
        await this.rentals.delete(id);
    }
    async findByUser(userId, actor) {
        (0, access_util_1.assertSelfOrAdmin)(actor, userId);
        const exists = await this.users.exist({ where: { userId } });
        if (!exists)
            throw new common_1.NotFoundException(`No user exists with ID ${userId}.`);
        return this.rentals.find({ where: { userId }, order: { rentalId: 'DESC' } });
    }
    async findByVehicle(vehicleId) {
        const exists = await this.vehicles.exist({ where: { vehicleId } });
        if (!exists)
            throw new common_1.NotFoundException(`No vehicle exists with ID ${vehicleId}.`);
        return this.rentals.find({ where: { vehicleId }, order: { startDate: 'ASC' } });
    }
    async checkAvailability(vehicleId, range) {
        this.validateDates(range, false);
        const vehicle = await this.vehicles.findOne({ where: { vehicleId } });
        if (!vehicle)
            throw new common_1.NotFoundException(`No vehicle exists with ID ${vehicleId}.`);
        const conflicts = await this.rentals
            .createQueryBuilder('r')
            .select(['r.startDate', 'r.endDate'])
            .where('r.vehicleId = :vehicleId', { vehicleId })
            .andWhere('r.requestStatus = :approved', { approved: enums_1.RequestStatus.Approved })
            .andWhere('r.startDate < :endDate AND r.endDate > :startDate', range)
            .orderBy('r.startDate', 'ASC')
            .getMany();
        const listed = vehicle.availabilityStatus === enums_1.AvailabilityStatus.Available;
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
            days: (0, date_util_1.rentalDays)(range.startDate, range.endDate),
            estimatedCost: this.calculateCost(vehicle.dailyRate, range.startDate, range.endDate),
        };
    }
    async findById(id) {
        const rental = await this.rentals.findOne({ where: { rentalId: id } });
        if (!rental)
            throw new common_1.NotFoundException(`No rental request exists with ID ${id}.`);
        return rental;
    }
    async lockVehicle(manager, vehicleId) {
        const vehicle = await manager
            .createQueryBuilder(vehicle_entity_1.Vehicle, 'v')
            .setLock('pessimistic_write')
            .where('v.vehicleId = :vehicleId', { vehicleId })
            .getOne();
        if (!vehicle)
            throw new common_1.NotFoundException(`No vehicle exists with ID ${vehicleId}.`);
        return vehicle;
    }
    hasOverlap(manager, vehicleId, startDate, endDate, statuses, excludeRentalId) {
        const qb = manager
            .createQueryBuilder(rental_request_entity_1.RentalRequest, 'r')
            .where('r.vehicleId = :vehicleId', { vehicleId })
            .andWhere('r.requestStatus IN (:...statuses)', { statuses })
            .andWhere('r.startDate < :endDate AND r.endDate > :startDate', { startDate, endDate });
        if (excludeRentalId)
            qb.andWhere({ rentalId: (0, typeorm_2.Not)(excludeRentalId) });
        return qb.getExists();
    }
    validateDates(range, mustBeFuture) {
        const { startDate, endDate } = range;
        if (Number.isNaN(Date.parse(`${startDate}T00:00:00Z`)) || Number.isNaN(Date.parse(`${endDate}T00:00:00Z`))) {
            throw new common_1.BadRequestException('startDate and endDate must be real calendar dates.');
        }
        for (const d of [startDate, endDate]) {
            if (new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) !== d) {
                throw new common_1.BadRequestException(`${d} is not a valid calendar date.`);
            }
        }
        if (endDate <= startDate)
            throw new common_1.BadRequestException('endDate must be after startDate.');
        if (mustBeFuture && startDate < (0, date_util_1.todayDateOnly)()) {
            throw new common_1.BadRequestException('startDate cannot be in the past.');
        }
        if ((0, date_util_1.rentalDays)(startDate, endDate) > exports.MAX_RENTAL_DAYS) {
            throw new common_1.BadRequestException(`A rental cannot be longer than ${exports.MAX_RENTAL_DAYS} days.`);
        }
    }
    calculateCost(dailyRate, startDate, endDate) {
        return Math.round(dailyRate * (0, date_util_1.rentalDays)(startDate, endDate) * 100) / 100;
    }
};
exports.RentalRequestsService = RentalRequestsService;
exports.RentalRequestsService = RentalRequestsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(rental_request_entity_1.RentalRequest)),
    __param(1, (0, typeorm_1.InjectRepository)(vehicle_entity_1.Vehicle)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], RentalRequestsService);
//# sourceMappingURL=rental-requests.service.js.map