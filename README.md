# Global Study Room (Vercel version)

Learn globally. Share what you discover.

A study app anyone can use in the browser. Each person signs up with email
and password and keeps their own materials, tasks and study records.
Materials and records are private by default; a record is shared to the
timeline only when its owner chooses to share it.

## Features

- Home: today's task list (one row per material), languages studied today
  with flags, ToDos (today / tomorrow / date / period), month calendar
- Materials: cover grid grouped by language, vocabulary card at the top,
  status tabs, search, reorder, detail with progress and remaining-time
  estimate, read-again rounds, JSON/CSV import, backup export/restore
- Focus: Pomodoro / timer / stopwatch auto-start, record screen with
  range first and automatic continuation from the previous end
- Report: today large, week / month / total, 7-day chart, per-material
  breakdown, languages per day
- Study rooms: timeline of shared records with likes and comments,
  rooms anyone can create and join/leave freely (no admin), country
  chips for learners active in the last 24 hours, world clock
- Settings: profile (name, country, comment, goal), 26 UI languages,
  12 color themes plus color bars for background and button colors,
  backup, invite copy
- Data: Firebase Authentication + Firestore. Private data lives under
  `users/{uid}/...` and Firestore rules allow only the owner to read it.

## Simplified compared with the Muse version

- No photo uploads (covers are flag placeholders), no ISBN barcode scan,
  no large library-file import, no push notifications
- World map is country chips + clock instead of a glowing map
- UI text is complete in Japanese and English; the other 24 languages
  cover the main labels and fall back to English for the rest

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Push to GitHub and import the repository in Vercel. No environment
variables are needed; the Firebase web config in `lib/firebase.ts` is a
public client config and data is protected by Firestore Security Rules.
