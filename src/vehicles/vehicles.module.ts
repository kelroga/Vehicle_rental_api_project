import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vehicle } from './vehicle.entity';
import { VehiclesService } from './vehicles.service';
import { VehiclesController } from './vehicles.controller';
import { RentalRequest } from '../rental-requests/rental-request.entity';
import { RentalRequestsModule } from '../rental-requests/rental-requests.module';

@Module({
  imports: [TypeOrmModule.forFeature([Vehicle, RentalRequest]), RentalRequestsModule],
  controllers: [VehiclesController],
  providers: [VehiclesService],
})
export class VehiclesModule {}
