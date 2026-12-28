# Use cases

One file per use case: what the user wants to reach, across which screens,
and the acceptance criteria that tell whether it works. Read the file of the
use case you build or change; how its screens look is in
[docs/screens/](../screens/README.md), the rules that always hold in
[docs/domains/](../domains/README.md).

| ID | Use case | Status |
|----|----------|--------|
| `SET-UP` | Set up the instance | Planned |
| `SIGN-IN` | Sign in and out | Planned |
| `ACCOUNTS` | Add and manage accounts | Planned |
| `ADD-LIBRARY` | [Add a library](add-a-library.md) | Draft |
| `ADD-S3` | Add a library in S3 | Planned |
| `UPDATE` | [Keep a library up to date](keep-a-library-up-to-date.md) | Draft |
| `LOW-SPACE` | Deal with too little space for versions | Planned |
| `BROWSE` | Find a model | Planned |
| `VIEW-MODEL` | Look at a model, its variants and files | Planned |
| `CORRECT` | Correct what was recognized as a model | Planned |
| `VARIANTS` | Group variants into one model | Planned |
| `HISTORY` | See the history of a variant and name versions | Planned |
| `DOWNLOAD` | Download files, also of older versions | Planned |
| `RESTORE` | Restore an older version | Planned |
| `TAGS` | Tag models and find them by tag | Planned |
| `COMPARE` | Compare two versions | Planned |
| `MERGE` | Merge versions | Planned |
| `PREVIEW` | See a model in 3D in the browser | Planned |
| `PRINT-DATA` | See filament usage and print time | Planned |

## When a spec is needed

- New features and changed behavior need the spec of their use case
  first: written or changed, then approved by the user, then tests derived
  from its acceptance criteria, then the code.
- Bug fixes with a test that reproduces the bug, refactorings and changes
  of look only need none.
- Agents may draft and change specs, but only the user sets the status to
  `Approved`. A changed spec is `Draft` again until the user approves it.
- A use case that is wanted but not started yet is `Planned`. Agents don't
  implement a `Planned` use case. When the user starts it, it becomes
  `Draft`.

## Writing a spec

- One use case per file, named after it in kebab-case
  (`add-a-library.md`), and listed in the table above.
- A use case is one goal of the user, not a screen, a component or an
  endpoint.
- Keep it to about a screen page. Link to screens and domain rules instead
  of repeating them.
- Describe behavior a user can observe, in the terms of the domain; no
  implementation terms.
- Write each requirement in normative language: SHALL or MUST.
- Each requirement has at least one scenario; each scenario is one
  acceptance criterion with **Given**, **When** and **Then**.
- List what is unclear under "Open questions" instead of guessing.
- Update a spec in place, in the same commit as the code and tests that
  change its behavior.

## IDs

- Each use case has an ID in upper-case kebab-case, e.g. `ADD-LIBRARY`.
- Each scenario has the ID of its use case and a two-digit number, e.g.
  `ADD-LIBRARY-03`, in parentheses after its name.
- Scenario IDs are never changed, reused or renumbered. A new scenario gets
  the next free number; the number of a removed scenario stays unused.

## Template

```markdown
# Use case: <name>

- **ID:** <USE-CASE-ID>
- **Status:** Planned | Draft | Approved
- **Screens:** <links to the screen specs it runs over>
- **Domain rules:** <links to the domain rules it relies on>

## Goal

<What the user wants to reach, in one or two sentences.>

## Not in scope

- <What this use case does not cover, and where it is covered.>

## Requirements

### Requirement: <name>

The system SHALL <behavior>.

#### Scenario: <name> (<USE-CASE-ID>-01)

- **Given** <situation>
- **When** <action of the user>
- **Then** <outcome the user can observe>

## Open questions

- <What is not decided yet.>
```
