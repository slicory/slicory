# ADR-0010: Monorepo with shared domain code

- **Status:** Proposed
- **Date:** 2026-11-22

## Context

The client is written in Angular
([ADR-0007](0007-angular-as-client-framework.md)) and the server in NestJS
([ADR-0006](0006-nestjs-as-backend-framework.md)). Both use TypeScript.

Both sides work with the same concepts: a library, a model, its variants,
the files in a version and the metadata read from them. Several rules are
needed on both sides as well, for example which file types count as 3D
files, how two versions of a variant differ, or how filament usage is summed
up. If each side defines these types and rules on its own, they drift
apart: a field is renamed on one side only, or a bug is fixed in one place
but not the other.

The server persists data with Drizzle in PostgreSQL
([ADR-0008](0008-postgresql-as-database.md),
[ADR-0009](0009-drizzle-for-data-access.md)). Table definitions, rows and
database IDs are persistence details that the client must not depend on.

Client and server are developed together, usually by the same person and
often in the same change.

## Decision

Client, server and shared code live in one repository, managed with npm
workspaces:

```text
slicory/
├── apps/
│   ├── client/          ← Angular app
│   └── server/          ← NestJS app
└── libs/
    └── domain/          ← @slicory/domain
        └── <domain>/    ← same domains as the apps
```

`libs/domain` holds the **shared domain code**: the types, value objects
and business rules that both apps need.

- It is plain TypeScript with no dependency on Angular, NestJS, Drizzle,
  RxJS or any other framework.
- It is divided into the same domains as the apps. Each domain has one
  entry point, `<domain>/index.ts`, published as `@slicory/domain/<domain>`
  through the package's `exports`. One domain imports another only through
  that entry point.
- Apps import it by package name, per domain:
  `@slicory/domain/<domain>`, never by relative path.
- IDs are plain strings in shared types. Mapping between rows and shared
  types happens in the server's persistence code.
- Drizzle table definitions live in the server; they are not part of
  `libs/domain`.
- How API contracts between client and server (request and response
  shapes) are defined, and how the apps are sliced into domains, are
  decided separately.

### Alternatives considered

- **Separate repositories for client and server:** clearer ownership, but
  shared code would need a published package and versioning for every
  change; too much overhead for one developer. Rejected.
- **Nx workspace:** build caching and affected-only builds, but more
  tooling than the project needs now. An npm-workspaces layout can be
  migrated to Nx later without moving code. Rejected for now.
- **Sharing Drizzle table definitions or row types with the client:** no
  duplicate types at all, but ties the client to the database schema and
  leaks persistence details into the UI. Rejected.
- **No shared code:** simplest setup, but duplicated types and rules drift
  apart. Rejected.

## Consequences

- A domain type or rule is written and tested once and used by both sides.
- A change that spans client, server and shared code is one commit and one
  review, and the compiler shows every place that has to follow.
- The server maps between rows and shared types. This is extra code, but
  it keeps the database schema out of the client.
- Keeping `libs/domain` free of frameworks takes discipline; it should be
  checked by lint rules rather than left to convention.
- One repository means one pipeline that builds and tests everything;
  build times grow with the project.
