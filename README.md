# crm-workflow

> **Proof of concept.** Not ready for production use. The Jira and Bitbucket steps and native Windows have not been tested yet.

Claude Code plugin with the shared ticket-to-PR workflow for the CRM repos.

| Command | Result |
|---|---|
| `/crm:run KEY` | All steps below, stopping for plan approval and before the commit |
| `/crm:ticket KEY` | Requirements and open questions in `docs/plans/KEY.md` |
| `/crm:plan KEY` | Questions, then a plan a person approves |
| `/crm:build KEY` | Test-first implementation of the approved plan |
| `/crm:check KEY` | Code and security review; also takes a PR number. Add `--fix` to fix blockers and majors and review again, at most twice |
| `/crm:pr KEY` | Commit and pull request, after confirmation |
| `/crm:doctor` | Checks the setup of this computer and repo; changes nothing |

`/crm:run` continues from the state of the plan file, so you can switch between it and the single steps at any time.

A hook blocks Claude's file edits on a branch whose name contains a ticket key until `docs/plans/KEY.md` says `Status: approved`. It does not see changes made through shell commands. The rest of the workflow is guidance, not enforcement. Required tests, scans and human review belong in CI and branch protection.

## Set up a product repo

Add to `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "crm-workflow": {
      "source": { "source": "github", "repo": "SpyrosGeo/crm-workflow" }
    }
  },
  "enabledPlugins": { "crm@crm-workflow": true }
}
```

Add the full test, single test, lint and build commands to `CLAUDE.md`.

For worktrees, add `.claude/worktrees/` to `.gitignore`, and list git-ignored files each worktree needs, such as `.env.local`, in `.worktreeinclude`. Dependencies, ports and databases are not shared or isolated for you.

Stack rules (Angular, Spring Boot) stay in each product repo under `.claude/rules/`.

### Check plan approval in CI

The hook can be bypassed, so also fail pull requests that have no approved plan. In `bitbucket-pipelines.yml`, before the build and test steps:

```yaml
pipelines:
  pull-requests:
    '**':
      - step:
          name: Plan approved
          script:
            - |
              KEY=$(echo "$BITBUCKET_BRANCH" | grep -oE '[A-Z][A-Z0-9_]+-[0-9]+' | head -n 1 || true)
              if [ -z "$KEY" ]; then
                echo "Branch name has no Jira key: $BITBUCKET_BRANCH"; exit 1
              fi
              PLAN="docs/plans/$KEY.md"
              if ! grep -qE '^Status: approved[[:space:]]*$' "$PLAN"; then
                echo "$PLAN is missing or not approved"; exit 1
              fi
              echo "$PLAN is approved"
```

Then require a successful build and one approval from another person in the branch restrictions for `main`. Check that your Bitbucket plan enforces merge checks instead of only warning.

This fails branches without a Jira key, including those from dependency-update bots; add an exception for a bot's branch prefix if you use one. It proves only that the file says "approved", not who approved it, so reviewers should read the plan in the pull request.

## Set up each person

1. Have a Bitbucket SSH key that works without a prompt, for example through `ssh-agent`, so Claude can fetch and push branches.
2. Have Node.js and Git on `PATH`, backend developers too. **Without Node the approval hook cannot run, and edits are not blocked.** Check with `node --version`.
3. Open Claude Code in a product repo, trust the folder, run `/mcp` and sign in to the plugin's `atlassian` server.
4. Run `/crm:doctor` to check the result.

This needs Jira Cloud and Bitbucket Cloud. The Bitbucket workspace must be linked to your Atlassian organization, and an admin may have to allow the Atlassian MCP server.

### Update the plugin

Run in a terminal, then restart Claude Code:

```bash
claude plugin marketplace update crm-workflow
claude plugin update crm@crm-workflow --scope project
```

Run the second command inside the product repo. Leave out `--scope project` if you installed the plugin for yourself with `/plugin install`.

### Optional: run without your personal setup

To use only the built-in skills and what the repo provides, start Claude Code in the product repo with:

```bash
claude --setting-sources project,local
```

This leaves out everything at user level: skills, plugins, hooks, permissions and other settings in `~/.claude`. The `crm` plugin still loads if the repo's `.claude/settings.json` enables it. Settings managed by your organization still apply.

### Windows

- **Native Windows:** install Git for Windows, so Claude uses the same Bash commands as everyone else.
- **WSL:** install Claude Code, Node, Git and the SSH key inside WSL, and clone under the Linux home folder, not `/mnt/c`.
- Use one or the other for each clone. Worktrees store absolute paths, so a worktree made in WSL does not work from Windows, or the reverse.
- Each product repo needs a `.gitattributes`, so line endings do not differ between teammates:

```
* text=auto
*.sh text eol=lf
mvnw text eol=lf
gradlew text eol=lf
*.cmd text eol=crlf
*.bat text eol=crlf
```

## Change the plugin

Try it locally with `claude --plugin-dir /path/to/crm-workflow`. Check it with `claude plugin validate .` and `node --test`. Raise `version` in `.claude-plugin/plugin.json` for each release: teammates get no update until it changes.
