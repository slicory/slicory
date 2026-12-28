# ADR-0019: Authorization

- **Status:** Proposed
- **Date:** 2026-12-28

## Context

Users have the role `admin` or `member`
([ADR-0016](0016-local-user-accounts.md)), and a request's user is known from
its session ([ADR-0018](0018-sessions-in-postgresql.md)).

In greyhoarder, each user has a collection of their own. In Slicory, a
library is a folder on the server that the household uses together.

## Decision

- **Every endpoint requires a session** unless it is marked `@Public()`
  (login, initial setup, health). Endpoints for administrators are marked
  `@Roles('admin')`.
- A global guard in the domain `auth` checks both. The decorators live in
  `apps/server/src/shared/auth/`, so that every domain can use them without
  depending on `auth`.
- The current user comes only from the session, never from a request's body,
  parameters or headers. Role and account status are read on each request.
- **Every signed-in user sees all libraries.** Libraries, models and versions
  belong to the installation, not to a single user.
- Only administrators add, change and remove libraries.
- Versions and corrections record who made them, where a user did.

What else is reserved for administrators is part of each use case.

### Alternatives considered

- **Guards per controller:** explicit, but a forgotten one leaves an endpoint
  open. Rejected.
- **Libraries owned by users, or rights per library:** allows private
  libraries, but every query, download and shared content would need a check
  for a case nobody has asked for. Rejected for now.
- **A policy library** (e.g. CASL): worthwhile with complex permissions, not
  with two roles. Rejected.

## Consequences

- New endpoints are protected by default.
- Queries need no scoping by user.
- Private libraries would need a new decision; the data model does not
  prevent them, since access would be decided per library.
- Whoever has an account can download everything. Administrators have to know
  this before they add a library or an account.
