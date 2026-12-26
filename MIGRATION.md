# Business Finder: migration to Electron

Turns the Next.js web app into a desktop app with local storage. [PLAN.md](PLAN.md) describes the product; this
file covers only the move. Delete it once the migration is merged.

The app is a new project in this folder. The web app stays in `../business-finder-web`, **read only**: code is
copied from it, never changed or removed there.

## 1. Scope

- **Personal use, desktop only.** No phone layout work, no sync, no accounts.
- **Windows first, Linux with minimal changes:** same code, no platform branches in features, no native modules.
- **Local data** in one folder, reachable from Settings so it can be copied to another computer.
- **Same features as today** (phases 1 and 2), plus Settings. Tracking (phase 3) is built after the move, so it is
  written only once.

## 2. Stack

| Part | Choice | Notes |
|---|---|---|
| Shell | Electron | Runs today's Node code in the main process |
| Build | electron-vite (Vite) | Builds main, preload and renderer |
| UI | React 19, TypeScript, Tailwind 4 (`@tailwindcss/vite`) | Components are reused |
| Database | SQLite through `node:sqlite`, built into Electron's Node | Nothing to compile per system |
| Secrets | Electron `safeStorage` | Encrypted with the operating system |
| Packaging | electron-builder | Windows installer (NSIS); Linux AppImage and deb, x64 |
| Fonts | `@fontsource-variable/geist`, `@fontsource-variable/plus-jakarta-sans` | Bundled, replacing `next/font` |
| Lint and format | Biome | Drop its `next` domain |

`node:sqlite` replaces the earlier idea of `better-sqlite3` with Drizzle: a native module has to be rebuilt for
each system, and the schema is small enough for plain SQL. It is a recent Node API, so stage M1 checks it inside
a packaged app before anything depends on it. If it fails, use `better-sqlite3` behind the same `storage/`
interface.

## 3. Target layout

```
src/
  main/       window, IPC handlers, settings
    sources/  audit/  storage/        moved from src/, run only here
  preload/    the typed API the screen can call
  renderer/   index.html, app, components/, hooks/, consts/, utils/, CSS
  shared/     types/, scoring/        used by both sides
```

The aliases (`@components`, `@consts`, `@hooks`, `@utils`, `@types`) stay, pointing at the new folders.
`scoring/` is shared because the screen ranks leads itself.

## 4. What happens to each part

| In the web app | In this project |
|---|---|
| `app/api/search`, `app/api/audit` | IPC handlers `search` and `audit` |
| `fetch('/api/…')` in `leads.tsx` and `use-audits.ts` | `window.api.search()`, `window.api.audit()` |
| `sources/`, `audit/`, `scoring/`, `types/` | Moved, logic unchanged |
| `audit/pagespeed.ts` reads `PAGESPEED_API_KEY` | Reads the key saved in Settings |
| `storage/file.ts`, `storage/netlify.ts` | `storage/sqlite.ts` |
| `app/layout.tsx`, `app/page.tsx` | `renderer/index.html`, `renderer/app.tsx` |
| `auth/`, `proxy.ts`, login page, login and logout routes, "Log out" | Not copied |
| `next`, `@netlify/blobs`, `netlify.toml`, `next.config.ts`, `APP_PIN`, `SESSION_SECRET`, `STORAGE` | Not copied |
| `py/generate_icons.py`, `tsconfig.json`, `biome.json`, `CLAUDE.md`, `README.md` | Rewritten or adapted for this project |

No data has to be moved: what is saved today is only cache (cities, searches, website checks) and login attempts.

## 5. Design

### Security

The app shows text and links that anyone can write into OpenStreetMap, so:

- The window uses `contextIsolation` and `sandbox`, without `nodeIntegration`, and has a strict Content Security
  Policy.
- The preload exposes named functions only, never `ipcRenderer` itself. The main process validates every
  argument, with the same limits the API routes apply today.
- The window never navigates away. Links open in the system's browser, and only `https:`, `http:`, `tel:` and
  `mailto:` are allowed.
- `safe-fetch.ts` keeps refusing local and private addresses.

### Errors over IPC

Error classes do not survive IPC, so handlers return `{ ok: true, data }` or `{ ok: false, error }`, where
`error` is a message safe to show.

### Data

```
<userData>/data/          Windows: %APPDATA%\business-finder\data
  business-finder.db      Linux:   ~/.config/business-finder/data
  settings.json
```

- Electron keeps its own caches in `<userData>`, so ours go in `data/`: that folder is all you need to copy.
- The database has a `cache` table (`key`, `value` as JSON, `saved_at`), enough for the current `Storage`
  interface. Phase 3 adds its own tables.
- `PRAGMA user_version` numbers the schema; pending changes run at startup.
- Only one instance of the app can be open.

### Settings

A new screen, opened from the header:

- **Data folder:** shows the path, with **Open folder** (`shell.openPath`).
- **PageSpeed key:** save, replace or remove. It is never sent back to the screen.
- **Version** of the app.

**Moving to another computer:** close the app, copy `data/`, install the app there, open it once and close it,
replace its `data/` with yours. Saved keys are tied to the old system, so type them again.

On Linux, `safeStorage` needs GNOME Keyring or KWallet. Without one it barely protects the key
(`getSelectedStorageBackend()` returns `basic_text`), so Settings shows a warning.

## 6. Stages

Work on a `feat/desktop-electron` branch, merged into `main` with `--no-ff`.

| Stage | Build | Done when |
|---|---|---|
| **M1. Shell** | electron-vite, window, Tailwind, fonts, electron-builder, a `node:sqlite` check | A packaged app opens on Windows and can write to the database |
| **M2. Main process** | Move sources, audit and scoring; SQLite storage; IPC and preload | Search and website checks work from the developer console, and survive a restart |
| **M3. Screen** | Port the table, tabs, filters and CSV export; external links | Searching Barranquilla restaurants gives the same results and priorities as the web app |
| **M4. Settings** | Data folder, PageSpeed key, Linux warning | Copying `data/` to a clean install shows the same saved searches |
| **M5. Release** | Windows installer, Linux packaging config, icon, update docs | `pnpm lint` and `pnpm build` pass, and the installed Windows app works |

The web app can be run from its own folder to compare results.

**M1 to M5 are built** and checked on Windows, M5 with the installed app. The Linux
packages have not been built.

## 7. Building for Linux

Linux is prepared but **not tested**: there is no Linux system available now. It does not block any stage.

- `pnpm dist:win` on Windows; `pnpm dist:linux` on Linux, WSL or a Docker container.
- With no native modules, the Linux build needs no extra compile step.
- Some distributions need FUSE 2 to run an AppImage; the deb package avoids that.
- The repository has no remote. If it gets one on GitHub, an Actions workflow can build both systems.

## 8. Risks

| Risk | Handling |
|---|---|
| `node:sqlite` changes between Electron versions | Pin Electron; keep SQL behind `storage/` |
| Electron needs regular security updates | Update it every couple of months |
| Linux problems show up only on first use | Keep the code portable; test when a Linux system is available. Ubuntu 24.04 and later can block the sandbox of an AppImage, so try the deb there |
| Unsigned Windows installer triggers SmartScreen | Accept it for personal use |
| Losing the computer loses the data | Copy `data/` somewhere else from time to time |

## 9. Outside the migration

The web app and its Netlify site stay as they are.
