---
name: check
description: Review CRM code changes for correctness, plan coverage and security, using two independent reviewers. Use before opening a CRM pull request or to review an existing one.
argument-hint: <ticket-key | PR number>
---

# Check changes

Target: $ARGUMENTS

## 1. Set the scope

- **PR number:** read the Bitbucket pull request with `getBitbucketRepoPullRequest` from the `atlassian` MCP server (use its `discover` tool if it is not listed). Take the workspace and repository from `git remote get-url origin`. Then run `git fetch origin <source-branch> <target-branch>` and review `git diff origin/<target-branch>...origin/<source-branch>`. Do not check out the branch; read files with `git show origin/<source-branch>:<path>`. If the server is not connected, ask the user for the two branch names.
- **Ticket key or nothing:** find the default branch and review everything since the merge base, including uncommitted work: `git diff $(git merge-base <default-branch> HEAD)`. Also list untracked files with `git ls-files --others --exclude-standard`.

If the scope is empty, stop and say so. Find the matching `docs/plans/<KEY>.md`. If there is none, continue and report that plan coverage was not checked.

## 2. Review

Start both agents in parallel. Give each the exact diff command, the untracked files, how to read files, and the plan path:

- `crm:code-reviewer`
- `crm:security-reviewer`

## 3. Verify

Open the cited code for every finding. Drop findings that are wrong and merge duplicates. Do not pass on a finding you have not checked.

## 4. Report

List findings as `severity path:line: problem. Fix.`, most severe first:

- **blocker:** bug, security hole, data loss, or an unmet acceptance criterion
- **major:** likely failure under real use, or risky logic without a test
- **minor:** worth fixing, does not block

Then list each acceptance criterion as met, not met or not checked, and name anything not reviewed.

Do not edit code or post PR comments unless the user asks. After fixes, run this check again. With no blockers left on local work, the next command is `/crm:pr <KEY>`.
