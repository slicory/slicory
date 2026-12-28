# Architecture: boundaries on the client

Rules for the layers inside a client domain and the app level of the client.
The rules for both apps and `libs/` are in
[architecture-boundaries.md](architecture-boundaries.md).

## Layers inside a client domain

- A client domain contains only `api/`, `features/<feature>/`, `ui/`,
  `application/`, `data/`, `models/`, `infrastructure/`, `util/` and
  `<domain>.routes.ts`.
- `features/` holds pages, smart components and everything only that feature
  uses. Features never import each other.
- `ui/` holds presentational components, `application/` use cases, screen
  state and projections that at least two features share. Code moves there
  when a second feature needs it, never in advance.
- `application/` is grouped by subject, never by kind (`use-cases/`,
  `state/`).
- `data/` holds stores. A store keeps one resource as the server has it and
  offers it as signals; it holds no search, filters or selection and never
  uses another store.
- `infrastructure/` holds only access to the server and maps between
  protocol and domain types; features never see protocol types.
- `models/` holds readonly types and pure functions. It imports nothing from
  frameworks and nothing from its own domain, only `@slicory/domain`.
- Allowed: `features → ui, application, data, infrastructure`,
  `application → data, infrastructure`, `data → infrastructure`. Every folder
  may use `models/`, and every folder except `models/` may use `util/`.
- No smart components shared between features, and no ports.

_(derived from [ADR-0013](adr/0013-layers-within-a-domain.md))_

## App level on the client

- Code outside `domains/` is `shared/` or the composition of the app
  (`app.ts`, `app.config.ts`, `app.routes.ts`, the frame around all pages).
  It holds no business logic and no access to the server.
- It uses domains only through their `api/` and their `<domain>.routes.ts`.

_(derived from [ADR-0013](adr/0013-layers-within-a-domain.md))_
