import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { DATABASE, type Database } from '../database/database.module.js';

@Controller('health')
export class HealthController {
  constructor(@Inject(DATABASE) private readonly database: Database) {}

  /** Reports whether the server is ready, which includes reaching the database. */
  @Get()
  async check(): Promise<{ status: 'ok' }> {
    try {
      await this.database.execute(sql`select 1`);
    } catch (cause) {
      throw new ServiceUnavailableException('The database cannot be reached', { cause });
    }

    return { status: 'ok' };
  }
}
