import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Matches, Max, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { AvailabilityStatus } from '../../common/enums';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateVehicleDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(50) @Transform(trim)
  vehicleType?: string;

  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(50) @Transform(trim)
  brand?: string;

  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(50) @Transform(trim)
  model?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^[A-Z0-9 -]{2,20}$/, { message: 'plateNumber may only contain letters, numbers, spaces and dashes' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  plateNumber?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'dailyRate must be a number with at most 2 decimal places' })
  @IsPositive({ message: 'dailyRate must be greater than 0' })
  @Max(99_999_999.99)
  dailyRate?: number;

  @IsOptional()
  @IsEnum(AvailabilityStatus, { message: 'availabilityStatus must be Available or Unavailable' })
  availabilityStatus?: AvailabilityStatus;
}
