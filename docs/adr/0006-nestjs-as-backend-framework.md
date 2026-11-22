# ADR-0006: NestJS as backend framework

- **Status:** Proposed
- **Date:** 2026-11-22

## Context

The server scans libraries on file systems and in S3, keeps the version
history and offers an HTTP API to the web client
([ADR-0005](0005-client-server-model.md)). Its work is mostly I/O: file
system events, S3 requests, reading and hashing files, streaming
downloads.

The client is written in TypeScript
([ADR-0007](0007-angular-as-client-framework.md)). Using the same language
on the server lets both sides share domain types and logic and keeps the
project in one toolchain. Much of the code is written with AI agents,
which benefit from a framework with clear structure.

## Decision

The server is a NestJS application in TypeScript, kept on the current
major version.

### Alternatives considered

- **Plain Express or Fastify:** less overhead, but no structure; modules,
  dependency injection and validation would have to be built by hand.
- **ASP.NET Core or Go:** fast and strong at file handling, but a second
  language and no shared types with the client.
- **Python (FastAPI):** good libraries for 3D file formats, but the same
  drawback.

## Consequences

- Nest's modules and dependency injection mirror Angular, which lowers the
  cost of switching between client and server, for humans and agents.
- Domain types and rules can be shared between client and server.
- Node.js handles file system events, streams and large downloads well.
  CPU-heavy work such as hashing large files must not block the event
  loop; how it is offloaded is decided when it is built.
- Nest adds decorators and some boilerplate compared to a minimal server.
