# Architecture: security

Rules for hosting, accounts, sessions and authorization.

## Hosting

- Accept plain HTTP only from configured private networks, and trust
  forwarded headers only from configured proxy addresses.
- Never configure or hard-code hostnames.
- The server delivers the built client under the same origin; no CORS.
- Never answer a path under `/api` with the web app. Answer every other path
  without a matching file with `index.html`.
- Cache files with a content hash in their name for a long time, and
  `index.html` never.

_(derived from [ADR-0017](adr/0017-hosting-and-hostnames.md))_

## Accounts

- Never store, log or return plain passwords. Hash them with Argon2id.
- Accounts are created only through the initial setup, which is available
  only while no account exists, and by administrators.
- Only `auth` hashes and verifies passwords. `users` stores the hash and
  gives it only to `auth`.

_(derived from [ADR-0016](adr/0016-local-user-accounts.md))_

## Sessions

- Use `express-session` with `connect-pg-simple`; don't build a session
  mechanism of our own.
- Never set `Domain` on the cookie; set `Secure` by the scheme of the
  request.
- Regenerate the session on login, and store only the user ID in it.
- Never log session IDs.
- Refuse state-changing requests from another origin, and never change state
  in a `GET` request.
- Limit failed logins, and give the same error for an unknown user and a
  wrong password.

_(derived from [ADR-0018](adr/0018-sessions-in-postgresql.md))_

## Authorization

- Every endpoint requires a session unless marked `@Public()`. Mark endpoints
  for administrators with `@Roles('admin')`.
- Get the current user only through `@CurrentUser()`.
- Read role and account status on each request, never from the session.
- The decorators live in `apps/server/src/shared/auth/` and contain no logic;
  the guard that evaluates them lives in `auth`.
- Libraries and models belong to the installation; don't scope them by user.

_(derived from [ADR-0019](adr/0019-authorization.md))_
