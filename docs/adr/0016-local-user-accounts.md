# ADR-0016: Local user accounts

- **Status:** Proposed
- **Date:** 2026-12-28

## Context

A Slicory installation is shared by a household or a small group. It is
self-hosted and may be reachable from the internet, so anyone can reach the
login. It must be usable right after it is started: not every self-hoster
runs an identity provider, and there is no mail server to rely on.

Adding a library gives Slicory access to folders on the server
([ADR-0002](0002-library-folders-as-source-of-truth.md)), which not everyone
with an account should be able to do.

## Decision

- Slicory manages accounts itself: username and password.
- Passwords are hashed with Argon2id. Plain passwords are never stored or
  logged.
- There is **no open registration**. On first start, the installation asks
  for an initial administrator. Afterwards, only administrators create
  accounts.
- Two roles: `admin` (manages accounts, libraries and settings) and `member`.
- Users can change their own password. There is no reset by email; an
  administrator sets a new password instead.
- Administrators can disable and delete accounts.

### Alternatives considered

- **External identity provider only (OIDC):** no passwords in Slicory, but
  every self-hoster would have to run one first. Can be added later as a
  second way to sign in.
- **Authentication at the reverse proxy:** no account code, but ties Slicory
  to a proxy setup. Rejected.
- **No accounts, trust the home network:** simplest, but anyone on the
  network could restore versions or add folders of the server. Rejected.
- **Open registration:** anyone who reaches the login could get in. Rejected.

## Consequences

- An installation is usable right away.
- Slicory stores password hashes and is responsible for them.
- A forgotten password of the only administrator needs a recovery path on
  the server itself; it is decided with the deployment.
- A login with only a password is a weak point on the internet. A second
  factor is a likely later decision.
