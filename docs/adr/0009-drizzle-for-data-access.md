# ADR-0009: Drizzle for data access

- **Status:** Proposed
- **Date:** 2026-11-22

## Context

The server is a NestJS application
([ADR-0006](0006-nestjs-as-backend-framework.md)) and stores its data in
PostgreSQL ([ADR-0008](0008-postgresql-as-database.md)). It needs a
library to define the schema, run migrations and query the database from
TypeScript.

The access patterns are specific:

- Scans reconcile thousands of paths with the index at once, which calls
  for bulk inserts and upserts.
- Finding contents no version refers to any more is an anti-join.
- Metadata in `JSONB` columns is read and filtered with a known shape.
- Creating a version is one transaction over several tables.

Business rules are kept out of persistence code, so the database schema
is not the domain model; code that talks to the database translates
between rows and domain types.

## Decision

The server accesses PostgreSQL with Drizzle ORM. The schema is defined in
TypeScript, migrations are generated and run with `drizzle-kit`, and the
database client is provided to the server through a NestJS provider of
its own.

### Alternatives considered

- **TypeORM:** has an official NestJS package (`@nestjs/typeorm`), but its
  types are the weakest of the options and it has had long periods of
  little maintenance. Rejected.
- **MikroORM:** well maintained, with an official NestJS package, unit of
  work and identity map. It is strongest when its entities are the domain
  model; here, they would duplicate the domain types. Rejected.
- **Prisma:** very convenient for simple reads and writes, but needs a
  separate schema language and a code generation step, and bulk upserts,
  anti-joins and `JSONB` filters often end in raw SQL. Rejected.
- **A query builder only** (e.g. Kysely): close to SQL and well typed, but
  migrations and the schema definition would have to come from elsewhere.
  Rejected.

## Consequences

- Queries are written close to SQL and fully typed, without a code
  generation step; bulk upserts, anti-joins and `JSONB` access do not need
  raw SQL.
- There is no hidden behavior such as lazy loading or change tracking;
  every query is visible in code.
- There is no official NestJS package; the provider and its lifecycle
  (connecting, closing on shutdown) are a small piece of our own code.
- Code that talks to the database maps rows to domain types by hand.
