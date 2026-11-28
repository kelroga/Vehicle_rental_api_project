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
exports.VehiclesController = void 0;
const common_1 = require("@nestjs/common");
const vehicles_service_1 = require("./vehicles.service");
const create_vehicle_dto_1 = require("./dto/create-vehicle.dto");
const replace_vehicle_dto_1 = require("./dto/replace-vehicle.dto");
const update_vehicle_dto_1 = require("./dto/update-vehicle.dto");
const query_vehicles_dto_1 = require("./dto/query-vehicles.dto");
const date_range_dto_1 = require("../common/dto/date-range.dto");
const public_decorator_1 = require("../common/decorators/public.decorator");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const enums_1 = require("../common/enums");
const rental_requests_service_1 = require("../rental-requests/rental-requests.service");
let VehiclesController = class VehiclesController {
    constructor(vehiclesService, rentalsService) {
        this.vehiclesService = vehiclesService;
        this.rentalsService = rentalsService;
    }
    findAll(query) {
        return this.vehiclesService.findAll(query);
    }
    findOne(id) {
        return this.vehiclesService.findOne(id);
    }
    checkAvailability(id, range) {
        return this.rentalsService.checkAvailability(id, range);
    }
    create(dto) {
        return this.vehiclesService.create(dto);
    }
    replace(id, dto) {
        return this.vehiclesService.replace(id, dto);
    }
    update(id, dto) {
        return this.vehiclesService.update(id, dto);
    }
    remove(id) {
        return this.vehiclesService.remove(id);
    }
    async findRentals(id) {
        return { data: await this.rentalsService.findByVehicle(id) };
    }
};
exports.VehiclesController = VehiclesController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_vehicles_dto_1.QueryVehiclesDto]),
    __metadata("design:returntype", void 0)
], VehiclesController.prototype, "findAll", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], VehiclesController.prototype, "findOne", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)(':id/availability'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, date_range_dto_1.DateRangeDto]),
    __metadata("design:returntype", void 0)
], VehiclesController.prototype, "checkAvailability", null);
__decorate([
    (0, roles_decorator_1.Roles)(enums_1.Role.Admin),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_vehicle_dto_1.CreateVehicleDto]),
    __metadata("design:returntype", void 0)
], VehiclesController.prototype, "create", null);
__decorate([
    (0, roles_decorator_1.Roles)(enums_1.Role.Admin),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, replace_vehicle_dto_1.ReplaceVehicleDto]),
    __metadata("design:returntype", void 0)
], VehiclesController.prototype, "replace", null);
__decorate([
    (0, roles_decorator_1.Roles)(enums_1.Role.Admin),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, update_vehicle_dto_1.UpdateVehicleDto]),
    __metadata("design:returntype", void 0)
], VehiclesController.prototype, "update", null);
__decorate([
    (0, roles_decorator_1.Roles)(enums_1.Role.Admin),
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(204),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], VehiclesController.prototype, "remove", null);
__decorate([
    (0, roles_decorator_1.Roles)(enums_1.Role.Admin),
    (0, common_1.Get)(':id/rental-requests'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], VehiclesController.prototype, "findRentals", null);
exports.VehiclesController = VehiclesController = __decorate([
    (0, common_1.Controller)('vehicles'),
    __metadata("design:paramtypes", [vehicles_service_1.VehiclesService,
        rental_requests_service_1.RentalRequestsService])
], VehiclesController);
//# sourceMappingURL=vehicles.controller.js.map