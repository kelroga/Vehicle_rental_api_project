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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Vehicle = void 0;
const typeorm_1 = require("typeorm");
const enums_1 = require("../common/enums");
const decimal_transformer_1 = require("../common/decimal.transformer");
const rental_request_entity_1 = require("../rental-requests/rental-request.entity");
let Vehicle = class Vehicle {
};
exports.Vehicle = Vehicle;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({ name: 'VehicleID', type: 'int' }),
    __metadata("design:type", Number)
], Vehicle.prototype, "vehicleId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'VehicleType', type: 'varchar', length: 50 }),
    __metadata("design:type", String)
], Vehicle.prototype, "vehicleType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'Brand', type: 'varchar', length: 50 }),
    __metadata("design:type", String)
], Vehicle.prototype, "brand", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'Model', type: 'varchar', length: 50 }),
    __metadata("design:type", String)
], Vehicle.prototype, "model", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'PlateNumber', type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], Vehicle.prototype, "plateNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'DailyRate', type: 'decimal', precision: 10, scale: 2, transformer: decimal_transformer_1.decimalTransformer }),
    __metadata("design:type", Number)
], Vehicle.prototype, "dailyRate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'AvailabilityStatus',
        type: 'enum',
        enum: enums_1.AvailabilityStatus,
        default: enums_1.AvailabilityStatus.Available,
    }),
    __metadata("design:type", String)
], Vehicle.prototype, "availabilityStatus", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => rental_request_entity_1.RentalRequest, (rental) => rental.vehicle),
    __metadata("design:type", Array)
], Vehicle.prototype, "rentalRequests", void 0);
exports.Vehicle = Vehicle = __decorate([
    (0, typeorm_1.Unique)('UQ_Vehicles_PlateNumber', ['plateNumber']),
    (0, typeorm_1.Entity)({ name: 'vehicles' })
], Vehicle);
//# sourceMappingURL=vehicle.entity.js.map