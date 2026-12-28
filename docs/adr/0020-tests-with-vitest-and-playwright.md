# ADR-0020: Tests with Vitest and Playwright

- **Status:** Proposed
- **Date:** 2026-12-28

## Context

Much of the code is written by AI agents. Tests they write after a change
test their own reading of it, and tests that follow the structure of the
code break with every refactoring. What Slicory should do is described in
the use cases (`docs/use-cases/`), with acceptance criteria that have IDs.

Slicory's promise is that no version gets lost
([ADR-0008](0008-postgresql-as-database.md)). Much of that depends on code
that talks to PostgreSQL and to file systems, which tests against fakes
cannot check.

## Decision

### Unit tests

- **Vitest** in every workspace; the client runs it through the Angular CLI.
- Business rules, use cases on the server (against fake ports) and the
  behavior of components are tested.
- Every component has a test file.

### Integration tests

- **Implementations of ports are tested against the real thing:** a
  PostgreSQL database and temporary folders. They run with Vitest as well.
- They check what the port promises, so that several implementations of one
  port pass the same tests.

### End-to-end tests

- **Playwright**, in a workspace of its own (`tests/e2e`), in Chromium,
  Firefox and WebKit.
- **Each worker runs its own instance:** a server process from the built
  client and server, with its own database, library folder and blob store.
- Tests create accounts and libraries through the API, and change files in
  the library folder directly, as a user would in the file manager. The app
  has no test mode and no reset endpoint.
- Elements are found by `data-testid` only.
- Every route has at least one test that reaches it and checks that its page
  is rendered. It does not replace the tests of the use cases.

### All tests

- Tests are derived from the scenarios of the use cases and name the ID of
  the scenario they check.
- Each test case is approved by the user before it is written, changed or
  deleted.

### Alternatives considered

- **Jest:** mature, but no longer Angular's default. Rejected.
- **Cypress:** popular, but limited WebKit support. Rejected.
- **Only unit and end-to-end tests:** fewer kinds of tests, but errors in
  queries, transactions and file handling would show up late and be hard to
  locate. Rejected.
- **An in-memory database for integration tests:** faster, but differs from
  PostgreSQL where it matters. Rejected.
- **One shared instance for all end-to-end tests:** faster to start, but the
  initial setup works only once, and tests would change each other's
  libraries. Rejected.

## Consequences

- One test API for all but the browser tests.
- Behavior is checked against the use cases, not against the code.
- Integration tests need a running PostgreSQL, which the dev container
  provides.
- End-to-end tests run against a build, so a change needs a new build first.
- Tests against S3 need an S3-compatible server; this is decided with S3
  support.
