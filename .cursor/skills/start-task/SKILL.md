---
name: start-task
description: Use only when the user explicitly invokes `/start-task` (optionally with a role, e.g. `/start-task FE`, or an Issue number, e.g. `/start-task 5`) or explicitly asks to start a task from a GitHub Issue. Picks an unassigned Issue, assigns it to the user, creates a fresh branch from the latest main, and shows what to do. Does not write code.
---

# Start a task

Use this skill only when the user explicitly calls `/start-task` or explicitly asks to start a task from an Issue.

A skill for **starting one task without clashing with teammates**: it claims the Issue (assigns it to the user) before any work begins, so two people never build the same thing.

**Do not write code.** Stop once the branch is ready and the task is shown.

## How to run it

### 1. Check that GitHub CLI works

Run `gh auth status`.

If it fails, **stop** and tell the user to do it by hand instead:

1. Open the Issue on GitHub → right side **Assignees** → choose yourself
2. In Cursor: switch to `main` → **Sync Changes** → bottom-left branch name → **Create new branch...** → `feature/<issue number>-<short name>`

### 2. Make sure nothing is left unsaved

Run `git status --porcelain`.

If there are uncommitted changes, **stop** and ask the user what to do with them (commit them on their current branch, or discard them). Do not stash, reset, or discard anything on your own.

### 3. Get the latest main

```bash
git switch main
git pull
npm install
```

`npm install` brings in what teammates added to `package.json`. If it fails, show the error and stop. If `npm` is not found, tell them to install Node.js 22 or later from https://nodejs.org and open the terminal again.

### 4. Pick the Issue

If the user gave a number (`/start-task 5`), use it and go to step 5.

The team has three roles: **Leader, FE, BE**. Each Issue title has its role, e.g. `Task 4 [FE]: Product list view`. If the user gave a role (`/start-task FE`), use it. If not, ask which role they have.

List the open Issues and show **who has what**:

```bash
gh issue list --state open --json number,title,assignees,body
```

Show the Issues **of the user's role** in two groups:

- **Free** (no assignee) — these can be started
- **Taken** (with the assignee's name) — these cannot

For each free Issue, read “Depends on” in the body. If a task it depends on is still open, mark it **waiting for #<number>** and suggest a free Issue that is not waiting, if there is one.

Ask which free Issue to start. If there are no free Issues of their role, say so, show how many free Issues the other roles have, and stop. Do not pick another role's Issue for them.

If the user picks an Issue of **another role**, tell them each role owns its own files (another role's task means touching a teammate's files), and ask them to agree with that teammate first. Go on only if they confirm.

**Task 1 (Leader) goes first.** If the Issue for Task 1 is still open and the user picks a different one, tell them the other tasks are built on top of Task 1 and ask them to confirm.

### 5. Claim it

Check the Issue once more right before claiming it:

```bash
gh issue view <number> --json number,title,assignees,body,state
```

- If it is **closed**, stop and say so.
- If **someone else is already assigned**, stop. Say who has it and suggest a free Issue instead. **Never add yourself to an Issue someone else has.**

Then assign it to the user:

```bash
gh issue edit <number> --add-assignee "@me"
```

Check again with `gh issue view <number> --json assignees`. If there are now **two or more assignees** (a teammate claimed it at the same moment), stop and tell the user to agree with that teammate on who takes it.

### 6. Create the branch

```bash
git switch -c feature/<number>-<short-name>
```

`<short-name>` is 2–4 lowercase English words from the Issue title joined with hyphens (e.g. `feature/5-seat-selection`).

### 7. Show what to do next

Show, in the user's language:

1. **The Issue**: number, title, role, "what to do", "done when" and "files touched" from the body. Remind them to change **only the files listed** (they belong to their role)
2. **What to send next**: open a **new chat** and send only the "what to do" part. The "done when" and "do not change other features" are already covered by the team rules (`.cursor/rules/`)
3. **How to check**: `npm run dev`, open the address it shows, and check each "done when". Then stop it and run `npm run build`: it must pass (this is the type check)
4. **When opening the PR**: write `Closes #<number>` in the PR description. The Issue closes automatically when the PR is merged into main. A teammate (not you) reads it, checks it the same way on the branch, and merges

Then stop.

## Out of scope for this skill

- Writing code, or implementing the task
- Assigning an Issue that someone else already has, or removing another person's assignment
- Discarding, stashing, or resetting uncommitted changes
- Creating Issues (that is `/create-issues`)
- Pushing, opening a PR, or merging
