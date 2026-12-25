---
name: run
description: Take a CRM ticket from Jira to pull request, stopping for plan approval and before publishing.
argument-hint: <ticket-key>
disable-model-invocation: true
allowed-tools: Read(/${CLAUDE_PLUGIN_ROOT}/skills/**) Read(~/.claude/plugins/cache/crm-workflow/**)
---

# Run the whole workflow

Ticket: $ARGUMENTS

Each step's instructions are in its own file. When you reach a step, read the file and follow it fully, using this ticket's key as its argument. Where a step ends by naming the next command, continue here instead of stopping.

- ticket: `${CLAUDE_PLUGIN_ROOT}/skills/ticket/SKILL.md`
- plan: `${CLAUDE_PLUGIN_ROOT}/skills/plan/SKILL.md`
- build: `${CLAUDE_PLUGIN_ROOT}/skills/build/SKILL.md`
- check: `${CLAUDE_PLUGIN_ROOT}/skills/check/SKILL.md`
- pr: `${CLAUDE_PLUGIN_ROOT}/skills/pr/SKILL.md`

## 1. Find the starting point

First do the "Choose where to work" part of the ticket step. The user started this command, so use a worktree without asking. Then look at `docs/plans/<KEY>.md`:

| State | Start at |
|---|---|
| No file | ticket |
| `Status: draft` | plan |
| `Status: approved`, slices for this repo unfinished | build |
| `Status: approved`, all slices for this repo done | check |

Say in one line where you are starting and why.

## 2. Continue to the end

1. **ticket**, then go on to plan.
2. **plan:** stop for the user's answers and for explicit approval. Starting this command is not approval.
3. **build:** go on to check only when its tests, lint and build pass.
4. **check:** fix blockers that stay within the approved plan, then check again. Do this at most twice. If blockers remain, or a fix would change the plan, stop and report.
5. **pr:** show any remaining major and minor findings with the PR text, then stop for the user's confirmation before the commit.

Every stop and rule in a step still applies. If a step fails or cannot finish, stop there. The user can run this command again to continue from the plan file.
