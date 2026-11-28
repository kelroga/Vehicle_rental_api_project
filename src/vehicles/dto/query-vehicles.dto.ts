import { IsEnum, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { AvailabilityStatus } from '../../common/enums';

export class QueryVehiclesDto {
  @IsOptional() @IsString() @MaxLength(50)
  vehicleType?: string;

  @IsOptional() @IsString() @MaxLength(50)
  brand?: string;

  @IsOptional()
  @IsEnum(AvailabilityStatus, { message: 'availabilityStatus must be Available or Unavailable' })
  availabilityStatus?: AvailabilityStatus;

  @IsOptional() @Type(() => Number) @IsNumber() @Min(0)
  minRate?: number;

  @IsOptional() @Type(() => Number) @IsNumber() @Min(0)
  maxRate?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page: number = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
  limit: number = 10;
}
