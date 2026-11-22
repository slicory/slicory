# ADR-0002: Library folders as the source of truth

- **Status:** Proposed
- **Date:** 2026-11-22

## Context

Slicory manages 3D printing files. People who print already keep their
files in folders, sorted by hand, and open them from there in their
slicer, CAD tool or file manager. A tool that takes the files away from
them and keeps them in a store only it can read breaks these workflows and
locks the collection into Slicory.

Media servers such as Jellyfin solve the same problem for films and music:
the user's folders stay as they are, and the server indexes them.

Slicory runs on premise. Remote access to the files is through the web app
(browsing and downloading), not through syncing folders between machines.

## Decision

The user's folders are the library. Slicory indexes them and does not move,
rename or reorganize the user's files.

- A **library** is a root folder the user registers in Slicory. There can
  be several libraries, on different disks.
- Slicory detects changes in a library with a file system watcher while it
  runs, and with a scan on startup for changes made while it was not
  running.
- Changes Slicory cannot track reliably (moved or renamed category
  folders, large reorganizations) are resolved by a **re-index** of a
  library that the user starts, as in Jellyfin.
- Slicory writes into library folders only for two purposes: a marker file
  per model folder ([ADR-0004](0004-models-are-folders.md)) and restoring an
  older version ([ADR-0003](0003-internal-versioning.md)).

### Alternatives considered

- **Slicory-managed store as the source of truth**, with files stored by
  hash and names only in the database: makes versioning and deduplication
  simple, but users can no longer work with their files in the file manager
  or open them directly from the slicer. Rejected.
- **Managed store plus folders as generated views** (hybrid): keeps both
  worlds, but there are two places a file lives and the user has to learn
  which one to edit. Rejected as too complex.

## Consequences

- Existing collections work right away; nobody has to migrate files into
  Slicory, and leaving Slicory leaves the folders intact.
- Users and other programs can change files at any time. Slicory must
  treat the folders as untrusted, changing input and reconcile its index
  with them.
- Versioning cannot rely on files staying unchanged; it needs its own copy
  of earlier contents ([ADR-0003](0003-internal-versioning.md)).
- Some reorganizations are only picked up by a re-index; until then, the
  index can be out of date.
