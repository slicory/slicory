# Architecture: Angular

Rules for Angular code in the client. Where client code lives is covered in
[architecture-boundaries.md](architecture-boundaries.md).

## Modern Angular only

- Use only standalone components, signals, `inject()`, native control flow
  (`@if`, `@for`, `@switch`) and zoneless change detection.
- No NgModules, no `*ngIf`/`*ngFor`, no constructor injection.
- Hold state in signals and load async data with `resource` or
  `httpResource`.
- Check current APIs via the Angular CLI MCP server instead of memory.

_(derived from [ADR-0007](adr/0007-angular-as-client-framework.md))_
