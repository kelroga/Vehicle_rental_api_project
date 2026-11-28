import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { RentalRequest } from '../rental-requests/rental-request.entity';
import { RentalRequestsModule } from '../rental-requests/rental-requests.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, RentalRequest]), RentalRequestsModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
