# Architecture: persistence

Rules for PostgreSQL, the Drizzle schema, queries and migrations on the
server. File contents are covered in
[architecture-storage.md](architecture-storage.md).

## Schema

- PostgreSQL is the only database.
- Libraries, models, variants, versions, file entries and contents are modeled
  relationally, with foreign keys and unique constraints. The database
  enforces their integrity, not application code alone.
- Use `JSONB` only for data whose shape differs by source, such as metadata
  read from 3MF or G-code files.
- Never store images or other files in the database; store their hash.

_(derived from [ADR-0008](adr/0008-postgresql-as-database.md))_

## Ownership

- The data of each domain belongs to that domain alone. No queries or joins
  into another domain's tables; use its `api/`.

_(derived from [ADR-0011](adr/0011-domain-slicing.md))_

## Data access

- Access PostgreSQL only through Drizzle, with the database client injected
  from its NestJS provider.
- The database schema is not the domain model: persistence code maps rows
  to domain types and contains no business rules.
- Creating a version (the version, its file entries, new contents and the
  variant's current version) is one transaction.

_(derived from [ADR-0008](adr/0008-postgresql-as-database.md),
[ADR-0009](adr/0009-drizzle-for-data-access.md),
[ADR-0010](adr/0010-monorepo-with-shared-domain-code.md))_

## Migrations

- Define the schema in TypeScript; generate and run migrations with
  `drizzle-kit`.

_(derived from [ADR-0009](adr/0009-drizzle-for-data-access.md))_
