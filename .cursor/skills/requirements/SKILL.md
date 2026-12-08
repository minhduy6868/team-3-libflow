---
name: requirements
description: Use only when the user explicitly invokes `/requirements` or explicitly asks to write a requirements document. Do not use for ordinary build requests. Interviews a 3-person team (Leader, FE, BE) about the app they were given and turns it into a requirements document — what it does, data, rules, screens, interactions, and what is out of scope — big enough to split into about 15 tasks. Does not write code.
---

# Write the requirements

Use this skill only when the user explicitly calls `/requirements` or explicitly asks for a requirements document.
If the user simply asks you to build something, do not use this skill; build normally.

A skill for interviewing a team about what they want to build and turning it into **requirements in a shape you can hand to an AI**.

The team has **3 people: Leader, FE (screens), BE (data and rules)**. The requirements must be big enough to split into **about 15 tasks, about 5 per role**. A one-screen toy is too small: there has to be real data with rules for BE, and several views for FE.

**Do not write code.** Do not start implementing until the requirements are settled.

## Fixed premises (every theme)

Write these into the requirements as they are. Do not ask about them.

- React + TypeScript (Vite). It runs with `npm run dev` and opens in the browser
- No server and no database. Data is kept only in the browser with `localStorage`
- **2–3 views** switched by buttons or tabs inside the app (no login, no router library)
- No libraries other than what the template already has (React, Vite, TypeScript)
- One user at a time on one computer

## How to run it

### 1. Ask everything at once (one round only)

Do not dribble the questions out. **Ask these five together, in one message.**

```
1. What are you building, and for whom (one sentence)?
2. What has to work before you would call it done (6–10 things)?
3. What data does it keep? (2–3 kinds, e.g. products and orders; what each one has)
4. What rules does it follow that an AI would not guess? (at least 3, with numbers:
   limits, prices, states, what is refused)
5. What are the 2–3 views, what is on each, and what is deliberately NOT built this time?
```

If the answers are thin, you get **one follow-up round at most**. After that, fill the gaps yourself and confirm.

### 2. Fill the gaps

Where an answer is thin, **propose something and ask “is this right?”** Do not make them design it from nothing.

Check that the requirements contain all of these. If one is missing, propose it:

- **2–3 kinds of data**, and at least one link between them (e.g. an order points to a product)
- **Something whose state changes** (e.g. stock goes down, an order goes from “new” to “done”)
- **At least 3 project-specific rules with numbers**, including at least one thing that is **refused** with a message (e.g. “cannot order more than the stock: show ‘Out of stock’”)
- **Something that is calculated** from the data (a total, a count, a ranking)
- **2–3 views**

Above all, **do not move on while “Out of scope” is empty**. If it is empty, name three things that people commonly leave out for this kind of project and let them pick.

> Example: login / several users / a real server / printing / external libraries / undo / export to a file

### 3. Write the requirements out

**Keep this shape exactly.**

```markdown
# Requirements — (what you are building)

## What it does

- (bullets, 6–10 of them)

## Data

- (kind of data): (what it has, e.g. name, price, stock)
- (kind of data): (what it has, and which other data it points to)
- Saved in `localStorage`. Reloading the page keeps it

## Rules

- (one rule per line, with numbers. Include what is refused and the message shown)

## Views

- (view name): (what is visible / what can be clicked)
- (view name): ...

## Interactions

- (what happens when the user does something)
- (also write down what does nothing, and what is not allowed)

## Out of scope

- (what you are not building this time)

## Premises

- React + TypeScript (Vite). Runs with `npm run dev`
- No server. Data only in the browser (`localStorage`)
- No libraries other than React, Vite and TypeScript
```

Unless told otherwise, save it to **`docs/requirements.md`**.

### 4. Confirm

Once it is written, check **just these three points** out loud.

- Does “Rules” contain **at least 3 rules specific to this project that an AI would not guess on its own**, with numbers?
- Is there enough for about 15 tasks: 2–3 kinds of data, 2–3 views, something refused, something calculated?
- Is there at least one item under “Out of scope”?

## Rules for writing it

| Write it like this | Not like this |
|---|---|
| If stock is 0, the “Buy” button is grey and does nothing | Handle out-of-stock properly |
| One order can have at most 5 items | Limit big orders |
| The total shows the sum of price × quantity, with tax 10% added | Show the price |

- **Put numbers in** (how many, how much, how many seconds)
- **One idea per line**
- Do not write implementation (library names, function names). Write **what happens**, not how

## When a requirement arrives later

If someone says “oh, and also this”, **do not go and edit the code**. Add one line to the right section of the requirements file first, then ask for the implementation.

## Out of scope for this skill

- Writing code, or creating files other than the requirements file
- Going back and forth with questions (two rounds total, maximum)
- Growing the requirements on your own (never add a feature nobody asked for)
- Adding a server, login, or libraries the template does not have
