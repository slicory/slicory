import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module.js';
import { InstanceModule } from './domains/instance/api/index.js';
import { DatabaseModule } from './platform/database/database.module.js';

@Module({
  imports: [ConfigModule, DatabaseModule, InstanceModule],
})
export class AppModule {}
