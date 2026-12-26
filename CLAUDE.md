## Stack

- Electron, built with electron-vite (Vite)
- React 19, TypeScript 5 (strict)
- Tailwind CSS 4, configured in CSS (no `tailwind.config.*`), through `@tailwindcss/vite`
- SQLite through `node:sqlite`
- Biome 2 for linting and formatting (no ESLint or Prettier)
- pnpm 10

`../business-finder-web` is the original web app. Read it to port code; never change it.

## Commands

| Command | Description |
|---|---|
| `pnpm dev` | Run the app with hot reload |
| `pnpm build` | Type check and build into `out/` |
| `pnpm start` | Run the built app |
| `pnpm dist:win` / `pnpm dist:linux` | Package into `dist/` |
| `pnpm lint` | Biome check |
| `pnpm format` | Biome format with write |
| `pnpm generate:icon-types` | Regenerate the icon map after editing `consts/icons.tsx` (requires Python) |

Run `pnpm lint` and `pnpm build` to verify changes. There is no test suite.

## Git workflow

- Merge feature branches into `main` with a merge commit (`git merge --no-ff`), never a fast-forward.
- Write a new message for the merge commit that describes the branch's full implementation.

## Architecture

```
src/
  main/       Electron main process: window, ipc.ts, sources/, audit/, storage/
  preload/    The typed API the screen can call (`window.api`)
  renderer/   The screen: index.html, app.tsx, styles/, and later components/, hooks/, consts/, utils/
  shared/     Used by both sides: types/, scoring/, categories.ts
```

- Linux must stay easy to build: no native modules and no system-specific features.
- The screen never gets direct access to Node. Add a named function to `DesktopApi`, expose it in the preload
  and validate its arguments in the main process.
- Keep runtime libraries in `devDependencies`: everything is bundled into `out/`, and no `node_modules` ship.

## Conventions

- Import through the path aliases: `@components`, `@consts`, `@hooks`, `@utils`, `@types`, `@main/*`,
  `@shared/*`. They are declared in `electron.vite.config.ts` and `tsconfig.base.json`.
- Folders use barrel files (`index.ts`).
- Merge conditional or overridable classes with `cn()` from `@utils`; never concatenate class strings.
- Icons are components in `renderer/consts/icons.tsx`. `renderer/components/icons.tsx` is generated from it: never edit it by hand.
- Theme and utilities live in `src/renderer/styles/globals.css`.

## Code style

- 2 spaces, 110 columns, single quotes (JSX too), no semicolons, no trailing commas, no parentheses around a
  single arrow parameter. Biome sorts imports.
- Components are arrow functions with named exports and a local `interface Props`, in kebab-case files.
- Page sections live one per file in `components/pages/<page>/`, with a `Section` suffix on the component.
