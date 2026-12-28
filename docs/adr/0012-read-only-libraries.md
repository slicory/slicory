# ADR-0012: Read-only libraries

- **Status:** Proposed
- **Date:** 2026-12-28

## Context

Slicory writes marker files into libraries to give models and variants a
lasting identity ([ADR-0004](0004-models-are-folders.md)), and it writes
files when a version is restored
([ADR-0003](0003-internal-versioning.md)).

Not every library can or should be written to: a share mounted read-only,
an S3 bucket with read access only, or a collection the user does not want
any program to change. Without support for these, users would have to grant
write access they don't want to give, or could not use Slicory for them.

## Decision

A library is either **writable** or **read-only**. Slicory never writes
into a read-only library.

- The mode is a setting of the library, chosen by the user. When a library
  is registered as writable, Slicory checks that it can write there and
  otherwise offers to register it as read-only.
- If writing to a writable library fails later, Slicory reports the error.
  It never changes the mode on its own.
- In a read-only library, the IDs of models and variants and the user's
  corrections live **only in the database**. No marker files are written;
  markers that already exist are read.
- Without a marker, a variant is identified by its path. If its folder is
  gone and exactly one new folder has the same file contents, that folder is
  the same variant, renamed or moved. In all other cases, a new folder is a
  new model.
- A re-index of a read-only library keeps the IDs and corrections in the
  database.
- Versions are created as in any other library. Restoring one into the
  library is not possible; users download its files instead.
- The mode can be changed later. When a library becomes writable, Slicory
  writes the markers from the database.

### Alternatives considered

- **Writable libraries only:** one way to identify models, but excludes
  read-only shares and users who don't want their files touched. Rejected.
- **No markers in any library:** the same behavior everywhere, but every
  library would lose the reliable tracking of folders that are moved and
  changed at the same time. Rejected.
- **Detecting the mode automatically on each scan:** no setting, but a
  share that is briefly mounted with wrong permissions would silently
  change how models are identified. Rejected.

## Consequences

- Any collection Slicory can read can be browsed and versioned.
- In read-only libraries, a folder that is moved and changed between two
  scans becomes a new model. The history stays with the old variant, which
  counts as deleted.
- For read-only libraries, the database is the only place that holds IDs
  and corrections. Losing it without a backup loses them, while a writable
  library still carries them in its markers.
- Recognizing renamed folders needs the hashes of new folders, which are
  computed for versioning anyway.
- The blob store must always be writable, also when all libraries are
  read-only.
- The UI has to show the mode of a library and offer downloading instead of
  restoring.
