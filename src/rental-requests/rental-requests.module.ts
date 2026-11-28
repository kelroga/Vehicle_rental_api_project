import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RentalRequest } from './rental-request.entity';
import { RentalRequestsService } from './rental-requests.service';
import { RentalRequestsController } from './rental-requests.controller';
import { Vehicle } from '../vehicles/vehicle.entity';
import { User } from '../users/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([RentalRequest, Vehicle, User])],
  controllers: [RentalRequestsController],
  providers: [RentalRequestsService],
  exports: [RentalRequestsService],
})
export class RentalRequestsModule {}
