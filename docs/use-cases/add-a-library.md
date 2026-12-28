# Use case: Add a library

- **ID:** ADD-LIBRARY
- **Status:** Draft
- **Screens:** none specified yet
- **Domain rules:**
  [ADR-0002](../adr/0002-library-folders-as-source-of-truth.md),
  [ADR-0003](../adr/0003-internal-versioning.md),
  [ADR-0004](../adr/0004-models-are-folders.md),
  [ADR-0012](../adr/0012-read-only-libraries.md)

## Goal

An administrator points Slicory to a folder with 3D files, and everyone with an
account sees the models in it, without moving or preparing anything.

## Not in scope

- Later changes in the library: [UPDATE](keep-a-library-up-to-date.md).
- Correcting what was recognized: `CORRECT`.
- Libraries in S3: `ADD-S3`.
- Too little space for the versions: `LOW-SPACE`.

## Requirements

### Requirement: Add a folder as a library

The system SHALL add a folder the server can read as a library, with a name
and a mode (writable or read-only) of the administrator's choice, and MUST NOT
move, rename or change the user's files.

#### Scenario: A folder with models (ADD-LIBRARY-01)

- **Given** a folder with `Tools/IKEA/Skadis/Holder/holder.stl` and
  `Misc/Clip/clip.3mf`
- **When** the administrator adds it as the writable library "Prints"
- **Then** "Prints" shows the models "Holder" in Tools / IKEA / Skadis and
  "Clip" in Misc, and both files are unchanged

#### Scenario: An empty folder (ADD-LIBRARY-02)

- **Given** a folder without 3D files
- **When** the administrator adds it as a library
- **Then** the library is added, and they are told that no models were
  found in it

### Requirement: Administrators add, everyone sees

The system MUST let only administrators add libraries, and SHALL show every
library to everyone with an account.

#### Scenario: A member (ADD-LIBRARY-10)

- **Given** an administrator added the library "Prints"
- **When** a member without administrator rights signs in
- **Then** the member sees "Prints" and its models, but can't add a library

### Requirement: Refuse a folder that can't be used

The system MUST NOT add a library whose folder it can't read, and SHALL say
why and keep what was entered.

#### Scenario: The folder does not exist (ADD-LIBRARY-03)

- **Given** no folder at the entered path
- **When** the administrator adds the library
- **Then** they are told that the server can't find the folder, and no
  library is added

#### Scenario: The folder is not readable (ADD-LIBRARY-04)

- **Given** a folder the server has no permission to read
- **When** the administrator adds the library
- **Then** they are told that the server may not read the folder, and no
  library is added

### Requirement: No library inside another

The system MUST NOT add a library that lies inside another library or
contains one.

#### Scenario: Inside another library (ADD-LIBRARY-11)

- **Given** the library "Prints" at `/data/prints`
- **When** the administrator adds `/data/prints/Misc` as a library
- **Then** they are told that the folder already belongs to "Prints", and no
  library is added

#### Scenario: Around another library (ADD-LIBRARY-12)

- **Given** the library "Prints" at `/data/prints`
- **When** the administrator adds `/data` as a library
- **Then** they are told that the folder contains the library "Prints", and
  no library is added

### Requirement: Respect folders that must not be written to

The system SHALL check that it can write to a library added as writable, and
otherwise offer to add it as read-only. It MUST NOT write into a read-only
library.

#### Scenario: Writable is not possible (ADD-LIBRARY-05)

- **Given** a folder the server can read but not write to
- **When** the administrator adds it as a writable library
- **Then** they are told so and offered to add it as read-only instead

#### Scenario: A read-only library (ADD-LIBRARY-06)

- **Given** a folder with models
- **When** the administrator adds it as a read-only library
- **Then** its models are shown, and no file was added to the folder

### Requirement: Show the progress of the first scan

The system SHALL scan a new library right away, show how far the scan is,
and show models as they are found.

#### Scenario: A large library (ADD-LIBRARY-07)

- **Given** a library with thousands of files was just added
- **When** a user opens it while the scan is running
- **Then** the models found so far are shown, with the progress of the scan

#### Scenario: The server restarts during the scan (ADD-LIBRARY-08)

- **Given** the first scan of a library is running
- **When** the server is stopped and started again
- **Then** the scan is finished without anyone doing anything

### Requirement: Keep a first version

The system SHALL keep the files of every variant it finds as version 1.

#### Scenario: Version 1 (ADD-LIBRARY-09)

- **Given** the first scan of a library has finished
- **When** a user looks at the history of a model's variant
- **Then** version 1 is listed with the files found by the scan

## Open questions

- How the folder is chosen: typing the path, picking it from the folders the
  server can see, or both. This is settled during development.
