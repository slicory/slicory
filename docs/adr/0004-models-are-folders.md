# ADR-0004: Models are folders

- **Status:** Proposed
- **Date:** 2026-11-22

## Context

The library folders are the source of truth
([ADR-0002](0002-library-folders-as-source-of-truth.md)), and Slicory keeps
its own history of them ([ADR-0003](0003-internal-versioning.md)). Slicory
therefore has to recognize models in a folder tree that users sort by hand,
without asking them to describe each one.

Users sort in very different ways: `Tools/IKEA/Skadis/Holder/`,
`Tabletop/Warhammer 40k/Orks/Warboss/` or just `Misc/Clip/`. Some also keep
many single files in one folder, each a model of its own.

A model is rarely one file: printable files (STL, 3MF, OBJ), CAD sources
(STEP and native formats), images, a readme and a license belong
together, often spread over subfolders such as `files/` and `images/`.
Users rename and move model folders, and the history has to follow them.

The same model can also exist in several makes, for example 3D scans from
different scanners or a resculpt. They belong together, but often come from
different sources and lie in different folders. Nothing in the folder tree
tells them apart from different models that happen to lie side by side.

## Decision

Slicory asks for one thing only: each model has a folder of its own. It
recognizes models by convention, as Jellyfin recognizes films, and users
correct what it gets wrong.

### Terms

- A **model** is the thing itself. It has one or more variants.
- A **variant** is one make of a model, for example one scan or a resculpt.
  It consists of any number of files. Sizes or files with and without
  supports are files of a variant, not variants.
- **Categories** are the folders between a library root and a variant's
  folder. They can be nested to any depth and named freely, and carry no
  data of their own beyond their name and position.

### Recognition

- A folder that contains 3D files is a model with one variant. Every file
  and folder below it belongs to that variant.
- Subfolders with technical names, such as `files/`, `stl/`, `supported/` or
  `images/`, are never models of their own; they belong to the folder above
  them.
- 3D files placed loose in a folder that also contains model folders do not
  turn it into a model. Slicory shows them as **unassigned**.
- In S3 libraries, folders are key prefixes; the same rules apply.

Which file types count as 3D files and which folder names are technical is
part of the domain description, not of this decision.

### Corrections by the user

- Users can correct the recognition of a folder: whether it is a model or a
  category.
- Users can set a folder to **one model per file**. Each 3D file directly in
  it is then a model with one variant; files with the same name apart from
  the extension belong together.
- Users group variants into one model themselves. Slicory never does so on
  its own. The folders stay where they are, also in different categories.

### Identity

These rules apply to writable libraries; read-only libraries are covered in
[ADR-0012](0012-read-only-libraries.md).

- Slicory places a small marker file (`.slicory`, an object of that name in
  S3) in each variant's folder and in each folder the user has corrected. It
  holds the IDs of the model and the variant and the user's corrections.
- A folder with a marker stays what the marker says, whatever is added
  above or below it. A variant keeps its identity and history when its
  folder is renamed or moved within the library.
- In a folder with one model per file, the marker holds the IDs for each
  file name. A renamed file is recognized by its content; a file that is
  renamed and changed at the same time becomes a new model.
- If two folders carry the same variant ID (a copied folder), the one at the
  path already in the index keeps it, and the other becomes a new model with
  new IDs. If neither path is known, the first in path order keeps it.
- Moves of categories and other reorganizations are not tracked; a
  re-index resolves them
  ([ADR-0002](0002-library-folders-as-source-of-truth.md)).

### Alternatives considered

- **Identity by content hashes only:** leaves the folders untouched, but
  fails when a model is moved and changed at the same time, and when two
  models share files. Rejected.
- **Users mark models explicitly** (in the UI or with a file they
  create): precise, but makes adding models tedious and breaks the "just
  drop files into a folder" workflow. Rejected.
- **One file is one model, everywhere:** simple, but splits a model's
  printable files, sources and images into unrelated items. Rejected as the
  default; available per folder.
- **A prescribed folder structure** (e.g. category, model and variant at
  fixed levels): recognition without guessing, but forces users to reorganize
  existing collections. Rejected.
- **Variants recognized from subfolders or file names:** no manual step, but
  a folder with two scans of one model looks the same as a category with two
  models. Rejected.

## Consequences

- Dropping a folder with 3D files into a library is enough to create a
  model, at any depth.
- Renaming or moving a variant's folder keeps its history.
- A loose 3D file in a category no longer absorbs the models below it, but
  the UI has to show unassigned files and offer to resolve them.
- Recognition can be wrong, for example when a model uses subfolders with
  unusual names. The UI has to make corrections easy; they survive a
  re-index, since they are stored in the marker.
- Grouping variants is manual work.
- Slicory writes a hidden file into variant folders and corrected folders.
  Users who copy folders outside Slicory carry the marker along; the rule
  for copied folders handles that.
