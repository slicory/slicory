# ADR-0008: PostgreSQL as database

- **Status:** Proposed
- **Date:** 2026-11-22

## Context

Slicory keeps its index and the metadata of the version history in a
database; file contents live in the blob store
([ADR-0003](0003-internal-versioning.md)). The core of the data is a chain
of references: a library has models, a model has variants, a variant has
versions, a version has file entries, and each file entry points to a
content by its hash. Contents are shared by many versions, across models
and libraries.

Slicory's promise is that no version gets lost. A file entry must never
point to a content that is not stored, and a content must not be removed
while a version still needs it. Creating a version writes the version, its
file entries, new contents and the variant's current version at once.

Next to this core come data with a less fixed shape: tags, metadata read
from 3MF and G-code files (which differ by slicer), filament usage and
print time per slice, descriptions and images. Users filter, sort and
search by them.

## Decision

Slicory uses PostgreSQL as its only database.

- The core (libraries, models, variants, versions, file entries,
  contents) is modeled relationally, with foreign keys and unique constraints.
- Data whose shape differs by source, such as metadata read from files, is
  stored as `JSONB` next to the relational columns.
- Images and other files are never stored in the database; they live in
  the blob store and the database holds their hash.

### Alternatives considered

- **MongoDB:** flexible documents fit a version with its embedded file
  list, and the knowledge from greyhoarder could be reused. But it has no
  foreign keys, so the integrity of shared contents depends on
  application code, finding unused contents needs `$lookup` or
  hand-maintained reference counts, and multi-document transactions need
  a replica set. Rejected.
- **SQLite:** relational like PostgreSQL and no separate service to run;
  backup is copying a file. But it allows only one writer at a time, while
  scans of large libraries write a lot, and it limits running the server
  as more than one process later. Rejected.

## Consequences

- The database enforces the integrity of the version history; bugs in
  application code cannot silently leave dangling references.
- Creating a version is one transaction without extra infrastructure.
- Questions across versions (what changed between two versions, which
  models share a file, how much space a library uses) are queries, not
  application code.
- `JSONB` gives flexibility where the shape of data varies, without giving
  up the relational core.
- Schema changes need migrations; how they run is decided with the data
  access library.
- PostgreSQL is a separate service that self-hosters run and back up next
  to the server.
