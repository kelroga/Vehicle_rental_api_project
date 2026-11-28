const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00Z`);
}

export function todayDateOnly(timeZone = 'Asia/Manila'): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(),
  );
}

export function rentalDays(startDate: string, endDate: string): number {
  return Math.round((parseDateOnly(endDate).getTime() - parseDateOnly(startDate).getTime()) / MS_PER_DAY);
}
