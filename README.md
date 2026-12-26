# Business Finder

Desktop app that finds businesses that could use a website redesign, or a first website. See
[PLAN.md](PLAN.md). It is being moved from a web app: see [MIGRATION.md](MIGRATION.md).

## Run

1. `pnpm install`
2. `pnpm dev`

## Package

- Windows: `pnpm dist:win`. The installer is written to `dist/`.
- Linux (not tested yet): `pnpm dist:linux`, run on Linux, WSL or a Docker container.

Data is saved in `%APPDATA%\business-finder\data` on Windows and `~/.config/business-finder/data` on Linux.
