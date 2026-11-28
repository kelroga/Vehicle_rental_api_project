
import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { buildTypeOrmOptions } from './typeorm.config';
import { ensureCheckConstraints } from './check-constraints';
import { User } from '../users/user.entity';
import { Vehicle } from '../vehicles/vehicle.entity';
import { AvailabilityStatus, Role } from '../common/enums';

async function seed() {
  const ds = new DataSource({ ...buildTypeOrmOptions(process.env), synchronize: true });
  await ds.initialize();
  await ensureCheckConstraints(ds);
  const users = ds.getRepository(User);
  const vehicles = ds.getRepository(Vehicle);

  const accounts = [
    {
      fullName: 'System Administrator',
      email: (process.env.ADMIN_EMAIL ?? 'admin@rental.com').toLowerCase(),
      password: process.env.ADMIN_PASSWORD ?? 'Admin@12345',
      role: Role.Admin,
    },
    { fullName: 'Juan Dela Cruz', email: 'juan@example.com', password: 'Customer123', role: Role.Customer },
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
    await vehicles.save(vehicles.create({ ...v, availabilityStatus: AvailabilityStatus.Available }));
    console.log(`+ vehicle ${v.brand} ${v.model} (${v.plateNumber})`);
  }

  await ds.destroy();
  console.log('Seeding complete.');
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
