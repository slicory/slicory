/** The server's settings, read from the environment once at startup. */
export class AppConfig {
  readonly port: number;
  readonly databaseUrl: string;

  constructor(environment: NodeJS.ProcessEnv) {
    this.port = parsePort(environment['PORT']);
    this.databaseUrl = requireValue('DATABASE_URL', environment['DATABASE_URL']);
  }
}

export class InvalidConfigError extends Error {
  override readonly name = 'InvalidConfigError';
}

const DEFAULT_PORT = 3000;
const HIGHEST_PORT = 65_535;

function parsePort(value: string | undefined): number {
  if (!value) return DEFAULT_PORT;

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > HIGHEST_PORT) {
    throw new InvalidConfigError(`PORT is not a valid port: ${value}`);
  }

  return port;
}

function requireValue(name: string, value: string | undefined): string {
  if (!value) throw new InvalidConfigError(`${name} is not set`);

  return value;
}
