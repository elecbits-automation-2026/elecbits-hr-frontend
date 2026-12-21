---
name: review-pr
description: Reviews a frontend pull request or branch against this repo's house rules and hunts for real bugs (stale caches, double submits, missing loading/error/empty states, sidebar needs that don't match the backend gate, contract mismatches with the backend, a frontend change that needs an unmerged backend). Use when asked to "review PR 123", "review this branch", "check my changes before I open a PR", or given a GitHub PR link for this repo.
argument-hint: <PR url or number, or a branch>
---

# Review a PR

Runs the house review on a pull request, a branch, or the working tree.

## Steps

1. Run the review in a subagent (general-purpose), so the diff and file reads stay out of the
   main conversation. Brief it with:
   - the target: $ARGUMENTS. A PR number or URL: fetch it with `gh pr view` / `gh pr diff`. A
     branch: `git diff origin/main...<branch>`. Nothing given: the current branch against
     `origin/main`, including uncommitted changes;
   - the rules: CLAUDE.md (the source of truth);
   - what to hunt for, each with a failure scenario (who does what, what goes wrong):
     - an API call or wire type that doesn't match the backend
       (`../elecbits-hr-backend/src/features/<feature>/<feature>.schema.ts`, `.routes.ts`), or
       that needs a backend change not yet on `main` (the backend must merge and deploy first;
       a `.strict()` body refuses unknown fields);
     - a query key missing an input its `queryFn` uses, a mutation that doesn't invalidate every
       screen showing the data, a `setQueryData` with a partial shape;
     - a button that can double-submit, a missing loading, error or empty state, a read of
       `undefined`;
     - an HR page whose `needs` in the backend's `me.navigation.ts` don't match the backend gate; Admin
       features (roles & access, audit log, invites, org settings) outside the Admin shell;
     - `dangerouslySetInnerHTML`, unsafe `href`s, an open redirect, the token sent elsewhere;
     - user-facing copy with an em dash, jargon, permission keys or error codes;
     - date-only strings read in local time;
   - not to report style that Prettier or ESLint catch, and to verify each finding in the code
     before reporting it.
   - If the PR description names a paired backend PR, pass that number so the contract is checked
     against it (`gh pr diff <n> -R elecbits-automation-2026/elecbits-hr-backend`).
2. Relay its findings most severe first, each with the file, line and failure scenario, then a
   short verdict. Don't add findings it did not verify.

## Don't

- Post comments on the PR unless the user asks.
- Fix anything during the review. Offer to fix after the findings are read.
