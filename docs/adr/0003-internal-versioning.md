# ADR-0003: Internal versioning

- **Status:** Proposed
- **Date:** 2026-11-22

## Context

Slicory promises a versioned print library. The libraries are the source
of truth ([ADR-0002](0002-library-folders-as-source-of-truth.md)), and
users overwrite files in place: a re-exported STL, a 3MF with changed
supports. Slicory only notices a change after the old content is gone.
Versions can therefore only be restored if Slicory kept its own copy
before the change.

3D printing files are large (often hundreds of megabytes) and are often
duplicated across models, for example the same base or the same STL in a
remix. Libraries live on file systems or in S3, and the copies of earlier
contents can need as much space as the libraries themselves.

## Decision

Slicory keeps the history of every variant of a model
([ADR-0004](0004-models-are-folders.md)) itself, split into metadata and
contents.

- **Metadata** lives in Slicory's database: the versions of each
  variant, the relative path, hash and size of each file in a version, and
  when, how and with which name or note a version was created.
- **Contents** live in a **blob store**, one per installation, separate
  from the libraries. It is configured as either a file system path or an
  S3 bucket, like a library.
- The blob store is **content-addressed**: each file content is stored
  once, under its SHA-256 hash. Identical contents in different variants,
  versions or libraries are stored only once.
- A **version** is an immutable snapshot of one variant. Variants of
  a model have separate histories, so restoring one leaves the others as
  they are.
- When a variant is indexed for the first time, its current files become
  **version 1**, and their contents are copied into the blob store.
- A new version is created **automatically** when Slicory finds that
  the files of a variant have changed. It holds the state found at that
  moment; Slicory does not try to recognize which changes belong together.
  Users can also create a version **manually** and give it a name or a note.
- Files are compared by hash. Size and modification time (on S3: size and
  ETag) serve only as a quick check whether hashing is needed.
- **Restoring** a version writes its files back into the library. The
  current state becomes a version first, so restoring never loses data.
  In read-only libraries, versions can only be downloaded
  ([ADR-0012](0012-read-only-libraries.md)).
- A variant deleted from the library keeps its history.
- Where a library and the blob store share a file system that supports
  copy-on-write clones (btrfs, XFS, ZFS, ReFS, APFS), the blob store uses
  them instead of full copies.

Which database Slicory uses, merging versions (combining several versions
into one), retention of old versions and cleaning up unused contents are
left to later decisions.

### Alternatives considered

- **Only hashes, no copies:** shows that and when a file changed, but no
  earlier version can be restored. Rejected; it does not deliver
  versioning.
- **Contents in the database** (e.g. MongoDB GridFS, PostgreSQL large
  objects): one system to run and back up, but the database grows to the
  size of all libraries and their history, backups become slow, and
  downloads and copy-on-write clones cannot bypass it. Rejected.
- **A blob store per library**, next to its files: keeps each library
  self-contained, but contents shared between libraries are stored more
  than once. Rejected.
- **Always a local data directory:** simplest, but a server in front of
  large S3 libraries would need local disk space for all of their history.
  Rejected.
- **Git or Git LFS in the library folder:** puts a repository into the
  user's folders and handles large binary files poorly. Rejected.
- **File system snapshots** (btrfs, ZFS): depend on the file system,
  version whole volumes instead of single variants and cannot carry names or
  notes. Rejected.
- **One history per model**, covering all its variants: one timeline, but
  restoring one variant would also reset the others, and grouping variants
  later would mean merging histories. Rejected.

## Consequences

- Any version of a variant can be restored, independent of what happened in
  the library since.
- The database stays small; the large data lives in storage suited for
  it, chosen per installation.
- Metadata and contents live in two systems. A version must only be
  recorded once its contents are in the blob store, and backups must
  cover both.
- Without copy-on-write clones, the blob store needs roughly the size of
  all libraries, plus all older versions. Retention becomes necessary as
  libraries grow.
- The first index of a large library takes time, since every file is read,
  hashed and copied; for S3 libraries every file is downloaded once.
- Versions are immutable, so later features (merging, comparing,
  downloading an older version) work on stable data.
