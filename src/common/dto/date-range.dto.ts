import { Matches } from 'class-validator';

const DATE_ONLY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export class DateRangeDto {
  @Matches(DATE_ONLY, { message: 'startDate must be a date in YYYY-MM-DD format' })
  startDate: string;

  @Matches(DATE_ONLY, { message: 'endDate must be a date in YYYY-MM-DD format' })
  endDate: string;
}
