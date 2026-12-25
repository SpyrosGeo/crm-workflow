---
name: check
description: Review CRM code changes for correctness, plan coverage and security, using two independent reviewers. Use before opening a CRM pull request or to review an existing one.
argument-hint: <ticket-key | PR number> [--fix]
---

# Check changes

Target: $ARGUMENTS

Without `--fix`, only report: do not edit code. `--fix` works on local changes only; for a PR number, ignore it and say so.

## 1. Set the scope

- **PR number:** read the Bitbucket pull request with `getBitbucketRepoPullRequest` from the `atlassian` MCP server (use its `discover` tool if it is not listed). Take the workspace and repository from `git remote get-url origin`. Then run `git fetch origin <source-branch> <target-branch>` and review `git diff origin/<target-branch>...origin/<source-branch>`. Do not check out the branch; read files with `git show origin/<source-branch>:<path>`. If the server is not connected, ask the user for the two branch names.
- **Ticket key or nothing:** find the default branch and review everything since the merge base, including uncommitted work: `git diff $(git merge-base <default-branch> HEAD)`. Also list untracked files with `git ls-files --others --exclude-standard`.

If the scope is empty, stop and say so. Find the matching `docs/plans/<KEY>.md`. If there is none, continue and report that plan coverage was not checked.

## 2. Review

For local changes, first run the test, lint and build commands from this repo's CLAUDE.md. If one fails, stop and report it; do not review code that fails them.

Start both agents in parallel. Give each the exact diff command, the untracked files, how to read files, and the plan path:

- `crm:code-reviewer`
- `crm:security-reviewer`

## 3. Verify

Do not trust the reviewers, and do not defend code because you wrote it. Merge duplicates, then check each finding:

- **blocker, major:** read the function, its callers and its tests. Find a real input or situation that triggers the problem.
- **minor:** open the cited lines and confirm the claim.

Give each finding a verdict with the evidence you found:

- **Confirmed:** the problem is real.
- **Rejected:** the claim is wrong or already handled elsewhere. "Unlikely" or "out of scope" is not enough to reject a real problem.
- **Uncertain:** the code cannot settle it. Say what would.

Change a severity only with a stated reason. Add real problems you notice that the reviewers missed.

## 4. Report

List findings as `severity path:line: problem. Evidence. Fix.`, confirmed first, then uncertain, most severe first:

- **blocker:** bug, security hole, data loss, or an unmet acceptance criterion
- **major:** likely failure under real use, or risky logic without a test
- **minor:** worth fixing, does not block

Then show:

- Every rejected or downgraded blocker and major finding with its evidence, so the user can overrule it. Give only a count of rejected minor findings.
- Each acceptance criterion as met, not met or not checked.
- Anything not reviewed.

Do not post PR comments unless the user asks. With no confirmed or uncertain blockers left on local work, the next command is `/crm:pr <KEY>`.

## 5. Fix cycle, only with `--fix`

Repeat for at most two rounds:

1. Fix confirmed blockers and majors only. For a bug, first write a test that fails because of it. Leave minor and uncertain findings for the user.
2. Run the test, lint and build commands again.
3. Review again from step 2 with newly started agents. Tell them which files the fixes changed, and limit them to the fixes and the code those touch. If the fixes were large, review the whole scope again. Do not tell them what the earlier findings were.

Stop when no confirmed blocker or major is left. Also stop, and let the user decide, when:

- two rounds are done
- a fixed finding comes back
- a fix would change the approved plan, the API contract or the data model
- a check command fails and the fix is not clear

Never weaken a test or edit the plan to make a finding go away. Do not commit.

Finish with the report from step 4 for the final state, plus what each round fixed.
