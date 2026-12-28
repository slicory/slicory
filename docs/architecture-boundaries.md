# Architecture: boundaries

Rules for the repository layout, domains, public APIs and shared code. They
apply to the client, the server and `libs/`.

## Client and server

- Only the server reads and writes libraries, the blob store and the
  database. Scans, watchers and re-indexes run on the server.
- The client reaches data and files only through the server's HTTP API.

_(derived from [ADR-0005](adr/0005-client-server-model.md))_

## Repository layout

- `apps/client` is the Angular app, `apps/server` the NestJS app,
  `libs/domain` the shared domain code (`@slicory/domain`). They are npm
  workspaces of one repository.
- Apps never import from each other.
- Apps may depend on libs; libs never depend on apps.

_(derived from [ADR-0010](adr/0010-monorepo-with-shared-domain-code.md))_

## Domains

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

No domains are defined yet. A new domain and its allowed dependencies are
added to this section when it is created.

_(derived from [ADR-0011](adr/0011-domain-slicing.md))_

## Public API

- In the apps, other domains import only from `<domain>/api/index.ts`;
  everything else in a domain is internal.
- `api/` contains re-exports and narrow types or facades for other domains.
  No controllers or other entry points for external clients.
- Code inside a domain never imports from its own `api/`.

_(derived from [ADR-0011](adr/0011-domain-slicing.md))_

## Shared code

- Cross-cutting code without business logic lives in `shared`.
- Shared code never imports from a domain.

_(derived from [ADR-0011](adr/0011-domain-slicing.md))_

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
