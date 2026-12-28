# Use case: Keep a library up to date

- **ID:** UPDATE
- **Status:** Draft
- **Screens:** none specified yet
- **Domain rules:**
  [ADR-0002](../adr/0002-library-folders-as-source-of-truth.md),
  [ADR-0003](../adr/0003-internal-versioning.md),
  [ADR-0004](../adr/0004-models-are-folders.md),
  [ADR-0012](../adr/0012-read-only-libraries.md)

## Goal

Users keep working with their files in the file manager, slicer or CAD tool,
and Slicory follows: it shows what is there now and keeps what was there
before.

## Not in scope

- The first scan of a new library: [ADD-LIBRARY](add-a-library.md).
- Correcting what was recognized: `CORRECT`.
- Looking at older versions and restoring them: `HISTORY`, `RESTORE`.
- Too little space for the versions: `LOW-SPACE`.

## Requirements

### Requirement: Follow changes without being asked

The system SHALL find changes in every library on startup and at a regular
interval, and scan a library when a user asks for it.

#### Scenario: A new model (UPDATE-01)

- **Given** the library "Prints"
- **When** a folder `Misc/Hook` with `hook.stl` is added in the file manager
  and the next scan has finished
- **Then** the model "Hook" is shown in Misc, with version 1

#### Scenario: Scan now (UPDATE-02)

- **Given** a folder with a new model was just added to the library
- **When** the user starts a scan of the library
- **Then** the new model is shown once the scan has finished

#### Scenario: Changed while Slicory was stopped (UPDATE-03)

- **Given** a model was added while the server was not running
- **When** the server is started
- **Then** the new model is shown without the user starting a scan

### Requirement: Keep changes as versions

The system SHALL create a new version of a variant when it finds that its
files have changed.

#### Scenario: A file is overwritten (UPDATE-04)

- **Given** the model "Clip" with version 1
- **When** `clip.3mf` is overwritten with a changed file and the change is
  found
- **Then** "Clip" shows the changed file, and its history lists version 2
  next to version 1

#### Scenario: Nothing changed (UPDATE-06)

- **Given** a library without changes since the last scan
- **When** the user starts a scan
- **Then** no variant has a new version

### Requirement: Keep the history of moved and deleted folders

The system SHALL keep the history of a variant when its folder is renamed,
moved within the library or deleted, and show a model whose folder is gone
as removed.

#### Scenario: Renamed and moved (UPDATE-07)

- **Given** the model "Clip" in Misc with two versions
- **When** its folder is moved to `Tools/Cable clip` and the change is found
- **Then** the model is shown once, in Tools, with both versions

#### Scenario: Copied (UPDATE-08)

- **Given** the model "Clip" with two versions
- **When** its folder is copied to `Misc/Clip copy` and the change is found
- **Then** "Clip" keeps its two versions, and the copy is shown as a model of
  its own with version 1

#### Scenario: Deleted (UPDATE-09)

- **Given** the model "Clip" with two versions
- **When** its folder is deleted and the change is found
- **Then** "Clip" is shown as removed, and both versions are still in its
  history

### Requirement: Re-index after large reorganizations

The system SHALL let the user re-index a library, and MUST keep IDs, history
and corrections when it does.

#### Scenario: A category was moved (UPDATE-10)

- **Given** the category `Orks` with many models was moved to
  `Tabletop/Warhammer 40k/Orks`
- **When** the user re-indexes the library
- **Then** the models are shown in the new category with their histories

### Requirement: An unreachable library is not an empty one

The system MUST NOT treat models as deleted because their library can't be
reached, and SHALL show the library as unreachable. A library that had models
and is suddenly empty counts as unreachable until a user confirms that it was
emptied, since an unmounted share often looks like an empty folder.

#### Scenario: The network share is offline (UPDATE-11)

- **Given** a library on a network share
- **When** the share can't be reached during a scan
- **Then** the library is shown as unreachable, and its models are still
  listed

#### Scenario: The share is back (UPDATE-12)

- **Given** a library shown as unreachable
- **When** the share can be reached again and the next scan has finished
- **Then** the library is shown as usual, and no variant has a new version

#### Scenario: Suddenly empty (UPDATE-13)

- **Given** a library with models
- **When** a scan finds its folder empty
- **Then** the library is shown as unreachable, and none of its models is
  shown as removed

#### Scenario: Really emptied (UPDATE-14)

- **Given** a library shown as unreachable because its folder is empty
- **When** the user confirms that it was emptied
- **Then** its models are shown as removed, and their histories are kept

## Open questions

None.
