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
exports.RentalRequest = void 0;
const typeorm_1 = require("typeorm");
const enums_1 = require("../common/enums");
const decimal_transformer_1 = require("../common/decimal.transformer");
const user_entity_1 = require("../users/user.entity");
const vehicle_entity_1 = require("../vehicles/vehicle.entity");
let RentalRequest = class RentalRequest {
};
exports.RentalRequest = RentalRequest;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({ name: 'RentalID', type: 'int' }),
    __metadata("design:type", Number)
], RentalRequest.prototype, "rentalId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'UserID', type: 'int' }),
    __metadata("design:type", Number)
], RentalRequest.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'VehicleID', type: 'int' }),
    __metadata("design:type", Number)
], RentalRequest.prototype, "vehicleId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'StartDate', type: 'date' }),
    __metadata("design:type", String)
], RentalRequest.prototype, "startDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'EndDate', type: 'date' }),
    __metadata("design:type", String)
], RentalRequest.prototype, "endDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'TotalCost', type: 'decimal', precision: 10, scale: 2, transformer: decimal_transformer_1.decimalTransformer }),
    __metadata("design:type", Number)
], RentalRequest.prototype, "totalCost", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'RequestStatus', type: 'enum', enum: enums_1.RequestStatus, default: enums_1.RequestStatus.Pending }),
    __metadata("design:type", String)
], RentalRequest.prototype, "requestStatus", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.rentalRequests, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'UserID', foreignKeyConstraintName: 'FK_RentalRequests_Users' }),
    __metadata("design:type", user_entity_1.User)
], RentalRequest.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => vehicle_entity_1.Vehicle, (vehicle) => vehicle.rentalRequests, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'VehicleID', foreignKeyConstraintName: 'FK_RentalRequests_Vehicles' }),
    __metadata("design:type", vehicle_entity_1.Vehicle)
], RentalRequest.prototype, "vehicle", void 0);
exports.RentalRequest = RentalRequest = __decorate([
    (0, typeorm_1.Entity)({ name: 'rental_requests' }),
    (0, typeorm_1.Index)('IDX_RentalRequests_Vehicle_Dates', ['vehicleId', 'startDate', 'endDate'])
], RentalRequest);
//# sourceMappingURL=rental-request.entity.js.map