"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = exports.BCRYPT_ROUNDS = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcrypt"));
const user_entity_1 = require("./user.entity");
const enums_1 = require("../common/enums");
const access_util_1 = require("../common/access.util");
const rental_request_entity_1 = require("../rental-requests/rental-request.entity");
exports.BCRYPT_ROUNDS = 10;
let UsersService = class UsersService {
    constructor(users, rentals) {
        this.users = users;
        this.rentals = rentals;
    }
    async register(dto) {
        await this.ensureEmailIsFree(dto.email);
        const user = this.users.create({
            fullName: dto.fullName,
            email: dto.email,
            password: await bcrypt.hash(dto.password, exports.BCRYPT_ROUNDS),
            role: enums_1.Role.Customer,
        });
        const saved = await this.users.save(user);
        return this.findById(saved.userId);
    }
    findAll() {
        return this.users.find({ order: { userId: 'ASC' } });
    }
    async findById(id) {
        const user = await this.users.findOne({ where: { userId: id } });
        if (!user)
            throw new common_1.NotFoundException(`No user exists with ID ${id}.`);
        return user;
    }
    async findOne(id, actor) {
        (0, access_util_1.assertSelfOrAdmin)(actor, id);
        return this.findById(id);
    }
    findByEmailWithPassword(email) {
        return this.users
            .createQueryBuilder('u')
            .addSelect('u.password')
            .where('u.email = :email', { email: email.trim().toLowerCase() })
            .getOne();
    }
    async update(id, dto, actor) {
        (0, access_util_1.assertSelfOrAdmin)(actor, id);
        const user = await this.findById(id);
        if (dto.role !== undefined && actor.role !== enums_1.Role.Admin) {
            throw new common_1.ForbiddenException('Only administrators can change a user role.');
        }
        if (dto.role !== undefined && actor.userId === id && dto.role !== enums_1.Role.Admin) {
            throw new common_1.BadRequestException('Administrators cannot remove their own Admin role.');
        }
        if (dto.email && dto.email !== user.email)
            await this.ensureEmailIsFree(dto.email);
        if (dto.fullName === undefined && dto.email === undefined && dto.role === undefined) {
            throw new common_1.BadRequestException('Provide at least one field to update: fullName, email or role.');
        }
        await this.users.update(id, {
            ...(dto.fullName !== undefined && { fullName: dto.fullName }),
            ...(dto.email !== undefined && { email: dto.email }),
            ...(dto.role !== undefined && { role: dto.role }),
        });
        return this.findById(id);
    }
    async changePassword(id, dto, actor) {
        if (actor.userId !== id)
            throw new common_1.ForbiddenException('You can only change your own password.');
        const user = await this.users
            .createQueryBuilder('u')
            .addSelect('u.password')
            .where('u.userId = :id', { id })
            .getOne();
        if (!user)
            throw new common_1.NotFoundException(`No user exists with ID ${id}.`);
        const matches = await bcrypt.compare(dto.currentPassword, user.password);
        if (!matches)
            throw new common_1.UnauthorizedException('Current password is incorrect.');
        await this.users.update(id, { password: await bcrypt.hash(dto.newPassword, exports.BCRYPT_ROUNDS) });
    }
    async remove(id, actor) {
        if (actor.userId === id)
            throw new common_1.BadRequestException('Administrators cannot delete their own account.');
        await this.findById(id);
        const count = await this.rentals.count({ where: { userId: id } });
        if (count > 0) {
            throw new common_1.ConflictException(`User ${id} has ${count} rental request(s) and cannot be deleted while that history exists.`);
        }
        await this.users.delete(id);
    }
    async ensureEmailIsFree(email) {
        const exists = await this.users.exist({ where: { email } });
        if (exists)
            throw new common_1.ConflictException('An account with this email already exists.');
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(rental_request_entity_1.RentalRequest)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map