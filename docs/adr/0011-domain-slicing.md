# ADR-0011: Slice client and server by domain

- **Status:** Proposed
- **Date:** 2026-12-28

## Context

Slicory covers areas that change for different reasons and at different
speeds: reading and watching libraries on file systems and in S3, keeping
the version history, accounts and sign-in, and later tags, collections and
print data. Most changes touch one of these areas, often on both the
client and the server.

Slicing by technical type (`components/`, `services/`, `repositories/`)
would scatter each area across the codebase and let any file depend on any
other. Over time that produces hidden coupling that neither humans nor
agents can see from a single file.

Client and server live in one repository with shared domain code in
`libs/domain` ([ADR-0010](0010-monorepo-with-shared-domain-code.md)).

## Decision

Both `apps` and `libs` are divided into the same **domains**. Each
domain owns one area of the business, its code on both sides and its
persisted data.

### Location

```text
apps/client/src/app/domains/<domain>/
apps/server/src/domains/<domain>/
libs/domain/<domain>/
```

A domain has the same name everywhere.

### Public API

Each domain in the apps exposes a public API in `<domain>/api/index.ts`.
Other domains may import only from there; everything else inside a domain
is internal.

`api/` is the contract between domains and nothing else:

- It contains re-exports and, where needed, narrow types or facades made
  for other domains (e.g. a summary type instead of an internal record).
- It contains no controllers or other entry points for external clients.
  Those belong to the code that implements the use case.
- Code inside a domain never imports from its own `api/`.

### Dependencies and data

- Dependencies between domains point in one direction only; there are no
  cycles.
- Each domain owns its data. Other domains read and change that data
  only through the owning domain's `api/`, never by querying its data
  directly.
- When a domain needs to react to something that happens in a domain it
  may not depend on, it listens to an event instead. How events work is
  decided separately.

### Shared code

Code that is cross-cutting and free of business logic lives in
`shared`. Shared code never imports from a domain.

### Alternatives considered

- **Technical slicing** (`components/`, `services/` …): simple at first,
  but provides no boundaries. Rejected.
- **One Nx library per domain:** stronger isolation and build caching, but
  more tooling than needed now. The folder-per-domain structure maps
  one-to-one onto libraries, so this remains an option. Rejected for now.
- **A single `index.ts` at the domain root instead of an `api/` folder:**
  one folder less, but leaves no place for facades and invites
  `export *`. Rejected.
- **Domains may read each other's tables directly:** fewer calls and
  simple joins across domains, but the table layout of one domain becomes
  a contract for all others and can no longer change on its own. Rejected.

## Consequences

- Each domain can be understood, changed and tested on its own, on both
  sides of the wire.
- The same names apply in client, server and `libs/domain`, so moving
  between them needs no translation.
- Dependencies between domains are explicit and visible in `api/index.ts`;
  they should be checked by lint rules rather than left to convention.
- Reading another domain's data through its API instead of a join costs
  an extra call; at the expected data volume this is irrelevant.
- Deciding which domain owns a concept takes effort. Border cases are
  resolved by publishing a narrow type or function through the owning
  domain's `api/`, not by sharing internals.
