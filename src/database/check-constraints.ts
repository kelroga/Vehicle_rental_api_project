import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';


export const CHECK_CONSTRAINTS = [
  { table: 'vehicles', name: 'CHK_Vehicles_DailyRate', expr: '`DailyRate` > 0' },
  { table: 'rental_requests', name: 'CHK_RentalRequests_TotalCost', expr: '`TotalCost` >= 0' },
  { table: 'rental_requests', name: 'CHK_RentalRequests_Dates', expr: '`EndDate` > `StartDate`' },
];

export async function ensureCheckConstraints(ds: DataSource, logger?: Logger) {
  for (const c of CHECK_CONSTRAINTS) {
    const rows: unknown[] = await ds.query(
      `SELECT 1 FROM information_schema.TABLE_CONSTRAINTS
        WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = ? AND CONSTRAINT_NAME = ? AND CONSTRAINT_TYPE = 'CHECK'`,
      [c.table, c.name],
    );
    if (rows.length === 0) {
      await ds.query(`ALTER TABLE \`${c.table}\` ADD CONSTRAINT \`${c.name}\` CHECK (${c.expr})`);
      logger?.log(`Added CHECK constraint ${c.name}`);
    }
  }
}

@Injectable()
export class CheckConstraintsService implements OnApplicationBootstrap {
  private readonly logger = new Logger('Database');
  constructor(private readonly dataSource: DataSource) {}

  async onApplicationBootstrap() {
    try {
      await ensureCheckConstraints(this.dataSource, this.logger);
    } catch (err) {
      this.logger.warn(`Could not add CHECK constraints (older MySQL version?): ${(err as Error).message}`);
    }
  }
}
