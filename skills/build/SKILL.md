---
name: build
description: Implement an approved CRM plan test-first, one slice at a time.
argument-hint: <ticket-key>
disable-model-invocation: true
---

# Build an approved plan

Ticket: $ARGUMENTS

1. Read `docs/plans/<KEY>.md`. If it is missing or does not say `Status: approved`, stop. Tell the user to run `/crm:plan <KEY>`. Never change the status yourself here.
2. Run `git status`. If there are unrelated uncommitted changes, ask before going on. If on the default branch, create `feature/<KEY>-<short-name>`. If on the generated branch `worktree-<KEY>`, rename it to that with `git branch -m`.
3. For each slice that belongs to this repo, in order:
   1. Write the test. Run it and confirm it fails for the expected reason.
   2. Write the smallest code that makes it pass.
   3. Run the related tests, then refactor if needed.
   4. Tick the slice's checkbox in the plan file.
4. Run the full test, lint and build commands from this repo's CLAUDE.md.

Rules:

- Follow this repo's rules and existing patterns.
- If a slice cannot have a useful automated test, say why and state how you checked it.
- Never weaken, skip or delete a test to make it pass.
- If the plan turns out to be wrong, stop and explain. A change to scope, contract or data model needs a new approval through `/crm:plan`.
- Use made-up data in tests and fixtures, never real customer data.
- Do not commit or push.

Report the slices done, the commands run with their real results, and anything not finished. Next command: `/crm:check <KEY>`.
