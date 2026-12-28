# ADR-0017: Hosting and hostnames

- **Status:** Proposed
- **Date:** 2026-12-28

## Context

Slicory runs in a typical home lab. The same installation is often used
under several names: an internal one on the home network, a public one
through a reverse proxy, or directly by IP address and port. Public access
must be encrypted; internal names often have no certificate.

Client and server are separate applications
([ADR-0005](0005-client-server-model.md)); nothing says yet who delivers the
built client.

## Decision

- **The server delivers the built client.** One process and one image serve
  the web app and the API under the same origin, so no CORS is needed. In
  development, Angular's dev server delivers the client and forwards `/api`.
- Paths under `/api` are never answered with the web app. Every other path
  without a matching file gets `index.html`, so client routes survive a
  reload.
- Files with a content hash in their name are cached for a long time;
  `index.html` is never cached.
- Public hostnames are served over HTTPS only. TLS ends at the reverse
  proxy.
- **Plain HTTP is allowed only from private networks**; the list of trusted
  networks is configurable. Other plain HTTP requests are refused.
- Forwarded headers are trusted only from configured proxy addresses.
- Hostnames are not configured. Any name that reaches the server works.

### Alternatives considered

- **The reverse proxy or a separate container serves the client:** a common
  split, but without a proxy there would be no web app, or two images to
  keep in step. Rejected.
- **HTTPS everywhere, also at home:** most secure, but needs certificates
  and trusted authorities on every device. Rejected.
- **Trusting forwarded headers from everyone:** no configuration, but any
  client could fake its address and scheme. Rejected.
- **A fixed list of hostnames:** every new name would need a configuration
  change. Rejected.

## Consequences

- Client and API of an installation always come from the same release.
- Slicory works at home without certificates. There, passwords and session
  cookies travel unencrypted; whoever does not trust their network serves
  internal names over HTTPS as well.
- The proxy configuration is relevant for security, since the restriction to
  private networks depends on the correct client address.
- Large downloads pass through the reverse proxy, whose limits and timeouts
  may have to be raised.
