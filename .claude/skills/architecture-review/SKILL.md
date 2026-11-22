---
name: architecture-review
description: Review code or a planned change against slicory's architecture rules. Use before larger structural changes or when asked to review architecture.
---

# Architecture review

1. Determine the scope: the files of the current change (`git diff`), or the
   folder/domain the user names.
2. Read the guides that match the scope, as routed in `AGENTS.md`. They are
   the source of truth; the ADRs in `docs/adr/` explain the reasoning.
   Always read the boundaries guide, if there is one.
3. Check each file against every rule of those guides. Cite the guide and
   the rule section for each finding.
4. If `AGENTS.md` lists commands, run lint and tests for the affected parts
   and include failures in the report.
5. Report in this format and do **not** change code unless asked:

```
## Architecture review: <scope>
Result: OK | Violations found

| # | File | Guide / rule | Finding | Suggested fix |
|---|------|--------------|---------|---------------|

Notes: <anything ambiguous, rules that seem to conflict>
```

Never change the architecture rules or ADRs. If a rule seems wrong or two
rules conflict, say so under Notes.
