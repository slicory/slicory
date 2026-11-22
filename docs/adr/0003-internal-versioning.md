# ADR-0003: Internal versioning

- **Status:** Proposed
- **Date:** 2026-11-22

## Context

Slicory promises a versioned print library. The library folders are the
source of truth ([ADR-0002](0002-library-folders-as-source-of-truth.md)),
and users overwrite files in place: a re-exported STL, a 3MF with changed
supports. A file system watcher only notices a change after the old
content is gone. Versions can therefore only be restored if Slicory kept
its own copy before the change.

3D printing files are large (often hundreds of megabytes) and are often
duplicated across models, for example the same base or the same STL in a
remix.

## Decision

Slicory keeps the history of every model in an internal store in its own
data directory, outside the library folders.

- The store is **content-addressed**: each file content is stored once,
  under its SHA-256 hash. Identical contents in different models or
  versions are stored only once.
- A **version** is an immutable snapshot of one model: the relative path,
  hash and size of each of its files, plus when and how it was created.
- When a model is indexed for the first time, its current files become
  **version 1**, and their contents are copied into the store.
- A new version is created **automatically** when the files of a model
  have changed and the changes have settled for a short time, so that one
  save in a tool that writes several files yields one version. Users can
  also create a version **manually** and give it a name or a note.
- Files are compared by hash. Size and modification time serve only as a
  quick check whether hashing is needed.
- **Restoring** a version writes its files back into the model folder.
  The current state becomes a version first, so restoring never loses
  data.
- A model deleted from the library keeps its history in the store.
- Where the file system supports copy-on-write clones (btrfs, XFS, ZFS,
  ReFS, APFS), the store uses them instead of full copies.

Merging versions (combining several versions into one), retention of old
versions and cleaning up unused contents are left to later decisions.

### Alternatives considered

- **Only hashes, no copies:** shows that and when a file changed, but no
  earlier version can be restored. Rejected; it does not deliver
  versioning.
- **Git or Git LFS in the library folder:** puts a repository into the
  user's folders and handles large binary files poorly. Rejected.
- **File system snapshots** (btrfs, ZFS): depend on the file system,
  version whole volumes instead of single models and cannot carry names or
  notes. Rejected.

## Consequences

- Any version of a model can be restored, independent of what happened in
  the folder since.
- On file systems without copy-on-write clones, the library needs roughly
  twice its size on disk, plus the size of all older versions. Retention
  becomes necessary as the library grows.
- The first index of a large library takes time, since every file is
  hashed and copied.
- Versions are immutable, so later features (merging, comparing, remote
  download of an older version) work on stable data.
