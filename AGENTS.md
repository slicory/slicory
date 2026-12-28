# AGENTS.md — slicory

<!-- TODO: What slicory is, who uses it and how it runs, in a few sentences. -->

**Current scope:** <!-- TODO: what is in scope now, and what comes later and
must not shape the core model prematurely. -->

## Architecture

Binding architecture rules live in `docs/`, the reasoning behind them in
[docs/adr/](docs/adr/README.md). Before changing code, read the guides that match
your task, and only those:

- **Any change to app or library code** (domains, folders, imports):
  [architecture-boundaries.md](docs/architecture-boundaries.md), and for code
  in one app also
  [architecture-boundaries-server.md](docs/architecture-boundaries-server.md)
  or [architecture-boundaries-client.md](docs/architecture-boundaries-client.md)
- **Writing or changing code**:
  [coding-guidelines.md](docs/coding-guidelines.md)
- **Schema, queries, PostgreSQL, migrations**:
  [architecture-persistence.md](docs/architecture-persistence.md)
- **Libraries, scans, blob store, versions, file access**:
  [architecture-storage.md](docs/architecture-storage.md)
- **Accounts, login, sessions, guards, hosting**:
  [architecture-security.md](docs/architecture-security.md)
- **Writing or changing tests**:
  [architecture-testing.md](docs/architecture-testing.md)
- **Angular code in the client**:
  [architecture-angular.md](docs/architecture-angular.md)
- **Working in a domain** (its terms, rules and data): its doc in
  [docs/domains/](docs/domains/README.md), if there is one
- **Building or changing a feature** (what a user can do): its use case in
  [docs/use-cases/](docs/use-cases/README.md)
- **Building or changing a screen**: its spec in
  [docs/screens/](docs/screens/README.md), if there is one

<!-- Add one line per architecture guide (docs/architecture-*.md) as they are
written, each with the tasks it covers. -->

If a task conflicts with these rules, stop and ask. An architecture rule
changes only through a new ADR; the coding guidelines and the design system
change only with the user's agreement.

## Commands

<!-- TODO: list the scripts once the workspace is scaffolded. -->

Run from the repository root, inside the dev container (`.devcontainer/`):

- `npm start`: client dev server on port 4300, forwards `/api` to the server
- `npm run start:server`: server in watch mode on port 3000
- `npm run build`: build all workspaces
- `npm test`: run all unit tests once
- `npm run lint`: lint all workspaces (ESLint in the client, oxlint in the
  server)
- `npm run format`: format all files; `npm run format:check` only checks
- `npm run <script> -w @slicory/client`: a single workspace's script

Never invent scripts; use only those defined in the `package.json` files.

## Workflow

- Before finishing a task, run lint, tests and build for every part you
  changed, and report failures instead of hiding them.
- Don't add, remove or upgrade dependencies without asking.
- Don't commit or push unless asked.
- Write, change or delete a test case only after the user has approved that
  case (`write-tests` skill). Report a failing test instead of changing it
  to pass.
- Don't create, edit or supersede ADRs unless explicitly asked.
- Don't change Markdown files (`AGENTS.md`, `README.md`, `docs/`, skills)
  without asking first, even when a code change makes them outdated;
  point out what is outdated instead.
- Never read, change or create secrets or `.env` files.

## Language

- Code, comments, docs, ADRs and commit messages are in English.
- Reply to the user in the language they write in.
