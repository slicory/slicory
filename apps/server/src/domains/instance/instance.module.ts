import { Module } from '@nestjs/common';
import { HealthController } from './features/health/health.controller.js';
import { PostgresReadiness } from './infrastructure/postgres-readiness.js';
import { Readiness } from './ports/readiness.js';

@Module({
  controllers: [HealthController],
  providers: [{ provide: Readiness, useClass: PostgresReadiness }],
})
export class InstanceModule {}
