# Overview
Sleeppo is a sleep-logging web app.  
Designed with the intention of logging my sleeps to keep track of sleep quality.  
In an effort to improve sleep quality.  

Core features:
- log sleep records, including rate quality of sleep
- edit sleep records
- always display sleep records for the past 7 days

- refer to `references/ui.md` for UI decisions and components

## Stack
- Next.js 16 (App Router), React 19, TypeScript, Tailwind v4.
- shadcn/ui, **Base UI registry** (`https://ui.shadcn.com/docs/components/base/...`), not the Radix
  default. Base UI composes via the `render` prop, which is what the dialog tree below assumes.
- SQLite via `better-sqlite3`, raw SQL, no ORM.

## Pages

### Home Page

Navigating to the Analytics page:
- clicking on `goToAnalyticsPageButton` does nothing. The button is clickable but there is no event handler that will route the user to any page.

Navigating to the Logs page:
- clicking on `goToLogsPageButton` routes the user to the Logs page.

### Analytics Page
- does not exists for now

### Logs Page
This page displays the user's last 7 days of sleep records as a table. The user is also able to log a new sleep record and add to the table.

The table is backed by the real SQLite database, not by hardcoded component state. On first run the
database is seeded with 7 fake entries (one per day of the 7-day window ending yesterday) so the
table has something to show.

#### The 7-day window

A record's `sleepDate` is the night the sleep happened, chosen in `sleepRecordDatePicker`. It is
distinct from `createdAt` (when the row was inserted). Logging last Tuesday's sleep today gives a
`sleepDate` of last Tuesday and a `createdAt` of today.

The window is the 7 calendar dates ending **yesterday**: `[today - 7 days, today - 1 day]`
inclusive. Today and all future dates are out of the window — you log a night's sleep the morning
after, at the earliest. Everything that says "last 7 days" (the table query, the date picker's
selectable range, the duplicate check) means exactly this window, computed on `sleepDate`.

`sleepDate` is stored as a `YYYY-MM-DD` string, not a timestamp, so the window never drifts by
timezone. At most one record may exist per `sleepDate` (enforced by a UNIQUE constraint).

"Today" is computed from the browser's local time.

#### Behavior and flow

The sleep records table:
- the `sleepRecordsTable` shows the sleep records whose `sleepDate` falls in the 7-day window, at
  most 7 rows. If fewer records exist, only those rows render — days with no record are not padded
  with placeholders. With no records at all, render an empty-state row.
- records are ordered by `sleepDate` descending (most recent night at the top).
- the edit button on the forth col of each row, is an edit icon from shadcn.
- Clicking on the edit button, opens up the same sleep log dialog, with the previous sleep record populated in the textarea and the slider is also set to the quality rating that was set before.
- in edit mode the `sleepRecordDatePicker` is rendered but **disabled**, showing that record's
  `sleepDate`. A record cannot be moved to another date, so an edit can never collide with another
  day's entry.
- closing of the dialog/clicking on cancel will abort any edits made. Clicking on the save button
  makes a PATCH request that persists `sleepLog` and `sleepQuality` and stamps `editedAt` to the
  current timestamp.

The record sleep log dialog:
- clicking on `logSleepRecordButton` opens up the dialog.
- the dialog is one component serving both create and edit. Because the edit button also has to open
  it, its open state is controlled by the Logs page rather than left to the `DialogTrigger` alone.
- the default value for `sleepRecordDatePicker` is always set to one day before today. (eg. when the dialog is opened, and today's date is 01/01/2027, the date that shows will be 31/12/2026).
- `sleepQualitySlider` defaults to 3 for a new record.
- after opening the `sleepRecordDatePicker`, if the user selected a date (within the past 7 days) that already has a sleep record, tell the user to edit that entry from the table rather than creating a new entry. Do not allow creating a new entry.
- dates outside the 7-day window are disabled in the picker: nothing older than `today - 7 days`,
  and nothing on or after today.
- if the `saveSleepLogButton` is clicked on without the `sleepLogTextArea` being filled, mark the textarea with 'data-invalid' and 'aria-invalid' and include an error line like "sleep log cannot be empty."
- if the cancel button is clicked on, that triggers the closing of the dialog, abort and do not save the sleep record.

#### Data fetching
The Logs page is server-first: the initial read goes straight to `src/lib/db.ts` in a Server
Component, and the client refetches `/api/database` after a write.

Because the window is anchored to the browser's date and the server renders before the browser is
known, the server sends a buffered range (one day of slack either side) and the client narrows it
to its own 7-day window. No refetch is needed on load.

The read is wrapped in `<Suspense>` behind `await io()`: `cacheComponents` is enabled, and
`better-sqlite3` is synchronous, so without it the query would be folded into the static shell.

#### Route Handlers
For Logs page:
- `src/app/api/database/route.ts` (TypeScript, matching the rest of the project)
    - GET: retrieves the sleep records in the 7-day window, ordered by `sleepDate` descending.
    - POST: inserts a new sleep record. Body: `{ sleepDate, sleepLog, sleepQuality }`. Sets
      `createdAt` and `editedAt` to now. Rejects a `sleepDate` outside the window or one that
      already has a record (409), and an empty `sleepLog` or a `sleepQuality` outside 1-5 (400).
    - PATCH: updates an existing record. Body: `{ id, sleepLog, sleepQuality }`. Writes both fields
      and sets `editedAt` to now. `sleepDate` is never changed. 404 if the id is unknown.

Validation is enforced in the route handlers, not only in the dialog, so the rules hold regardless
of the client.

The client sends its own `today`, and the window is measured against it, so the server accepts it
only within one day of its own date and otherwise falls back to that.

#### Database schema
Table `sleep_records`:

id: string                  // unique id of the entry (uuid), PRIMARY KEY
sleepDate: string           // 'YYYY-MM-DD', the night the sleep happened. UNIQUE, NOT NULL
createdAt: string           // ISO timestamp the row was inserted
editedAt: string            // ISO timestamp the row was last edited, equals createdAt on insert
sleepLog: string            // the content of the sleep record, non-empty
sleepQuality: number        // the quality rating of sleep, integer 1-5

#### Database module
- `src/lib/db.ts` opens `sleeppo.db` at the project root, creates `sleep_records` if it is missing,
  and seeds the 7 fake entries when the table is empty. `sleeppo.db` is gitignored.
- `better-sqlite3` is a native module, so it is listed in `serverExternalPackages` in
  `next.config.ts` to keep the bundler from trying to bundle it.

