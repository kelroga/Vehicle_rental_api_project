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
exports.RentalRequestsController = void 0;
const common_1 = require("@nestjs/common");
const rental_requests_service_1 = require("./rental-requests.service");
const create_rental_request_dto_1 = require("./dto/create-rental-request.dto");
const update_rental_status_dto_1 = require("./dto/update-rental-status.dto");
const query_rental_requests_dto_1 = require("./dto/query-rental-requests.dto");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const enums_1 = require("../common/enums");
let RentalRequestsController = class RentalRequestsController {
    constructor(rentalsService) {
        this.rentalsService = rentalsService;
    }
    create(dto, user) {
        return this.rentalsService.create(dto, user);
    }
    async findAll(query, user) {
        return { data: await this.rentalsService.findAll(query, user) };
    }
    findOne(id, user) {
        return this.rentalsService.findOne(id, user);
    }
    updateStatus(id, dto) {
        return this.rentalsService.updateStatus(id, dto);
    }
    remove(id, user) {
        return this.rentalsService.remove(id, user);
    }
};
exports.RentalRequestsController = RentalRequestsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_rental_request_dto_1.CreateRentalRequestDto, Object]),
    __metadata("design:returntype", void 0)
], RentalRequestsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_rental_requests_dto_1.QueryRentalRequestsDto, Object]),
    __metadata("design:returntype", Promise)
], RentalRequestsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], RentalRequestsController.prototype, "findOne", null);
__decorate([
    (0, roles_decorator_1.Roles)(enums_1.Role.Admin),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, update_rental_status_dto_1.UpdateRentalStatusDto]),
    __metadata("design:returntype", void 0)
], RentalRequestsController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(204),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], RentalRequestsController.prototype, "remove", null);
exports.RentalRequestsController = RentalRequestsController = __decorate([
    (0, common_1.Controller)('rental-requests'),
    __metadata("design:paramtypes", [rental_requests_service_1.RentalRequestsService])
], RentalRequestsController);
//# sourceMappingURL=rental-requests.controller.js.map