import { Unique, Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Exclude } from 'class-transformer';
import { Role } from '../common/enums';
import { RentalRequest } from '../rental-requests/rental-request.entity';

@Unique('UQ_Users_Email', ['email'])
@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn({ name: 'UserID', type: 'int' })
  userId: number;

  @Column({ name: 'FullName', type: 'varchar', length: 100 })
  fullName: string;

  @Column({ name: 'Email', type: 'varchar', length: 100 })
  email: string;

  @Exclude()
  @Column({ name: 'Password', type: 'varchar', length: 255, select: false })
  password: string;

  @Column({ name: 'Role', type: 'enum', enum: Role, default: Role.Customer })
  role: Role;

  @OneToMany(() => RentalRequest, (rental) => rental.user)
  rentalRequests: RentalRequest[];
}
