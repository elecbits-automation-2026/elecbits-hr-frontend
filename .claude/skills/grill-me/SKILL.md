---
name: grill-me
description: Plan a frontend change properly before any code is written, by exploring the code first and then questioning the user one decision at a time. ALWAYS use when the user says "grill me", "plan this", "help me plan", "let's design", "how should we build", or describes a non-trivial change (a new page, flow, form, list, HR console screen or anything that needs new backend data) without an agreed plan. Use it before add-page, wire-endpoint or build-ui when the design is still open.
---

# Grill me

Turn an idea into an agreed plan. No code until the user approves the plan.

## Rules

- **Explore first.** Before asking anything, read what can answer it: CLAUDE.md,
  `src/routes/routes.index.tsx`, `nav.constants.ts`, `src/utils/sections.ts`, the feature's pages,
  components, API object and types. For data, read the backend too
  (`../elecbits-hr-backend/src/features/<feature>/` and `docs/technical-reference.md`). Tell the
  user what you found in a few lines. Only ask what the code can't answer.
- **One question at a time.** Each question comes with a recommended answer and a one-line reason:

  > **Q2. Should this be a new HR page or a tab on People?**
  > Recommended: a tab on People. Reason: it needs the same `PERMISSIONS.EMPLOYEE.VIEW` key and the same
  > person picker, and HR already lives on that page.

- **Push back on vague answers.** "Show the details" means which fields, in which order, from
  which endpoint? "HR can edit" means holding which permission key? "Managers" means the RM
  (`reports_to`), the leave approver, or a department head?
- **Respect standing decisions.** Don't re-propose what the user has ruled out: "View as" /
  impersonation, Admin features for anyone but the Owner/SuperAdmin, a forgot-password screen,
  Supabase.
- **No code while grilling.** Reading files and running read-only commands is fine. Writing or
  editing files is not, except the plan file at the end.

## Order

Go through these in order. Skip a topic only when the code already answered it, and say so.

1. **Goal.** What the user can do afterwards that they can't now. One sentence.
2. **Scope.** What is out. Name the nearby screens you will not touch.
3. **Data.** What the screen shows and edits, and which endpoint serves each part. Does every
   endpoint exist on the backend's `main` today, with these fields? What must refresh after a
   write?
4. **Who can see or do it.** Which shell (Employee, HR, Admin), which `needs` for the sidebar,
   what the RM sees vs HR vs the employee, what someone without access gets.
5. **Edge cases and failure.** The `edge-cases-finder` groups are the checklist.
6. **Rollout.** Must backend changes merge and deploy first? New `VITE_*` env vars?

## End with the written plan

Show it in chat and save it to `.claude/tmp/plans/<short-name>.md` (gitignored):

```markdown
# Plan: <name>

## Goal

## Decisions

- <decision>: <choice> (why)

## Changes

| Step | Files                                       | Follow skill  |
| ---- | ------------------------------------------- | ------------- |
| 1    | wire types, API call, queries and mutations | wire-endpoint |
| 2    | route, title, sidebar entry, page           | add-page      |
| 3    | components, states, copy                    | build-ui      |

## Backend needed first

## Open questions

## Assumptions

## How it will be verified

The `verify` skill, plus <the specific checks for this change>.
```

Name an existing skill for every step it covers. Backend work is planned in the backend repo with
its own `grill-me`. Then stop and ask for approval. Implement only after the user says go ahead.
