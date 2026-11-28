import { IsInt, IsPositive } from 'class-validator';
import { DateRangeDto } from '../../common/dto/date-range.dto';

export class CreateRentalRequestDto extends DateRangeDto {
  @IsInt({ message: 'vehicleId must be an integer' })
  @IsPositive()
  vehicleId: number;
}
