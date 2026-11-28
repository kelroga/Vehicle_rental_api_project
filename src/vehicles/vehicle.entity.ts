import { Unique, Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { AvailabilityStatus } from '../common/enums';
import { decimalTransformer } from '../common/decimal.transformer';
import { RentalRequest } from '../rental-requests/rental-request.entity';

@Unique('UQ_Vehicles_PlateNumber', ['plateNumber'])
@Entity({ name: 'vehicles' })
export class Vehicle {
  @PrimaryGeneratedColumn({ name: 'VehicleID', type: 'int' })
  vehicleId: number;

  @Column({ name: 'VehicleType', type: 'varchar', length: 50 })
  vehicleType: string;

  @Column({ name: 'Brand', type: 'varchar', length: 50 })
  brand: string;

  @Column({ name: 'Model', type: 'varchar', length: 50 })
  model: string;

  @Column({ name: 'PlateNumber', type: 'varchar', length: 20 })
  plateNumber: string;

  @Column({ name: 'DailyRate', type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  dailyRate: number;

  @Column({
    name: 'AvailabilityStatus',
    type: 'enum',
    enum: AvailabilityStatus,
    default: AvailabilityStatus.Available,
  })
  availabilityStatus: AvailabilityStatus;

  @OneToMany(() => RentalRequest, (rental) => rental.vehicle)
  rentalRequests: RentalRequest[];
}
