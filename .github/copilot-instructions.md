# Copilot Instructions — ll-todo-app

A small todo app built with **Next.js 15 (App Router)**, **React 19**, **TypeScript (strict)**, **Zustand 5**, and **Tailwind CSS 3**. Bun is the package manager, dev runtime, and test runner.

## Commands

- Install: `bun install`
- Dev server: `bun run dev`
- Build: `bun run build`
- Lint: `bun run lint`
- Tests: `bun test` (uses `bun:test`, not Jest/Vitest)

Run lint, `bun test`, and a type check (`bunx tsc --noEmit`) before considering a change done.

## Architecture

```
app/
  layout.tsx            Root layout; wraps the app in TodoStoreProvider
  page.tsx              Server component composing AddTodoForm + TodoList
  components/           Client UI components (named exports, "use client")
  lib/
    types/todo.ts       Todo and FilterType types
    logic/todoLogic.ts  Pure functions: generateId, addTodo, deleteTodo, toggleTodo
    store/todoStore.ts  createTodoStore() factory (Zustand) delegating to logic
    store/StoreProvider.tsx  Context provider + useTodoStore selector hook
tests/
  logic/                Unit tests for pure logic
  store/                Store tests using createTodoStore()
```

Layering rules:

1. **Business logic lives in `app/lib/logic/` as pure, immutable functions** (take a `Todo[]`, return a new `Todo[]`). Never mutate inputs.
2. **The store only wires state to logic.** Store actions call the logic functions via `set((state) => ...)`; do not put business rules in the store or components.
3. **Components read state through `useTodoStore(selector)`** from `StoreProvider.tsx`. Select the narrowest slice needed (e.g. `(state) => state.addTodo`), never the whole store.
4. **The store is created per provider** via `createTodoStore()` (no global singleton), so tests and SSR stay isolated. Keep it that way.

## Conventions

- Import with the `@/` alias (maps to the repo root), e.g. `@/app/lib/logic/todoLogic`.
- Use `import type` / `type` imports for type-only imports.
- Components: named function exports, props typed with an interface (`TodoItemProps`). Add `"use client"` only to components that use hooks, state, or event handlers. Keep `page.tsx` and `layout.tsx` as server components.
- Style with Tailwind utility classes only, using the theme tokens in `tailwind.config.ts` (`bg-background`, `text-foreground`, `border-border`, `text-muted`). Avoid hard-coded hex colors and custom CSS unless necessary. Keep the existing minimal black/white look.
- Strict TypeScript: no `any`, no non-null assertions without justification, no `@ts-ignore`.
- Keep JSDoc on exported logic functions (`@param` / `@returns`). Do not add comments that only restate the code.
- Todos are identified by `id`; always key lists with `todo.id`.
- Prefer `slice`/`substring` over deprecated `substr`.

## Testing

- Use `describe` / `test` / `expect` from `bun:test`. Test files go in `tests/<area>/<name>.test.ts`.
- Every change to `todoLogic.ts` or `todoStore.ts` needs tests covering: the happy path, immutability (original array unchanged), empty or whitespace-only input, and unknown ids (no-op).
- Create a fresh store with `createTodoStore()` in each test; do not share state between tests.
- Test logic and store behavior directly; do not add UI tests unless a test setup for them is introduced.

## Code review guidelines

When reviewing a pull request, check the following, roughly in priority order. Comment on issues that matter; skip pure style nitpicks that ESLint or Prettier would handle.

### 1. Correctness
- Does the change do what the PR describes? Are edge cases handled (empty list, blank text, nonexistent id, duplicate adds)?
- Are logic functions still pure and non-mutating? Flag `push`, `splice`, `sort` in place, or direct property assignment on state.
- Are Zustand updates done via `set` with a functional updater when they depend on prior state?

### 2. Architecture and layering
- Business rules belong in `lib/logic`, state wiring in `lib/store`, presentation in `components`. Flag logic leaking into components or the store.
- Components must use `useTodoStore` with a selector. Flag subscribing to the whole store, or importing a store instance directly.
- Flag introducing a global/singleton store or module-level mutable state.

### 3. React and Next.js
- `"use client"` is present only where needed and not added to server components such as `page.tsx` and `layout.tsx`.
- Hooks follow the rules of hooks; there are no unnecessary `useEffect` calls for derived state.
- Lists have stable `key`s (`todo.id`, never the array index).
- Forms and inputs remain accessible: labels or `aria-label` for inputs without visible text, and keyboard-operable controls.
- No hydration risks (e.g. using `Date.now()` or `Math.random()` during render).

### 4. TypeScript
- No `any`, unsafe casts, or suppression comments. Public function signatures and props are explicitly typed.
- New shared types go in `app/lib/types/`.

### 5. Tests
- New or changed behavior has tests in `tests/`. Tests would fail without the change and assert behavior, not implementation details.
- Existing tests are not weakened or deleted to make a change pass.

### 6. Dependencies and config
- New dependencies are justified, minimal, and added through `bun add` (so `bun.lock` is updated). Don't commit `package-lock.json` or `yarn.lock`.
- No secrets, tokens, or `.env` files in the diff.
- Be aware of known mismatches in `package.json` (React 19 vs `@types/react` 18). Don't make them worse.

### 7. Security and performance
- No `dangerouslySetInnerHTML` with user-provided todo text; todo text must render as plain text.
- No unnecessary re-renders from broad store selectors or inline object/array selectors that return new references each render.

### How to write review comments
- Be specific and actionable: reference the file and line, explain the problem, and suggest a fix or code snippet.
- Label severity: **blocking** (bug, broken layering, missing tests for new logic), **suggestion** (worthwhile improvement), **nit** (optional polish).
- Prefer asking a question when intent is unclear rather than assuming a bug.
- Acknowledge good patterns briefly; don't pad reviews with praise or restate the diff.
- Don't request unrelated refactors or fixes for pre-existing issues outside the scope of the PR.

### PR checklist
- [ ] `bun run lint` passes
- [ ] `bunx tsc --noEmit` passes
- [ ] `bun test` passes
- [ ] `bun run build` succeeds for changes that affect routing, layouts, or config
- [ ] Logic changes are covered by tests
- [ ] No unrelated changes or leftover debug code
