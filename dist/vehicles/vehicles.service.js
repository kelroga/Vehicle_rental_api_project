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
exports.VehiclesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const vehicle_entity_1 = require("./vehicle.entity");
const rental_request_entity_1 = require("../rental-requests/rental-request.entity");
let VehiclesService = class VehiclesService {
    constructor(vehicles, rentals) {
        this.vehicles = vehicles;
        this.rentals = rentals;
    }
    async findAll(q) {
        if (q.minRate !== undefined && q.maxRate !== undefined && q.minRate > q.maxRate) {
            throw new common_1.BadRequestException('minRate cannot be greater than maxRate.');
        }
        const qb = this.vehicles.createQueryBuilder('v');
        if (q.vehicleType)
            qb.andWhere('v.vehicleType = :vehicleType', { vehicleType: q.vehicleType });
        if (q.brand)
            qb.andWhere('v.brand = :brand', { brand: q.brand });
        if (q.availabilityStatus)
            qb.andWhere('v.availabilityStatus = :status', { status: q.availabilityStatus });
        if (q.minRate !== undefined)
            qb.andWhere('v.dailyRate >= :minRate', { minRate: q.minRate });
        if (q.maxRate !== undefined)
            qb.andWhere('v.dailyRate <= :maxRate', { maxRate: q.maxRate });
        const [data, total] = await qb
            .orderBy('v.vehicleId', 'ASC')
            .skip((q.page - 1) * q.limit)
            .take(q.limit)
            .getManyAndCount();
        return { data, page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) };
    }
    async findOne(id) {
        const vehicle = await this.vehicles.findOne({ where: { vehicleId: id } });
        if (!vehicle)
            throw new common_1.NotFoundException(`No vehicle exists with ID ${id}.`);
        return vehicle;
    }
    async create(dto) {
        await this.ensurePlateIsFree(dto.plateNumber);
        const saved = await this.vehicles.save(this.vehicles.create(dto));
        return this.findOne(saved.vehicleId);
    }
    async replace(id, dto) {
        const vehicle = await this.findOne(id);
        if (dto.plateNumber !== vehicle.plateNumber)
            await this.ensurePlateIsFree(dto.plateNumber, id);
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
    async update(id, dto) {
        const vehicle = await this.findOne(id);
        const changes = Object.fromEntries(Object.entries(dto).filter(([, v]) => v !== undefined));
        if (Object.keys(changes).length === 0) {
            throw new common_1.BadRequestException('Provide at least one vehicle field to update.');
        }
        if (dto.plateNumber && dto.plateNumber !== vehicle.plateNumber)
            await this.ensurePlateIsFree(dto.plateNumber, id);
        await this.vehicles.update(id, changes);
        return this.findOne(id);
    }
    async remove(id) {
        await this.findOne(id);
        const count = await this.rentals.count({ where: { vehicleId: id } });
        if (count > 0) {
            throw new common_1.ConflictException(`Vehicle ${id} has ${count} rental request(s) and cannot be deleted. Set it to Unavailable instead.`);
        }
        await this.vehicles.delete(id);
    }
    async ensurePlateIsFree(plateNumber, exceptId) {
        const existing = await this.vehicles.findOne({ where: { plateNumber } });
        if (existing && existing.vehicleId !== exceptId) {
            throw new common_1.ConflictException(`A vehicle with plate number ${plateNumber} already exists.`);
        }
    }
};
exports.VehiclesService = VehiclesService;
exports.VehiclesService = VehiclesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(vehicle_entity_1.Vehicle)),
    __param(1, (0, typeorm_1.InjectRepository)(rental_request_entity_1.RentalRequest)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], VehiclesService);
//# sourceMappingURL=vehicles.service.js.map