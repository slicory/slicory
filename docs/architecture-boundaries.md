# Architecture: boundaries

Rules for the repository layout, domains, public APIs and shared code. They
apply to the client, the server and `libs/`. The layers inside a domain and
the app level of each app are in
[architecture-boundaries-server.md](architecture-boundaries-server.md) and
[architecture-boundaries-client.md](architecture-boundaries-client.md).

## Client and server

- Only the server reads and writes libraries, the blob store and the
  database. Scans, watchers and re-indexes run on the server.
- The client reaches data and files only through the server's HTTP API.

_(derived from [ADR-0005](adr/0005-client-server-model.md))_

## Repository layout

- `apps/client` is the Angular app, `apps/server` the NestJS app,
  `libs/domain` the shared domain code (`@slicory/domain`), `libs/protocol`
  the API schemas (`@slicory/protocol`). They are npm
  workspaces of one repository.
- Apps never import from each other.
- Apps may depend on libs; libs never depend on apps.

_(derived from [ADR-0010](adr/0010-monorepo-with-shared-domain-code.md),
[ADR-0014](adr/0014-api-protocol-with-shared-zod-schemas.md))_

## Domains

- `users`: accounts, their roles and stored password hashes.
- `auth`: everything that works with passwords, the initial setup, login,
  sessions and the global guard.
- `instance`: the state of the installation as a whole, such as health.
- `storage`: libraries (adding, mode, reachability), reading and writing
  their files, and the blob store. It knows where files are, not what they
  mean.
- `printables`: the 3D models: scanning and recognizing, categories, models,
  variants, versions and the user's corrections. It is not named `models`,
  since the folder `models/` in every domain holds its types and rules.
- Domains live in `apps/client/src/app/domains/<domain>/`,
  `apps/server/src/domains/<domain>/` and `libs/domain/<domain>/`, with the
  same name everywhere.
- Code is sliced by domain first, never by technical type at the top level
  (`components/`, `services/`, `repositories/`).
- Each domain owns its data. Other domains read and change it only through
  the owning domain's `api/`.
- Dependencies between domains point in one direction only; no cycles.
- A domain never imports from a domain it may not depend on. To react to
  something that happens there, it listens to an event.

New domains are created only when the user asks for them; they and their
allowed dependencies are then added to this guide.

_(derived from [ADR-0011](adr/0011-domain-slicing.md))_

## Domain dependencies

- `auth` depends only on `users`.
- `printables` depends only on `storage`.
- `users`, `instance` and `storage` depend on no other domain.
- No domain imports from `auth` to protect its endpoints; the decorators live
  in `apps/server/src/shared/auth/`.

_(derived from [ADR-0011](adr/0011-domain-slicing.md),
[ADR-0019](adr/0019-authorization.md))_

## Public API

- In the apps, other domains import only from `<domain>/api/index.ts`;
  everything else in a domain is internal.
- `api/` contains re-exports and narrow types or facades for other domains.
  No controllers or other entry points for external clients.
- Code inside a domain never imports from its own `api/`.

_(derived from [ADR-0011](adr/0011-domain-slicing.md))_

## Shared code

- Cross-cutting code without business logic lives in `shared`.
- Shared code never imports from a domain. Its only knowledge of domains are
  the events in `apps/server/src/shared/events/`.

_(derived from [ADR-0011](adr/0011-domain-slicing.md),
[ADR-0015](adr/0015-in-process-events-between-domains.md))_

## Shared domain code

- Types, value objects and business rules that both apps need live in
  `libs/domain`, never duplicated in the apps.
- `libs/domain` is plain TypeScript. It imports nothing from Angular,
  NestJS, Drizzle, RxJS or any other framework.
- Each domain in it exposes its public API in `<domain>/index.ts` (no
  `api/` folder), published as `@slicory/domain/<domain>` through the
  package's `exports`. Domains inside the library import each other only
  through that entry point.
- Apps import it by package name, never by relative path.
- IDs in shared types are plain strings.
- Drizzle table definitions and row types never leave the server.

_(derived from [ADR-0010](adr/0010-monorepo-with-shared-domain-code.md))_

## API protocol

- Request and response shapes of the JSON API are Zod schemas in
  `libs/protocol/<domain>/`, published as `@slicory/protocol/<domain>`.
  Never declare them by hand in an app.
- `libs/protocol` depends only on `zod` and `@slicory/domain`.
- Name each schema `<shape>Schema` and export its inferred type as
  `<Shape>`, e.g. `addLibraryRequestSchema` and `AddLibraryRequest`.
- The server validates every request and serializes every JSON response
  through its schema.
- File contents are streamed and are not part of the protocol.
- Only entry points on the server and `infrastructure/` on the client import
  `@slicory/protocol`.

_(derived from [ADR-0014](adr/0014-api-protocol-with-shared-zod-schemas.md))_
