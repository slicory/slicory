# ADR-0018: Sessions in PostgreSQL

- **Status:** Proposed
- **Date:** 2026-12-28

## Context

Users sign in with local accounts ([ADR-0016](0016-local-user-accounts.md)),
under several hostnames, over HTTPS and, at home, over plain HTTP
([ADR-0017](0017-hosting-and-hostnames.md)). Access must end at once on
logout, on a password change and when an account is disabled.

NestJS documents sessions through `express-session`, which needs a store for
production. PostgreSQL is Slicory's only database
([ADR-0008](0008-postgresql-as-database.md)).

## Decision

- Sessions are handled with `express-session` and stored in PostgreSQL
  through `connect-pg-simple`. The table belongs to the domain `auth` and is
  created by a migration.
- The cookie has no `Domain`, is `HttpOnly`, `SameSite=Lax` and `Path=/`.
  `Secure` is set when the request arrived over HTTPS.
- The session ID is regenerated on login. The session stores only the user
  ID, by which all sessions of a user can be found and ended.
- Sessions expire after inactivity and after a maximum lifetime.
- A password change ends the user's other sessions; disabling or deleting an
  account ends all of them.
- Sessions apply only to `/api`.
- State-changing requests from another origin are refused.
- Failed logins are limited per address and per account, counted in the
  server process. Errors don't tell whether a username exists.

### Alternatives considered

- **Redis** (`connect-redis`), as in greyhoarder: native expiry and session
  data apart from the domain data, but one more service to run and back up
  for a handful of sessions. Rejected.
- **Signed tokens (JWT):** no lookup per request, but access can't be ended
  at once without keeping state on the server anyway. Rejected.
- **Sessions in memory:** no store, but every restart signs everyone out.
  Rejected.

## Consequences

- Self-hosters run one database and nothing else next to the server.
- Sessions end immediately and survive a restart.
- Each API request reads the session from PostgreSQL; for a household this
  load does not matter.
- Expired sessions have to be removed regularly; the store does this itself.
- Counters of failed logins are lost on a restart.
