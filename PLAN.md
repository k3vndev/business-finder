# Business Finder: build plan

## 1. Goal

A personal desktop app that finds potential **website redesign** clients, ranks them, and helps contact and track them. It automates as much as is practical; **you always press send**.

- **First market:** Barranquilla, Colombia
- **First offer:** redesigns (businesses without a website go to a separate "New website" list)
- **User:** only you
- **Platforms:** desktop only, Windows first and Linux with minimal changes. No phone version

The desktop app was built here from the earlier Next.js web app, which stays in `../business-finder-web`. [MIGRATION.md](MIGRATION.md) covers the move.

## 2. What we know so far

Test runs of `find_businesses.py` against OpenStreetMap, Barranquilla:

| Category | Results | With website |
|---|---|---|
| Restaurants | 177 | 15 (about 11 look like their own site) |
| Dentists | 7 | 0 |

A count across more categories (named businesses only):

| Category | Results | With website listed |
|---|---|---|
| Schools | 243 | 15 |
| Hotels | 55 | 10 |
| Clinics | 38 | 9 |
| Colleges | 21 | 4 |
| Car dealers | 25 | 3 |
| Laboratories | 6 | 3 |
| Car repair | 12 | 2 |
| Furniture shops | 6 | 2 |
| Gyms | 8 | 2 |

A listed link is not always the business's own site, and nobody has opened these yet.

OpenStreetMap is enough to build and test with, but too thin to supply redesign leads long term. Google Places is planned for that.

## 3. Stack

| Part | Choice |
|---|---|
| App | Electron, built with electron-vite |
| Interface | React, TypeScript, Tailwind CSS |
| Storage | SQLite on your computer (`node:sqlite`) |
| Secrets | Electron `safeStorage` |
| Packaging | electron-builder: Windows installer, Linux AppImage and deb |
| Business data | OpenStreetMap now (Nominatim + Overpass), Google Places later |
| Speed and mobile checks | Google PageSpeed Insights API |
| LLM | OpenAI API |

## 4. Architecture

```
Screen (table, filters, statuses)
   |  preload: a small typed API over IPC
Main process
   |-- sources/   find businesses     (osm, later googlePlaces)
   |-- audit/     check websites
   |-- llm/       assess and draft    (openai)
   |-- storage/   save leads          (SQLite)

shared/
   |-- scoring/   rank leads          (pure rules, no network)
```

### Replaceable pieces

Every search source returns the same shape, so changing source does not touch the screen or the ranking.

```ts
type Business = {
  id: string;            // "osm:node/123"
  source: "osm" | "google";
  name: string;
  category: string;
  website?: string;
  social?: string;
  phone?: string;
  email?: string;
  address?: string;
  mapUrl?: string;
  rating?: number;       // Google only
  reviewCount?: number;  // Google only
};

interface BusinessSource {
  search(city: string, query: string): Promise<Business[]>;
}
```

`storage/` and `llm/` follow the same idea: the rest of the app calls an interface, not a vendor.

### Secrets and security

- There is no login: the app is protected by your computer's user account.
- API keys (PageSpeed now; OpenAI and Google Places later) are typed in Settings and encrypted with `safeStorage`. They are never in git or sent back to the screen.
- The screen has no direct access to Node. It can only call the functions the preload exposes, and the main process validates their arguments.
- Links open in the system's browser, limited to web, phone and email addresses.
- The website checker must refuse local and private network addresses, so it cannot be used to probe other systems.

## 5. Features

### Target categories

Picked for how much a good website matters to the business (booking, enquiries, trust) and for what OpenStreetMap returns:

1. Hotels
2. Clinics, laboratories and dentists
3. Restaurants
4. Private schools and colleges
5. Car dealers and workshops

Next: gyms, beauty, furniture shops. Lawyers and real estate agencies are good fits but barely appear in OpenStreetMap, so they wait for Google Places. Public schools are excluded.

### Search
- City (default Barranquilla), category shortcuts and free keyword
- Keyword matches both OpenStreetMap business types and names

### Results table
- Columns: priority, name, category, reason, phone/WhatsApp, website, status
- Tabs: **Redesign** and **New website**
- Filters: priority, has phone, status; CSV export
- Made for a desktop window

### Website checks
- Loads, HTTPS, mobile viewport
- PageSpeed scores
- Old copyright year, contact form, booking or ordering
- Detects sites that are not the business's own (directories, ordering platforms, social pages)

### Ranking
Label each lead **High / Medium / Low** and show why.

| Factor | Weight | Signals |
|---|---|---|
| Need | 60 | Broken on phones, very slow, clearly outdated, no HTTPS |
| Reachability | 25 | Phone, WhatsApp, email |
| Ability to pay | 15 | Category; later rating and review count |

Prices are set per business and most targets should afford one, so ability to pay weighs least.

Starting thresholds: High 70+, Medium 40 to 69, Low below 40. Chains and rejected businesses are hidden. Adjust the weights after 30 contacts, based on who replied.

### Tracking
Status: new, verified, contacted, replied, won, lost, rejected. Notes, quoted price, contact date and follow-up date. Saved in the local database for good, apart from the 24 hour search cache, and listed on the Saved page. A lead set back to new with nothing written on it is removed.

### Settings
- Data folder: its path and a button to open it, for backups or moving to another computer
- API keys and, later, the LLM model

### LLM (OpenAI)
- Assess a site from its text and PageSpeed screenshot, naming its 2 or 3 clearest problems
- Draft a short WhatsApp or email message in Spanish from those problems
- Turn a phrase such as "talleres de motos" into OpenStreetMap tags
- Flag likely chains

The LLM never supplies business facts and does not set the ranking. The model is chosen in Settings, chosen by comparing drafts and cost on 10 real businesses. Website text is treated as untrusted input.

## 6. Phases

| Phase | Build | Done when |
|---|---|---|
| **1. Search and table** (built) | OSM source, keyword search, table, tabs, CSV export | Searching Barranquilla restaurants shows the list |
| **2. Website checks and ranking** (built) | Audit, PageSpeed, scoring, reasons | Every lead with a site has a priority you agree with on a sample of 10 |
| **Desktop migration** (built) | Electron app, local database, Settings, Windows and Linux packages ([MIGRATION.md](MIGRATION.md)) | The installed Windows app does what the web app does; Linux packaging is configured |
| **3. Tracking** (built) | Statuses, notes, quoted price, follow-up dates, saved leads | A status you set is still there after restarting the app |
| **4. LLM** | Site assessment, Spanish drafts, smart search, "Open in WhatsApp" button | A draft needs only small edits before you send it |
| **5. Google Places** | Second source, source selector, duplicate merging | Clearly more leads with websites than OSM gives |
| **6. Follow-up** | Due follow-ups view, reply-rate summary | You can see who to contact today |

After phase 3, contact 20 to 30 businesses before building further.

## 7. Risks and limits

| Risk | Handling |
|---|---|
| Public Overpass servers are often busy | Try several with short timeouts; cache results |
| One fallback server (`maps.mail.ru`) is run by VK, a Russian company | It only receives the search query; remove it if you prefer |
| PageSpeed is slow | Check a couple of sites at a time and show progress |
| All data lives on one computer | Copy the data folder (Settings) somewhere else from time to time |
| Missing data is not proof (no website listed may be wrong) | Mark as unverified until you check |
| Cold messages may be restricted, and bulk sending can get a WhatsApp number blocked | Manual sending only; check Colombian rules (Ley 1581 de 2012, Ley 2300 de 2023) before phase 4 |
| Google Places costs money and limits what can be stored | Review pricing and terms before phase 5; set a spending alert |

## 8. Decisions made

- Desktop app with local data. No phone version and no sync between computers.
- Linux must stay easy to build: no native modules or system-specific features.
- Categories are prioritised by how much the business benefits from a website.
- Pricing depends on the business, so the app has no price filter.

## 9. Existing prototype

`find_businesses.py` stays as a reference for the OpenStreetMap queries. The app rewrites that logic in TypeScript.
