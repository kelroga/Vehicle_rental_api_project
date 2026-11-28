"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ENTITIES = void 0;
exports.buildTypeOrmOptions = buildTypeOrmOptions;
const user_entity_1 = require("../users/user.entity");
const vehicle_entity_1 = require("../vehicles/vehicle.entity");
const rental_request_entity_1 = require("../rental-requests/rental-request.entity");
exports.ENTITIES = [user_entity_1.User, vehicle_entity_1.Vehicle, rental_request_entity_1.RentalRequest];
function buildTypeOrmOptions(env) {
    return {
        type: 'mysql',
        host: env.DB_HOST ?? 'localhost',
        port: parseInt(env.DB_PORT ?? '3306', 10),
        username: env.DB_USERNAME ?? 'root',
        password: env.DB_PASSWORD ?? '',
        database: env.DB_NAME ?? 'vehicle_rental_db',
        entities: exports.ENTITIES,
        synchronize: (env.DB_SYNC ?? 'true') === 'true',
        charset: 'utf8mb4',
        timezone: 'Z',
        dateStrings: ['DATE'],
    };
}
//# sourceMappingURL=typeorm.config.js.map