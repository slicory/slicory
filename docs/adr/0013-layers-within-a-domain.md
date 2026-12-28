# ADR-0013: Layers within a domain

- **Status:** Proposed
- **Date:** 2026-12-28

## Context

Client and server are sliced by domain
([ADR-0011](0011-domain-slicing.md)), but nothing says how code is arranged
inside a domain. Without that, every new file is placed by guesswork, and
persistence code ends up next to business logic.

On the server, a domain holds its model (types, value objects and rules),
use cases, what starts them, and the code that talks to PostgreSQL, file
systems and S3. A use case is not always started by a request: scans start
on a schedule, when the server starts or when a watcher reports a change
([ADR-0002](0002-library-folders-as-source-of-truth.md)). Libraries and the
blob store each come in two technologies, file system and S3
([ADR-0003](0003-internal-versioning.md)). Use cases must not depend on
which one is used, and must be testable without a database, a mounted share
or a bucket.

On the client, a domain holds, besides its model, pages and components,
stores that keep what the server has, use cases that carry out one intention
of the user, the state of a screen (search, filters, selection) and the
projections a screen shows. Put into one folder for "shared" code, these
mix, and stores begin to write into one another.

Only part of the model is needed by both apps; that part lives in
`libs/domain` ([ADR-0010](0010-monorepo-with-shared-domain-code.md)).

## Decision

Inside each domain, code is split into a small, fixed set of folders, each
holding one kind of code. On the server, use cases depend on interfaces
(**ports**), and the code that talks to the outside world implements them
(ports and adapters).

### Model

- `models/` holds the types, value objects and business rules that only this
  app needs. It is plain TypeScript without frameworks.
- What must mean the same on both sides lives in `libs/domain` instead: the
  types both apps use and the rules on them, even if only one app uses a
  rule so far. Secrets and server-only state never move there.
- Business rules live in `models/` or `libs/domain`, nowhere else.

### Server

```text
apps/server/src/domains/<domain>/
├── api/                  ← contract for other domains (ADR-0011)
├── features/<feature>/   ← use cases with their entry points
├── models/               ← model only the server needs
├── ports/                ← abstract classes for what features need from outside
├── infrastructure/       ← implementations of ports
├── util/                 ← small helpers without business logic
└── <domain>.module.ts    ← binds ports to their implementations
```

```text
features ──▶ ports ◀── infrastructure
    └──────▶ models ◀──────┘             ports ──▶ models       all ──▶ util, libs/domain
```

- A **feature** is a vertical slice: a use case together with what starts
  it, its entry points. An entry point is a controller, a guard, an event
  listener, a schedule, a watcher's report, or a call from another domain
  through `api/`. The same use case can have several.
- A **port** is an abstract class without behavior. It is both the
  interface and the injection token.
- A port speaks the language of the domain, not of a technology: it knows
  no tables, buckets or mounted paths.
- **Transactions are a port of their own**, shared by all domains in
  `apps/server/src/shared/`. It is general: it runs the work it is given and
  makes sure that everything stored by it is kept together or not at all. It
  knows no use case and no domain. The use case decides what belongs
  together; the ports it calls inside take part without being told.
- File contents pass through ports as streams, never as whole buffers.
- **Infrastructure** implements ports. Where the technology is a setting of
  the data, as with a library on a file system or in S3, the implementation
  chooses it; features don't see the difference.
- The **domain module** is the only place that binds a port to its
  implementation.
- Features never depend on infrastructure and never on each other.

### Client

```text
apps/client/src/app/domains/<domain>/
├── api/                  ← contract for other domains (ADR-0011)
├── features/<feature>/   ← pages, smart components, what only they use
├── ui/                   ← presentational components shared by its features
├── application/          ← use cases, screen state and projections shared by its features
├── data/                 ← stores of what the server has
├── models/               ← model only the client needs
├── infrastructure/       ← access to the server
├── util/
└── <domain>.routes.ts    ← entry point for the router
```

```text
features ──▶ application ──▶ data ──▶ infrastructure        features ──▶ ui, data, infrastructure
application ──▶ infrastructure                              all ──▶ models, util, libs/domain
```

- A **feature** holds its pages and everything only it uses. Code moves to
  `ui/` or `application/` when a second feature needs it, not before.
- **Data** holds stores. A store keeps one resource as the server has it and
  offers it as signals. A store never uses another store; what combines
  stores is a use case in `application/` or in a feature.
- **Application** holds what several features share besides components. It is
  grouped by subject, not by kind of code.
- Features share data, pure functions and presentational components, never
  smart components.
- The client has no ports: it has one backend, and Angular's dependency
  injection already allows replacing services in tests.

### Outside the domains

Code that belongs to no domain lives outside `domains/`: the composition of
the app, and on the server the connections to physical stores (`platform/`).
Endpoints always belong to a domain.

### Alternatives considered

- **Layers first, domains inside:** clear layers, but each domain is
  scattered across several trees. Rejected.
- **No ports, features use Drizzle and the storage directly:** fewer files,
  but use cases can't be tested without a database, and every one of them
  would have to handle file systems and S3. Rejected.
- **Ports only where there are two technologies:** saves a class for the
  database, but use cases would mix two styles, and testing them would still
  need PostgreSQL. Rejected.
- **One port method for everything that is stored together**: no transactions
  in use cases, but ports are then cut to fit single use cases, and nothing
  can be stored together across ports. Rejected.
- **`application/` and `adapters/` on the server:** textbook hexagonal
  naming, but splits a use case and its entry point into separate trees.
  Rejected.
- **Everything shared in the client's `data/`:** one folder less, but the
  folder has no criterion besides "shared". Rejected; greyhoarder started
  this way and had to split it.
- **Stores that use other stores:** no extra class, but hidden chains and
  cycles. Rejected.

## Consequences

- Every file has one obvious place; reviews and agents can check placement
  by folder.
- Use cases are tested against fake ports, without a database or storage.
- Adding S3 next to the file system changes `infrastructure/` only.
- A use case such as a scan is the same whether a schedule, a watcher or a
  user starts it.
- Each port costs an abstract class and a binding, even with one
  implementation.
- Ports stay small and independent of use cases, and one use case can store
  through several of them at once.
- A use case that forgets the transaction can leave half of its work behind;
  reviews and integration tests have to catch this.
- Transactions cover only the database, not files in libraries or in the
  blob store.
- What a tool can check of these rules is checked by one
  ([ADR-0021](0021-architecture-tests-with-sheriff-and-archunitts.md)).
