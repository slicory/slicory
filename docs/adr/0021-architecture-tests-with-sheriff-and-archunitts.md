# ADR-0021: Architecture tests with Sheriff and ArchUnitTS

- **Status:** Proposed
- **Date:** 2026-12-28

## Context

The guides hold many rules about where code lives and what may depend on
what ([ADR-0011](0011-domain-slicing.md),
[ADR-0013](0013-layers-within-a-domain.md)). As conventions, they depend on
every agent and every review noticing a violation. A single wrong import is
easy to miss and quickly copied.

## Decision

Rules that a tool can check are checked by a tool, in the same runs as lint
and tests:

- **Sheriff** checks the dependencies between domains, layers, `shared/` and
  the app level, as part of `npm run lint`.
- **ArchUnitTS** checks what else a tool can check, such as imports of
  packages, names and cycles. These tests live in `tests/architecture` and
  run with `npm test`.
- A rule and its check change together.
- There are no lists of exceptions: a violation is fixed, or the rule is
  clarified in the guide first.

Rules that no tool can check stay with the review skills.

### Alternatives considered

- **Only reviews:** no tools to set up, but violations slip through.
  Rejected.
- **Sheriff alone:** one tool less, but it checks only dependencies between
  folders. Rejected.
- **ESLint rules for boundaries:** well known, but the server is linted with
  oxlint, so the rules would exist twice. Rejected.

## Consequences

- Violations show up while the code is written, not in the review.
- A new domain or layer rule costs a change in the configuration.
- Two more development dependencies.
