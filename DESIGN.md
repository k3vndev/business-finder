# Business Finder: visual style

The new look, taken from a reference screenshot of a finance dashboard (dark, high contrast, pill shapes, one
violet accent). We borrow its style only, not its name, logo or content.

## 1. Principles

- **Black canvas.** Content sits directly on the background; boxes and borders are the exception.
- **One accent.** Violet marks data and high priority; yellow and orange are only for medium and low priority. White marks the active choice and the main action.
- **Pills and circles.** Every control is fully rounded.
- **Big numbers, quiet labels.** Size and brightness create the hierarchy, not heavy weights.
- **Flat.** No shadows, no gradients on controls.
- **Dark only.** The light theme is removed.

## 2. Colors

Sampled from the reference; text and danger colors are estimates or additions.

| Token | Value | Use |
|---|---|---|
| `--background` | `#010101` | Window |
| `--surface` | `#1f1f1f` | Inactive pills, inputs, icon buttons, segmented track |
| `--surface-raised` | `#2c2c2c` | Active segment, hover, small tags |
| `--line` | `#1e1e1e` | Thin dividers between rows and columns |
| `--foreground` | `#ffffff` | Titles, numbers, main text |
| `--muted` | `#8c8c8c` | Labels and secondary text |
| `--primary` | `#ffffff` | Active navigation and main buttons |
| `--primary-foreground` | `#010101` | Text on white |
| `--accent` | `#723cea` | App mark, selection |
| `--accent-bright` | `#8f5eec` | High priority (brightest on black), chart bars, focus ring |
| `--accent-dim` | `#512d94` | Secondary bars |
| `--accent-faint` | `#342952` | Empty bars |
| `--medium` | `#facc15` | Medium priority |
| `--low` | `#fb923c` | Low priority |
| `--info` | `#1fa7e0` | Small positive figures |
| `--danger` | `#f87171` | Errors (not in the reference) |

Violet is a fill, not a text color on black: links are white and underline on hover.

## 3. Typography

**DM Sans** (`@fontsource-variable/dm-sans`), the closest free match by eye. It replaces Geist and Plus Jakarta
Sans.

| Role | Size | Weight |
|---|---|---|
| Page title | 30px | 400, with the second part in `--muted` |
| Key figure | 32px | 600 |
| Section value | 16px | 500 |
| Body and table | 14px | 400 |
| Labels, tags, captions | 12px | 400, `--muted` |

Numbers use `tabular-nums`.

## 4. Shape and spacing

- Controls: `rounded-full`, 40px high (32px for small ones).
- Icon buttons: 40px circles on `--surface`.
- Containers, only where needed: 16px radius, no border.
- Window padding 24px; 32px between blocks, 8px between pills.
- Dividers: 1px solid `--line`. A dashed line is kept for reference marks.

## 5. Components

| Component | Style |
|---|---|
| Header | App mark and name on the left, centered pill navigation (**Search**, **Settings**), no bottom border |
| Navigation pill | Inactive `--surface` with `--muted` text; active white with black text |
| Segmented control | `--surface` track, active segment `--surface-raised`: used for the Redesign / New website tabs |
| Main button | White pill with black text (Search, Save) |
| Secondary button | `--surface` pill with white text (Export CSV, Remove) |
| Input, select | `--surface` pill, no border, `--muted` placeholder |
| Category chip | `--surface` pill; selected white with black text |
| Table | No outer box. Muted header, rows split by `--line`, roomy cells |
| Priority | A tinted tag with a dot: violet (`--accent-bright`) high, yellow (`--medium`) medium, orange (`--low`) low, always with its word. The summary ticks use the same colors |
| Summary | Above the table, described below |

### Summary and charts

The app's version of the reference's chart. It counts the current tab before the table's filters, and never
shows invented figures.

| Chart | Question it answers | Shown |
|---|---|---|
| Total | How many leads are in this list? | Always |
| Priority figures over tick bars | Where to start? Choosing one filters the table | Unless every lead has the same priority |
| How to reach them | WhatsApp mobile, other phone, email only or nothing | Always; each lead counts once |
| What is wrong with their sites | Which problem is most common, to shape the offer | Redesign tab; a site can have several |

Bars are one color and every row is named and numbered, so nothing depends on telling shades apart.

The table has four columns (priority, business, reason, contact and website). In Reason, notes about missing
information are muted so real problems stand out.

## 6. Icons and motion

- Outline icons, 1.8px stroke, as in `consts/icons.tsx`.
- Color transitions of 150ms. Nothing else moves, and reduced-motion settings are respected.

## 7. Accessibility

- Text keeps at least 4.5:1 contrast.
- Keyboard focus is a 2px `--accent-bright` outline.
- Priority is never shown by color alone.

## 8. Window

Designed for 1200×800 and usable at the 800px minimum, where the header wraps and the table scrolls sideways.
The app icon changes to the new violet.
