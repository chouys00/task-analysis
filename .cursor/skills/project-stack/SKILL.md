---
name: project-stack
description: >-
  Applies this repository's TypeScript/React/Node conventions: pnpm, functional
  components with hooks, Zustand or React Context for state, ESLint/Prettier, and
  Conventional Commits with Traditional Chinese descriptions. Use when editing
  frontend or Node code, choosing libraries, or writing commit messages in this
  project; also when the user mentions React, Next.js, Vite, pnpm, Zustand, or
  繁體中文 commits.
---

# Project stack

## Stack

- **Language**: TypeScript / JavaScript only (unless the user asks otherwise).
- **Frontend**: React (Next.js or Vite + React).
- **Runtime**: Node.js for tooling and backend when applicable.
- **Package manager**: **pnpm** (do not default to npm or yarn for new work).
- **State**: **Zustand** or **React Context**, depending on complexity.
- **Components**: Functional components and hooks only.

## Code style

- ES6+ syntax; match existing project ESLint and Prettier when config files exist.
- If ESLint/Prettier are not yet added, follow typical React + TypeScript defaults and add configs when the app scaffold exists.

## Commits

- Format: `type(scope): 描述`
- **Description** (the part after the colon): use **Traditional Chinese (Taiwan)**.
- Examples of `type`: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, etc.

## Progressive disclosure

- If conventions grow (folder layout, naming, API patterns), add a sibling file such as `reference.md` in this skill folder and link it from here—keep `SKILL.md` concise.
