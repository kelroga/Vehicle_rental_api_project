import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { RequestStatus } from '../common/enums';
import { decimalTransformer } from '../common/decimal.transformer';
import { User } from '../users/user.entity';
import { Vehicle } from '../vehicles/vehicle.entity';

@Entity({ name: 'rental_requests' })
@Index('IDX_RentalRequests_Vehicle_Dates', ['vehicleId', 'startDate', 'endDate'])
export class RentalRequest {
  @PrimaryGeneratedColumn({ name: 'RentalID', type: 'int' })
  rentalId: number;

  @Column({ name: 'UserID', type: 'int' })
  userId: number;

  @Column({ name: 'VehicleID', type: 'int' })
  vehicleId: number;

  @Column({ name: 'StartDate', type: 'date' })
  startDate: string;

  @Column({ name: 'EndDate', type: 'date' })
  endDate: string;

  @Column({ name: 'TotalCost', type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  totalCost: number;

  @Column({ name: 'RequestStatus', type: 'enum', enum: RequestStatus, default: RequestStatus.Pending })
  requestStatus: RequestStatus;

  @ManyToOne(() => User, (user) => user.rentalRequests, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'UserID', foreignKeyConstraintName: 'FK_RentalRequests_Users' })
  user?: User;

  @ManyToOne(() => Vehicle, (vehicle) => vehicle.rentalRequests, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'VehicleID', foreignKeyConstraintName: 'FK_RentalRequests_Vehicles' })
  vehicle?: Vehicle;
}
