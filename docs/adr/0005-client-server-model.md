# ADR-0005: Client-server model

- **Status:** Proposed
- **Date:** 2026-11-22

## Context

Slicory scans libraries on file systems and in S3, hashes and copies large
files and keeps the history of every variant of a model
([ADR-0002](0002-library-folders-as-source-of-truth.md),
[ADR-0003](0003-internal-versioning.md)). This work needs access to the
libraries, the blob store and the database, and it has to run
continuously, also when nobody looks at the library.

Slicory runs on premise, for example on a home server or NAS. Users want
to reach their library from other machines as well: browse it, look at
versions and download files, for example on the computer that runs the
slicer.

## Decision

Slicory consists of a **server** and a **web client**.

- The **server** runs wherever the user installs it, as long as it can
  reach the configured libraries and blob store: mounted paths or S3
  endpoints. It alone reads and writes libraries, the blob store and the
  database, runs scans, watchers and re-indexes, and keeps the index. It
  offers an HTTP API.
- The **client** is a single-page web app that runs in the browser. It
  talks to the server only through the API and never accesses libraries,
  the blob store or the database directly.
- Remote access to files means downloading them through the client from
  the server; there is no syncing of folders between machines.

How the server is installed and run, how users sign in and how the server
is reached from outside the home network are separate decisions.

### Alternatives considered

- **Desktop app with local file access** (e.g. Electron or Tauri): no
  server to run, but every machine indexes and versions on its own, and
  the library cannot be reached from another machine. Rejected.
- **Server-rendered web app without a separate client**: one application
  instead of two, but a less interactive UI for browsing large libraries
  and comparing versions. Rejected.
- **Clients download directly from S3** with signed URLs: takes load off
  the server, but only works for S3, not for file system libraries, and
  exposes the storage endpoint to every client. Can be added later for S3
  if download load requires it.
- **Desktop client against the server**: could open files directly in the
  slicer, but is not needed for download-based remote access. It remains
  possible later on top of the same API.

## Consequences

- One server per installation does the expensive work once; every client
  sees the same index and history.
- The library is usable from any device with a browser, without
  installing anything.
- Every download passes through the server, also for S3 libraries.
- The API is the only way into the data; it has to be designed, secured
  and versioned with client and server released together.
- Opening a file in the slicer from a remote machine takes a download;
  direct integration needs a later decision.
