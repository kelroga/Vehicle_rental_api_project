import { DataSourceOptions } from 'typeorm';
import { User } from '../users/user.entity';
import { Vehicle } from '../vehicles/vehicle.entity';
import { RentalRequest } from '../rental-requests/rental-request.entity';

export const ENTITIES = [User, Vehicle, RentalRequest];

export function buildTypeOrmOptions(env: Record<string, string | undefined>): DataSourceOptions {
  return {
    type: 'mysql',
    host: env.DB_HOST ?? 'localhost',
    port: parseInt(env.DB_PORT ?? '3306', 10),
    username: env.DB_USERNAME ?? 'root',
    password: env.DB_PASSWORD ?? '',
    database: env.DB_NAME ?? 'vehicle_rental_db',
    entities: ENTITIES,
    synchronize: (env.DB_SYNC ?? 'true') === 'true',
    charset: 'utf8mb4',
    timezone: 'Z',
    dateStrings: ['DATE'],
  };
}
