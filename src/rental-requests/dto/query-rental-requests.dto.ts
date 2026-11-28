import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { RequestStatus } from '../../common/enums';

export class QueryRentalRequestsDto {
  @IsOptional()
  @IsEnum(RequestStatus, { message: 'requestStatus must be Pending, Approved, Rejected or Completed' })
  requestStatus?: RequestStatus;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  vehicleId?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  userId?: number;
}
