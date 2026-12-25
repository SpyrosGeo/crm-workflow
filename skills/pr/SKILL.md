---
name: pr
description: Commit the finished CRM ticket and open its pull request, after the user confirms.
argument-hint: <ticket-key>
disable-model-invocation: true
---

# Open a pull request

Ticket: $ARGUMENTS

1. Read `docs/plans/<KEY>.md`. Stop if it is missing or not approved.
2. Stop if on the default branch, or if `/crm:check` has not run on the current changes in this session or still has open blockers. The user may override this; if so, say it in the PR description.
3. Run the full test, lint and build commands from this repo's CLAUDE.md. Stop on failure and show the output.
4. Look for secrets, real customer data and unrelated files in the changes. Stop if you find any.
5. Show the user the files to commit, the commit message, the target branch and the PR text. Ask for confirmation. Do not commit or push before they confirm.
6. Stage only those files by name, commit and push. Never force-push. Never merge.
7. Create the pull request with `createBitbucketRepoPullRequest` from the `atlassian` MCP server (use its `discover` tool if it is not listed). Take the workspace and repository from `git remote get-url origin`. If the server is not connected or refuses, give the user the PR title and text to paste, plus the link that `git push` printed.

PR title: `<KEY>: <what changed>`. Put the key in the title and commit message so Jira can link them. Description:

```markdown
## What and why
## Ticket and plan
## Acceptance criteria
## How it was tested
## Risks and rollback
## Related PR in the other repo
```

Report only checks that really ran. Finish with the PR link.
