# Coding guidelines

Rules for writing code anywhere in the repository. Framework and
language-specific rules live in the `architecture-*.md` guides. Judgment
calls on finished code (code smells, cohesion, coupling) are checked by the
`code-review` skill, not here.

Formatting is left to the formatter and EditorConfig. Don't format by hand.

## Principles

Apply **KISS**, **YAGNI**, **DRY**, **SLAP**, **CQS** and **Chesterton's
Fence**. In this project that means in particular:

- No abstractions, options, flags or base classes for cases that don't
  exist yet.
- DRY by the rule of three: extract on the third occurrence. Two copies of
  a business rule are always one too many.
- A function either orchestrates or does detail work, never both.
- Don't remove or rewrite code you don't understand; ask why it is there.
- Change only what the task requires. Report problems you notice in
  surrounding code instead of fixing them on the side.

## Naming

- English domain terms, spelled out; only established abbreviations (`id`,
  `url`, `dto`).
- Booleans read as a question (`isPublic`, `hasSession`); functions start
  with a verb (`findByOwner`).
- No type prefixes or suffixes: `UserRepository`, not `IUserRepository`.
- Implementations of external access are named after technology, subject
  and role: `redis-session-registry`, `http-setup-adapter`.

## Functions

- At most three parameters; beyond that, one object.
- No boolean parameters that switch behavior; write two functions or use a
  named option.
- Return early; at most two levels of nesting.
- Don't mutate parameters.

## Errors

- Never swallow an error. A `catch` handles it (recover, retry, translate)
  or rethrows it; logging alone is not handling.
- Throw named error types (`UsernameTakenError`), never strings or plain
  objects.
- Don't signal failure with an empty value or `false`.
- Validate at the edge and fail fast; trust data inside the program instead
  of checking it again everywhere.
- Translate errors into protocol statuses or UI messages only in entry
  points.

## Comments

- Comments explain *why*, never *what*. No commented-out code.
- Public APIs between modules get a short doc comment stating the contract.

## Tests

- Separate arrange, act and assert with a blank line.
- Test through the public API, not private members.
- The top-level test group names the unit in domain terms, e.g.
  `Login page`.
- Each test case is one sentence describing one behavior as the user or
  caller sees it, without "should" and without implementation terms
  (method or class names, framework internals).
- Good: `shows "Enter your username." when the form is sent without a username`.
  Bad: `should set username error`.
