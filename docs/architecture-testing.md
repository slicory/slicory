# Architecture: testing

Which tests exist, where they live and what they check. How a test is
written and described is in [coding-guidelines.md](coding-guidelines.md),
"Tests"; follow the `write-tests` skill to write or change one.

## What tests check

- Derive tests from the scenarios of the use cases, and name the scenario's
  ID, e.g. `UPDATE-07`.
- A test describes behavior a user or caller relies on. A refactoring that
  keeps the behavior keeps every test unchanged.
- Test a rule where it lives (`models/`, `libs/domain`). A component that
  uses it gets one case showing the result, not the rule again.

_(derived from [ADR-0020](adr/0020-tests-with-vitest-and-playwright.md))_

## Unit tests

- Use Vitest with its globals and `vi`; no other test or mocking library.
- Name test files `<file>.spec.ts`, next to the code they test.
- Test use cases on the server against fake ports.
- Every component has a test file. Test components through the DOM.

_(derived from [ADR-0020](adr/0020-tests-with-vitest-and-playwright.md))_

## Integration tests

- Test every implementation of a port against a real PostgreSQL or a
  temporary folder, never against mocks of Drizzle or the file system.
- Implementations of the same port pass the same tests.
- Never use the development database.

_(derived from [ADR-0020](adr/0020-tests-with-vitest-and-playwright.md))_

## End-to-end tests

- Write them with Playwright in `tests/e2e`, for Chromium, Firefox and
  WebKit.
- Each worker runs its own instance with its own database, library folder and
  blob store.
- Prepare accounts and libraries through the API; change files directly in
  the library folder. Never add a test mode or a reset endpoint to the app.
- Find elements by `data-testid` only. Name test IDs in kebab-case, starting
  with the screen name.
- Every route has a test that reaches it, preferably through the navigation,
  and checks an element of its page. Adding a route includes adding it.
- No fixed waits, and no test that depends on another.

_(derived from [ADR-0020](adr/0020-tests-with-vitest-and-playwright.md))_

## Architecture tests

- Sheriff checks dependencies between domains, layers, `shared/` and the app
  level (`npm run lint`); ArchUnitTS checks other rules in
  `tests/architecture` (`npm test`).
- Changing a rule in a guide includes changing its check.
- No lists of exceptions; never weaken a check to make it pass.

_(derived from [ADR-0021](adr/0021-architecture-tests-with-sheriff-and-archunitts.md))_
