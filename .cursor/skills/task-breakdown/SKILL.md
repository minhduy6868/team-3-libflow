---
name: task-breakdown
description: Use only when the user explicitly invokes `/task-breakdown` or explicitly asks to split requirements into tasks. Do not use for ordinary build requests. Splits the requirements of a React + TypeScript app into about 15 tasks for a 3-person team, about 5 per role (Leader, FE, BE), each with its own definition of done and its own files, so the three can work in parallel. Does not write code.
---

# Split it into tasks

Use this skill only when the user explicitly calls `/task-breakdown` or explicitly asks to split requirements into tasks.
If the user simply asks you to build something, do not use this skill; build normally.

A skill for taking requirements and cutting them into tasks **small enough to hand over one per request**, divided by **role** so that three people can build at the same time without touching each other's files.

**Do not write code.** Stop once the task list exists.

## The app and the team

The app is **React + TypeScript (Vite)**. It runs with `npm run dev`. There is no server: data lives in the browser (`localStorage`).

The team has **3 people, one per role**. Each role owns its own files. **A task only touches files of its own role.** This is what keeps the three of them from getting conflicts.

| Role | What they build | Files they own |
|---|---|---|
| **Leader** | The skeleton everyone builds on, the types that are the promise between FE and BE, switching between views, sample data on first start, and the final check | `src/App.tsx`, `src/types.ts`, `docs/api.md`, `README.md` |
| **FE** | What the user sees and clicks: one React component per view or part, showing results and error messages | `src/components/*.tsx`, `src/styles/*.css` |
| **BE** | The data and the rules: saving, reading, checking, calculating. Plain TypeScript, no React | `src/api/*.ts`, `src/store.ts`, `src/rules.ts` |

How the pieces talk (write this into Task 1 so everyone follows it):

- **`src/types.ts` is the promise between FE and BE.** It has the data types (e.g. `Product`, `Order`) and the type of every API function. Both sides import from it. If FE and BE need to change it, they agree first and the Leader changes it
- **FE only calls functions from `src/api/`.** FE never reads `localStorage` or `src/store.ts` directly
- **BE never imports React and never touches the screen.** Every API function is `async` and returns a `Promise`, like a real server would: resolve with the data, or throw an `Error` whose message can be shown to the user (e.g. `"Out of stock"`)
- `docs/api.md` lists every API function in plain words: what it takes, what it returns, which errors it can throw
- No `any`. No libraries other than React, Vite and TypeScript (no router, no state library, no UI kit)

## How to run it

### 1. Read the requirements

Read whatever was handed to you (or `docs/requirements.md` if nothing was). If there are no requirements, **push them to write the requirements first**. Do not start from tasks.

### 2. Cut it into about 15 tasks — about 5 per role

Make **about 5 tasks per role** (about 15 in total; 12–18 is fine, and each role gets 4–6). This number overrides any other number in the user's request (such as "5–10 tasks"), because every member needs several tasks to practice the branch → PR → review → merge cycle more than once.

**Keep each task small**: one task is one PR that a teammate can read in a few minutes and check. If the requirements are too small for about 15 tasks, cut more finely (one view, one rule, one calculation per task) rather than inventing features. If they are still too small, suggest which items from “Out of scope” to bring back in, and ask before adding them.

Cut in this order:

1. **Task 1 (Leader): the skeleton that runs.** `src/types.ts` with every data type and API function type, `docs/api.md`, and `src/App.tsx` with a placeholder for each view and the buttons that switch between them. Also an empty file for every file in the table above, and `src/api/` with every function **returning fake fixed data** that matches the types, so FE can build screens before BE is done. Done when: `npm run dev` shows the views, switching works, and `npm run build` passes
2. **Right after Task 1, each role has a task it can start at once.** FE builds components against the fake API; BE replaces the fake answers with real data and rules **without changing the types in `src/types.ts`**
3. **BE tasks**: saving and reading each kind of data → each rule (one rule per task, including what is refused and its message) → each calculation
4. **FE tasks**: one view or component per task → showing error messages thrown by the API → small interactions (disabled buttons, confirmation)
5. **Leader tasks**: putting a finished FE component into its view in `src/App.tsx`, sample data on first start, changing `src/types.ts` and `docs/api.md` when FE and BE agree to, the README (how to run, the 1 operation to show), and a last task that runs the whole flow and lists what still fails

**The first task must always leave the project in a running state.** Never put a task at the front that builds a part but runs nothing.

### 3. Write the list out

**Keep this shape exactly.**

```markdown
# Task list

Team: Leader / FE / BE (3 people)

## 1. (task name)

- Role: Leader
- What to do: (1–2 lines)
- Done when: (what has to happen, written so it can be checked — see below)
- Files touched: (only files the role owns)
- Depends on: none

## 2. (task name)

- Role: BE
- What to do: ...
- Done when: ...
- Files touched: src/store.ts, src/api/products.ts
- Depends on: 1

...
```

After the list, add a short count: how many tasks each role has.

Unless told otherwise, save it to **`docs/tasks.md`**.

Do **not** write people's names in `docs/tasks.md`. Who does a task is decided on GitHub Issues (several people editing the same file causes conflicts). The role says which kind of person picks it up.

### 4. Tell them the next step

End with this, in the user's language:

- Put `docs/tasks.md` in a PR so the whole team can read it
- After it is merged, turn each task into a GitHub Issue with `/create-issues`
- Each person starts a task of their own role with `/start-task <role>` (e.g. `/start-task FE`), which assigns the Issue to them
- Task 1 (Leader) goes first. As soon as it is merged, FE and BE can start at the same time

## How to write “Done when”

Every task's “Done when” ends with **`npm run build` passes** (this is the type check). Before that, write something you can check with `npm run dev` open in the browser. Not the state of the code.

- **FE and Leader tasks**: what you see on screen

| Good | Weak |
|---|---|
| Press “Add” with an empty name, and “Enter a name” appears in red under the field | Validation is implemented |
| The order list shows the 3 sample orders, newest first | The list view is done |

- **BE tasks**: if there is no screen for it yet, write **what to type into the browser console** (F12 → Console) and what it shows. To call the API from the console, Task 1 exposes it in development only: `if (import.meta.env.DEV) (window as any).api = api` in `src/App.tsx` (the only allowed `any`)

| Good | Weak |
|---|---|
| In the console, `api.order("p1", 99).catch(e => console.log(e.message))` prints `Out of stock` | The stock check works |
| After `api.addProduct({name: "Tea", price: 120})` and a reload, `api.listProducts().then(console.log)` still includes Tea | Data is saved |

If you cannot write a “Done when” for a task, **the task was cut badly**. Cut it again.

## Keeping tasks independent

- Write every dependency in “Depends on”. Keep chains short so the three roles can work at the same time
- **Two tasks must not touch the same part of the same file.** If two tasks of the same role would, merge them or split the file (one component per file, one API file per kind of data)
- A task never touches another role's files. If it needs a change there (e.g. FE needs a new API function or a new type), make that change a separate task for the owning role, and say so in “Depends on”

## Out of scope for this skill

- Writing code, or implementing anything
- Far fewer than about 5 tasks per role, or a role with no task it can start right after Task 1
- A task that touches another role's files
- Creating Issues (that is `/create-issues`), or assigning Issues to people
- Leaving out “Role”, “Done when”, or “Depends on”
- Adding tasks that are not in the requirements, a server, or new libraries
