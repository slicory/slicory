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

The files do not always sit on the machine that runs Slicory: they live on
a local disk, on a network share of a NAS, or in S3-compatible object
storage. Network shares and object storage do not reliably report changes
the way a local file system does.

Remote access to the files is through the web app (browsing and
downloading), not through syncing folders between machines.

## Decision

The user's folders are the library. Slicory indexes them and does not move,
rename or reorganize the user's files.

- A **library** is a root location the user registers in Slicory. There
  can be several libraries. Each one is either:
  - a **file system path**, on a local disk or on a network share (SMB,
    NFS) that the operating system or the container runtime mounts;
    Slicory itself does not speak SMB or NFS and holds no credentials for
    shares, or
  - an **S3 bucket**, optionally with a key prefix, on any S3-compatible
    storage. Folders there are key prefixes.
- Slicory finds changes by **scanning** a library: on startup, at a
  regular interval and on demand. Where the file system reports changes
  reliably (local disks), a **watcher** picks them up earlier; the scan
  stays the safety net.
- Changes Slicory cannot track reliably (moved or renamed category
  folders, large reorganizations) are resolved by a **re-index** of a
  library that the user starts, as in Jellyfin.
- Slicory writes into libraries only for two purposes: marker files that
  identify models and variants ([ADR-0004](0004-models-are-folders.md)) and
  restoring an older version ([ADR-0003](0003-internal-versioning.md)).
  Into read-only libraries it never writes
  ([ADR-0012](0012-read-only-libraries.md)).

### Alternatives considered

- **Slicory-managed store as the source of truth**, with files stored by
  hash and names only in the database: makes versioning and deduplication
  simple, but users can no longer work with their files in the file manager
  or open them directly from the slicer. Rejected.
- **Managed store plus folders as generated views** (hybrid): keeps both
  worlds, but there are two places a file lives and the user has to learn
  which one to edit. Rejected as too complex.
- **Slicory connects to network shares itself**: shares could be set up in
  the UI, but Slicory would need its own SMB and NFS clients and would have
  to store share credentials. Mounting is a solved problem of the
  operating system and the container runtime. Rejected.
- **Watchers only, without scans**: fast, but misses changes on network
  shares, in S3 and while Slicory is not running. Rejected.

## Consequences

- Existing collections work right away; nobody has to migrate files into
  Slicory, and leaving Slicory leaves the folders intact.
- Users and other programs can change files at any time. Slicory must
  treat libraries as untrusted, changing input and reconcile its index
  with them.
- Access to libraries goes through one abstraction with an implementation
  for file systems and one for S3.
- On network shares and in S3, changes show up only with the next scan.
  Scanning large libraries regularly costs I/O and, for S3, requests.
- Versioning cannot rely on files staying unchanged; it needs its own copy
  of earlier contents ([ADR-0003](0003-internal-versioning.md)).
- Some reorganizations are only picked up by a re-index; until then, the
  index can be out of date.
