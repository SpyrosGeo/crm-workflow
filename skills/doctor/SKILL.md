---
name: doctor
description: Check that this computer and repo are set up for the crm plugin, and say how to fix what is missing. Use when a crm command fails because of setup or sign-in.
---

# Check the setup

Only check and report. Do not install, sign in, change files or change settings. Run independent checks in parallel, and continue when one fails.

## This computer

1. `node --version` works. If not, this is a **blocker**: the approval hook cannot run, so edits are not blocked.
2. `git --version` works.
3. `git ls-remote origin HEAD` works without asking for a password.
4. On WSL (`uname -r` contains "microsoft"), the repo is not under `/mnt/`. On native Windows, the Bash tool is available; if not, suggest Git for Windows.

## Atlassian

Use the `atlassian` MCP server, and its `discover` tool for tools that are not listed. Only read. If the server is not connected, report both as failed; the fix is `/mcp`, then sign in to `plugin:crm:atlassian`.

5. **Jira:** `searchJiraIssuesUsingJql` returns a result for one recent issue. Do not show its contents.
6. **Bitbucket:** `listBitbucketRepoPullRequests` works for the workspace and repository in `git remote get-url origin`. If the workspace is not available, an admin must link it to the Atlassian organization. If `origin` is not on bitbucket.org, report this as not checked.

## This repo

7. `.claude/settings.json` has `crm@crm-workflow` set to true under `enabledPlugins`, and `crm-workflow` under `extraKnownMarketplaces`.
8. `CLAUDE.md` names the commands for the full test, single test, lint and build, or says that one does not exist.
9. `git check-ignore -q .claude/worktrees/x` succeeds.
10. `.gitattributes` exists.
11. If git-ignored local config files such as `.env.local` exist, `.worktreeinclude` lists them. Check names only; never open these files.
12. `bitbucket-pipelines.yml` has the plan approval check.

## Report

One table with a row per check: name, result (OK, missing, failed or not checked) and the fix. Put blockers first. Say which fixes each person makes and which are made once in the repo. The plugin's README has the settings, `.gitattributes` and pipeline content: https://github.com/SpyrosGeo/crm-workflow

Report "not checked" for anything you could not run. Never report it as OK.
