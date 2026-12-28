import { Global, Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { AppConfig } from '../../config/app-config.js';

/** Injection token of the Drizzle client. */
export const DATABASE = Symbol('DATABASE');

export type Database = NodePgDatabase;

const CONNECTION_TIMEOUT_MS = 5_000;

@Global()
@Module({
  providers: [
    {
      provide: Pool,
      inject: [AppConfig],
      useFactory: (config: AppConfig) => createPool(config.databaseUrl),
    },
    {
      provide: DATABASE,
      inject: [Pool],
      useFactory: (pool: Pool): Database => drizzle({ client: pool }),
    },
  ],
  exports: [DATABASE],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(Pool) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}

function createPool(connectionString: string): Pool {
  const logger = new Logger('Database');
  const pool = new Pool({ connectionString, connectionTimeoutMillis: CONNECTION_TIMEOUT_MS });
  // The pool replaces a lost idle connection itself; without a listener, the error would end the process.
  pool.on('error', (error) => logger.warn(`Lost an idle connection: ${error.message}`));

  return pool;
}
