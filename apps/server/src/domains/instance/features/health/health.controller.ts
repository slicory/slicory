import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { Readiness } from '../../ports/readiness.js';

@Controller('health')
export class HealthController {
  constructor(private readonly readiness: Readiness) {}

  /** Reports whether the server is ready to work. */
  @Get()
  async check(): Promise<{ status: 'ok' }> {
    try {
      await this.readiness.ensureReady();
    } catch (cause) {
      throw new ServiceUnavailableException('The server is not ready', { cause });
    }

    return { status: 'ok' };
  }
}
