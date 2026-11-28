import { IsEnum } from 'class-validator';
import { CreateVehicleDto } from './create-vehicle.dto';
import { AvailabilityStatus } from '../../common/enums';

export class ReplaceVehicleDto extends CreateVehicleDto {
  @IsEnum(AvailabilityStatus, { message: 'availabilityStatus must be Available or Unavailable' })
  declare availabilityStatus: AvailabilityStatus;
}
