# ADR-0007: Angular as client framework

- **Status:** Proposed
- **Date:** 2026-11-22

## Context

Slicory's client is a single-page web app
([ADR-0005](0005-client-server-model.md)) for browsing libraries, models
and their versions, and for downloading files. Much of the code is written
with AI agents, which benefit from a framework with strong conventions and
official tooling.

## Decision

The client is an Angular application, kept on the current major version
and written in modern Angular only:

- standalone components, no NgModules
- signals for state, `resource`/`httpResource` for async data
- `inject()` instead of constructor injection
- native control flow (`@if`, `@for`, `@switch`)
- zoneless change detection

### Alternatives considered

- **React / Next.js:** largest ecosystem, but few conventions; structure
  would have to be invented and enforced by hand.
- **Vue / Nuxt, Svelte:** lighter, but less familiar and less official
  tooling for agents.

## Consequences

- Strong conventions and the Angular CLI (including its MCP server) give
  agents reliable, current guidance.
- TypeScript end to end allows sharing types with the server
  ([ADR-0006](0006-nestjs-as-backend-framework.md)).
- Angular's six-month release cycle requires regular upgrades; we stay
  close to the latest major to keep them small.
- Older Angular patterns found online or in model training data must
  actively be avoided.
