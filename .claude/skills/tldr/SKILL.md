---
name: tldr
description: Summarise a finished frontend task so the user can review it fast - the gist, what changed by area, behaviour change, what needs attention (backend dependencies and merge order, env vars, access and who sees what, pay or leave figures, deletes), how it was verified and what the user must do next. Use at the end of a large multi-step task (a feature, several screens), or when the user says "tldr", "summarise", "summary", "recap", "what did you do" or "what changed".
---

# TL;DR

A short summary of finished work, for review. No preamble, under about 20 lines. Plain words:
the user may paste it into a work sheet or a PR.

## Gather first

- `git status --short` and `git diff --stat` (plus `git diff --stat origin/main...HEAD` if there
  are commits on the branch) to see every file touched, including untracked ones.
- The result of the `verify` skill if it ran. If it didn't run, say so under "Verified".

## Output

Use exactly these headings, in this order:

```markdown
**Gist:** <one line: what is different now>

**What changed**

- <Area, e.g. "HR Attendance">: <what> (`src/pages/Hrbp/Attendance/Attendance.page.tsx`)
- <Area>: ...

**Behaviour change:** <what a person sees or does differently: employee, RM, HR, Admin>

**Needs attention:** <each item below that applies, or "none">

**Verified:** <commands and checks that passed>. Not verified: <what was skipped and why>

**Next:** <what the user must do>
```

- **What changed** is grouped by area (a page, a flow), not file by file. Key paths only.
- **Needs attention** lists, when present:
  - backend endpoints or fields this needs, whether they are on `main` and deployed, and the
    merge order (backend first);
  - new `VITE_*` env vars (and `.env.example`, and the Vercel project settings);
  - who can now see or do something new (sidebar `needs`, Admin-only areas);
  - anything showing pay, leave balances or personal data, or deleting.
- **Next** is concrete: "merge backend #N first, then this", "add `VITE_X` in Vercel", "commit
  when happy". Don't commit or push for the user.

## Don't

- Paste diffs or code.
- Pad with what didn't change, or repeat the task description back.
- Mark something verified that wasn't run.
