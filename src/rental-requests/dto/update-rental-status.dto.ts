import { IsEnum } from 'class-validator';
import { RequestStatus } from '../../common/enums';

export class UpdateRentalStatusDto {
  @IsEnum(RequestStatus, { message: 'requestStatus must be Pending, Approved, Rejected or Completed' })
  requestStatus: RequestStatus;
}
