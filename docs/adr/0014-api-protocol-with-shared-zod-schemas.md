# ADR-0014: API protocol with shared Zod schemas

- **Status:** Proposed
- **Date:** 2026-12-28

## Context

Client and server talk over an HTTP API
([ADR-0005](0005-client-server-model.md)). [ADR-0010](0010-monorepo-with-shared-domain-code.md)
left open how request and response shapes are defined. If each side writes
them down on its own, they drift apart without the compiler noticing.
TypeScript types alone don't help at runtime: the server has to check every
request, and must not send fields it did not mean to send.

These shapes are not the domain model: a request holds what a user entered,
and a response may leave out or combine fields.

Not everything Slicory sends is JSON. Downloads are file contents, often
hundreds of megabytes.

## Decision

- Request and response shapes of the JSON API are **Zod schemas** in a new
  library, `libs/protocol` (`@slicory/protocol`), divided into the same
  domains as the apps and published per domain, like `libs/domain`.
- `libs/protocol` may depend on `zod` and `@slicory/domain`, and on nothing
  else. `libs/domain` stays free of dependencies.
- For every shape there is a schema and a type inferred from it.
- The server uses `nestjs-zod`: every request is validated, and every JSON
  response is serialized through its schema, so fields the schema does not
  declare are dropped.
- The client uses the inferred types in its access to the server, built on
  Angular's `HttpClient`. It does not validate responses, since client and
  server are released together.
- **File contents are not part of the protocol.** Downloads are streamed by
  their endpoints and bypass the schemas; the parameters of their requests
  are validated like any other.
- Routes are not part of the protocol.

### Alternatives considered

- **Contract libraries with routes and generated clients** (ts-rest, oRPC):
  routes are type-checked too, but their clients bypass `HttpClient` with
  its interceptors and Angular's resource APIs. Rejected.
- **Nest DTOs with `class-validator`, OpenAPI and a generated client:** the
  standard NestJS way, but needs a code generation step. Rejected.
- **Shared TypeScript interfaces only:** no dependency, but no runtime
  checks. Rejected.
- **Schemas in `libs/domain`:** one library less, but ties the domain code to
  Zod and mixes what is sent with what the domain is. Rejected.

## Consequences

- A changed shape breaks the build on both sides until both follow.
- Invalid requests are refused before a use case runs, in one place.
- Mapping between protocol and domain types is written by hand.
- A wrong path or method is not caught by the compiler.
- Both apps depend on a second shared library that is built before them.
