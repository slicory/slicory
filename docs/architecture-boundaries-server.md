# Architecture: boundaries on the server

Rules for the layers inside a server domain, the app level of the server,
its Nest modules and the events between its domains. The rules for both apps
and `libs/` are in [architecture-boundaries.md](architecture-boundaries.md).

## Layers inside a server domain

- A server domain contains only `api/`, `features/<feature>/`, `models/`,
  `ports/`, `infrastructure/`, `util/` and `<domain>.module.ts`.
- A feature is one use case, or a few on the same resource that change
  together. It holds its service and its entry points (controller, guard,
  event listener, schedule, watcher). Entry points map between protocol and
  domain types and hold no logic.
- Features never import `infrastructure/` and never each other. What several
  features need moves to `models/`, `ports/` or `util/`.
- `models/` imports nothing from frameworks and nothing from its own domain,
  only `@slicory/domain`.
- `ports/` holds only abstract classes without behavior; each is the
  interface and the injection token. Ports depend only on `models/` and
  `@slicory/domain`.
- Ports name no technology: no tables, buckets or mounted paths. Don't cut
  them to fit a single use case.
- What must be stored together runs in the general transaction port in
  `apps/server/src/shared/`, opened by the use case. The port knows no use
  case and no domain; its implementation lives in `platform/`.
- File contents pass through ports as streams, never as whole buffers.
- `infrastructure/` holds only implementations of ports and what they need,
  such as table definitions and mappers.
- Only `<domain>.module.ts` binds ports to implementations.
- `util/` holds small helpers without business logic. Every folder except
  `models/` and `ports/` may use it.
- Business rules belong in `models/` or `libs/domain`, never in features or
  `infrastructure/`.

_(derived from [ADR-0013](adr/0013-layers-within-a-domain.md))_

## App level on the server

- Code outside `domains/` is `shared/`, `platform/` (connections to physical
  stores such as PostgreSQL) or the composition of the app (`main.ts`,
  `app.module.ts`, `config/`).
- It holds no business logic and no endpoints; every endpoint is an entry
  point in a domain.
- Inside a domain, only `infrastructure/` and `<domain>.module.ts` use
  `platform/`.

_(derived from [ADR-0013](adr/0013-layers-within-a-domain.md))_

## Events between domains

- Call directly within a domain, and through `api/` across domains. Use
  events only against the direction of dependency or for side effects.
- Publish only through the service in `apps/server/src/shared/events/`:
  - `await events.dispatch(event)` when the listeners are part of the use
    case; an error in a listener aborts it;
  - `events.notify(event)` for side effects whose loss is acceptable.
- Name synchronous events in the present participle (`LibraryRemoving`) and
  asynchronous events in the past tense (`VersionCreated`).
- Events another domain hears live in `shared/events/`, are classes and
  carry only IDs and plain values.
- Listeners are entry points in `features/` and are safe to run again.
- Work that must not get lost never depends on `notify`.

_(derived from [ADR-0015](adr/0015-in-process-events-between-domains.md))_
