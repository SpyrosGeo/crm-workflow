---
name: plan
description: Plan a CRM ticket by questioning the user about open decisions, then write the plan for approval. Use for any planning work in the CRM repos.
argument-hint: <ticket-key>
---

# Plan a ticket

Ticket: $ARGUMENTS

Read `docs/plans/<KEY>.md`. If it is missing, stop and tell the user to run `/crm:ticket <KEY>`.

Do not invoke other planning or grilling skills. Do not change any code.

## 1. Question the user

- Find facts yourself in the code, docs and API contract. Ask the user only for decisions.
- Ask in rounds. In each round, ask every question that does not depend on an unanswered one. Number the questions and give a recommended answer for each. Then wait.
- Cover what applies: scope limits, API contract, data model and migration, permissions, personal data, failure of external systems, and rollout.
- Match the depth to the ticket. A small, clear ticket may need no questions.
- Stop when no decision is left open.

## 2. Write the plan

Resolve the Open questions section and any "(proposed)" criteria. If the status is `approved`, set it back to `draft`. Then add or replace:

```markdown
## Decisions
## API contract changes
## Slices
## Risks and rollback
```

- **Slices:** small, ordered steps, each a `- [ ]` checkbox. Each names the criteria it covers (AC1), the files it touches and the test that proves it.
- **API contract changes:** write "None" if there are none. The backend repo owns the OpenAPI contract, so its change ships first.
- Every acceptance criterion must be covered by at least one slice.
- If both repos are affected, say which slices belong to which repo.

## 3. Get approval

Show a short summary and ask the user to approve. Change the line to `Status: approved` only after the user explicitly approves this version. Answering questions is not approval.

Next command: `/crm:build <KEY>`.
