# Architecture: storage

Rules for server code that works with files: libraries, the blob store and
version contents. The metadata in the database is covered in
[architecture-persistence.md](architecture-persistence.md).

## Libraries

- The user's folders are the source of truth. Never move, rename or
  reorganize the user's files.
- Write into a library only to place or update marker files or to restore a
  version.
- Treat libraries as untrusted input that can change at any time, also
  during a scan.
- Access libraries only through the common abstraction, which has one
  implementation for file systems and one for S3.
- No SMB or NFS clients and no credentials for shares; network shares are
  mounted by the operating system or the container runtime.
- Never rely on a watcher alone; every change must also be found by a scan.

_(derived from [ADR-0002](adr/0002-library-folders-as-source-of-truth.md),
[ADR-0004](adr/0004-models-are-folders.md))_

## Read-only libraries

- Never write into a read-only library: no marker files, no restoring.
- Keep the IDs and corrections of a read-only library in the database; a
  re-index must not discard them.
- Report failed writes to a writable library; never switch its mode
  automatically.

_(derived from [ADR-0012](adr/0012-read-only-libraries.md))_

## Blob store

- There is one blob store per installation, separate from the libraries, on
  a file system path or in an S3 bucket.
- Store each content once, under its SHA-256 hash.
- Record a version only once all its contents are in the blob store.
- Use copy-on-write clones where the library and the blob store share a
  file system that supports them.

_(derived from [ADR-0003](adr/0003-internal-versioning.md))_

## Versions

- History is kept per variant, not per model. Versions are immutable.
- Compare files by hash. Size and modification time (on S3: size and ETag)
  only decide whether hashing is needed.
- Create an automatic version whenever changes to a variant are found; don't
  try to group changes that belong together.
- Before restoring a version, save the current state as a version.
- Keep the history of a variant that was deleted from its library.

_(derived from [ADR-0003](adr/0003-internal-versioning.md))_

## Large files

- CPU-heavy work, such as hashing large files, must not block the event
  loop.

_(derived from [ADR-0006](adr/0006-nestjs-as-backend-framework.md))_
