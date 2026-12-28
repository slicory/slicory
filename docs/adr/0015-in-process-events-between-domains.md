# ADR-0015: In-process events between domains

- **Status:** Proposed
- **Date:** 2026-12-28

## Context

Dependencies between domains point in one direction only, and a domain that
must react to something in a domain it may not depend on listens to an event
([ADR-0011](0011-domain-slicing.md)). How events work was left open.

Two kinds of cases are foreseeable. Some reactions are part of the use case:
when something is removed, the data other domains keep for it has to go too,
or the removal is not done. Others are side effects that must not hold up or
break the use case, such as refreshing what an open browser shows.

Slicory is one server process per installation. Its libraries can change at
any time, and scans find every change again
([ADR-0002](0002-library-folders-as-source-of-truth.md)).

## Decision

- Within a domain, code calls code directly. A domain asks another domain it
  may depend on through that domain's `api/`, directly.
- Events are used only to **react across a domain boundary** against the
  direction of dependency, and for **side effects** outside the use case.
- There are two kinds, and the publisher chooses:

| | Synchronous | Asynchronous |
|---|---|---|
| Used when | the use case is not done without the listeners | the use case is done without them |
| Publisher | waits until every listener has finished | continues immediately |
| Listener error | aborts the use case | is logged; the use case succeeds |
| Name | present participle: `LibraryRemoving` | past tense: `VersionCreated` |

- Both go through one small service in `apps/server/src/shared/events/`,
  `dispatch` for synchronous and `notify` for asynchronous events. It wraps
  `@nestjs/event-emitter` and is the only place that uses it.
- Events run in the server process and are **not durable**. Work that must
  not get lost, such as scanning or storing contents, never depends on an
  asynchronous event.
- Events that another domain hears are classes in
  `apps/server/src/shared/events/`; events within one domain stay there.
  They carry IDs and plain values, not domain objects.

### Alternatives considered

- **A message broker or a queue in PostgreSQL for all events:** durable, but
  more to run or build than reactions inside one process need. Durable work
  is decided separately. Rejected.
- **Only asynchronous events:** simpler, but removing something could leave
  data of other domains behind. Rejected.
- **Nest's CQRS module:** has events, but brings command and query buses that
  hide which code runs. Rejected.
- **Events in the publisher's `api/`:** next to their domain, but every
  listener would import from a domain it may not depend on. Rejected.

## Consequences

- Domains stay free of cycles, and the kind of an event is visible where it
  is published.
- A synchronous event published inside a transaction
  ([ADR-0013](0013-layers-within-a-domain.md)) includes what its listeners
  store in the database. Other effects, such as changed files, are not undone
  if a later step fails, so listeners must be safe to run again.
- Side effects can be lost when the server stops.
- `shared/events/` names things of the domains although it holds no business
  logic; this is the one exception for shared code.
