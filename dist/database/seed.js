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
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
require("dotenv/config");
const typeorm_1 = require("typeorm");
const bcrypt = __importStar(require("bcrypt"));
const typeorm_config_1 = require("./typeorm.config");
const check_constraints_1 = require("./check-constraints");
const user_entity_1 = require("../users/user.entity");
const vehicle_entity_1 = require("../vehicles/vehicle.entity");
const enums_1 = require("../common/enums");
async function seed() {
    const ds = new typeorm_1.DataSource({ ...(0, typeorm_config_1.buildTypeOrmOptions)(process.env), synchronize: true });
    await ds.initialize();
    await (0, check_constraints_1.ensureCheckConstraints)(ds);
    const users = ds.getRepository(user_entity_1.User);
    const vehicles = ds.getRepository(vehicle_entity_1.Vehicle);
    const accounts = [
        {
            fullName: 'System Administrator',
            email: (process.env.ADMIN_EMAIL ?? 'admin@rental.com').toLowerCase(),
            password: process.env.ADMIN_PASSWORD ?? 'Admin@12345',
            role: enums_1.Role.Admin,
        },
        { fullName: 'Juan Dela Cruz', email: 'juan@example.com', password: 'Customer123', role: enums_1.Role.Customer },
    ];
    for (const a of accounts) {
        if (await users.exist({ where: { email: a.email } })) {
            console.log(`- user ${a.email} already exists, skipped`);
            continue;
        }
        await users.save(users.create({ ...a, password: await bcrypt.hash(a.password, 10) }));
        console.log(`+ user ${a.email} (${a.role})`);
    }
    const fleet = [
        { vehicleType: 'Sedan', brand: 'Toyota', model: 'Vios', plateNumber: 'XYZ5678', dailyRate: 1500 },
        { vehicleType: 'SUV', brand: 'Toyota', model: 'Fortuner', plateNumber: 'ABC1234', dailyRate: 2500 },
        { vehicleType: 'SUV', brand: 'Mitsubishi', model: 'Montero Sport', plateNumber: 'NBC4321', dailyRate: 2700 },
        { vehicleType: 'Van', brand: 'Toyota', model: 'HiAce', plateNumber: 'VAN2024', dailyRate: 3500 },
        { vehicleType: 'Motorcycle', brand: 'Honda', model: 'Click 125i', plateNumber: '123ABC', dailyRate: 500 },
        { vehicleType: 'Sedan', brand: 'Honda', model: 'City', plateNumber: 'HCT9090', dailyRate: 1600 },
    ];
    for (const v of fleet) {
        if (await vehicles.exist({ where: { plateNumber: v.plateNumber } })) {
            console.log(`- vehicle ${v.plateNumber} already exists, skipped`);
            continue;
        }
        await vehicles.save(vehicles.create({ ...v, availabilityStatus: enums_1.AvailabilityStatus.Available }));
        console.log(`+ vehicle ${v.brand} ${v.model} (${v.plateNumber})`);
    }
    await ds.destroy();
    console.log('Seeding complete.');
}
seed().catch((err) => {
    console.error('Seeding failed:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map