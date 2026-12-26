# Business Finder

Desktop app that finds businesses that could use a website redesign, or a first website. See
[PLAN.md](PLAN.md).

## Run from source

1. `pnpm install`
2. `pnpm dev`

## Install on Windows

1. `pnpm dist:win`
2. Run `dist/business-finder-setup-<version>.exe`. It is not signed, so SmartScreen warns first: choose
   "More info", then "Run anyway".

To update, build a newer version and run its installer. Your data stays.

## Linux (not tested)

On Linux, WSL or a Docker container:

1. `pnpm install`
2. `pnpm dist:linux`, which writes an AppImage and a deb to `dist/`.

Some distributions need FUSE 2 to run an AppImage; the deb avoids that.

## Build on GitHub

The **Build** workflow makes the Windows installer and the Linux packages. Run it from the Actions tab, or push
a tag such as `v0.1.0`, then download the files from the run.

## Tracking leads

Set a status on any result, and add notes, a quoted price or a follow-up date with "Add details". Tracked
leads are kept on the Saved page. Rejected ones are hidden unless you filter by that status.

## PageSpeed key

Website speed is measured with Google PageSpeed Insights. Get a free API key from the Google Cloud console and
save it in Settings.

## Your data

Saved in `%APPDATA%\business-finder\data` on Windows and `~/.config/business-finder/data` on Linux. Settings
has a button that opens the folder.

To move to another computer: close the app, copy `data/`, install and open the app there once, close it, and
replace its `data/` with yours. Type the PageSpeed key again, since it is encrypted for the old system.

## Icon

`build/icon.png` is drawn by `python py/generate_app_icon.py` (needs Pillow).
