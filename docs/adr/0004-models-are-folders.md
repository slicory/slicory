# ADR-0004: Models are folders

- **Status:** Proposed
- **Date:** 2026-11-22

## Context

The library folders are the source of truth
([ADR-0002](0002-library-folders-as-source-of-truth.md)), and history is
kept per model ([ADR-0003](0003-internal-versioning.md)). Slicory therefore
has to recognize models in a folder tree that users sort by hand, without
asking them to describe each one.

A model is rarely one file: printable files (STL, 3MF, OBJ), CAD sources
(STEP and native formats), images, a readme and a license belong
together. Users rename and move model folders, and the history has to
follow them.

## Decision

A model is a folder, recognized by convention, as Jellyfin recognizes a
film.

- A folder that directly contains at least one 3D file is a **model**.
  Every file and folder below it belongs to that model.
- Folders between a library root and a model are **categories**. They
  carry no data of their own beyond their name and position.
- In S3 libraries, folders are key prefixes; the same rules apply.
- Slicory places a small marker file (`.slicory`, an object of that name
  in S3) in each model folder.
  It holds the model's ID, so a model keeps its identity and history when
  its folder is renamed or moved within the library.
- If two folders carry the same model ID (a copied model folder), the one
  found later becomes a new model with a new ID.
- Moves of categories and other reorganizations are not tracked; a
  re-index resolves them
  ([ADR-0002](0002-library-folders-as-source-of-truth.md)).

Which file types count as 3D files is part of the domain description, not
of this decision.

### Alternatives considered

- **Identity by content hashes only:** leaves the folders untouched, but
  fails when a model is moved and changed at the same time, and when two
  models share files. Rejected.
- **Users mark models explicitly** (in the UI or with a file they
  create): precise, but makes adding models tedious and breaks the "just
  drop files into a folder" workflow. Rejected.
- **One file is one model:** simple, but splits a model's printable files,
  sources and images into unrelated items. Rejected.

## Consequences

- Dropping a folder with 3D files into a library is enough to create a
  model.
- Renaming or moving a model folder keeps its history.
- Slicory writes a hidden file into each model folder. Users who copy
  folders outside Slicory carry the marker along; the duplicate rule above
  handles that.
- A 3D file placed loose in a category folder turns that folder into a
  model and with it every folder below. The UI has to make this visible,
  since it is rarely what the user wants.
