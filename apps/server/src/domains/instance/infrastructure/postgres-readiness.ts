import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { DATABASE, type Database } from '../../../platform/database/database.module.js';
import { Readiness } from '../ports/readiness.js';

@Injectable()
export class PostgresReadiness extends Readiness {
  constructor(@Inject(DATABASE) private readonly database: Database) {
    super();
  }

  async ensureReady(): Promise<void> {
    await this.database.execute(sql`select 1`);
  }
}
