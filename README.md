# CEO Executive Pulse

`CEO Executive Pulse (CEP)` is a mobile-first executive command center for secure project oversight, approvals, documents, briefings, and private asset tracking.

## Stack
- Expo + TypeScript + Expo Router
- Supabase Auth, Postgres, Storage, and RLS
- Supabase Edge Functions for lightweight orchestration

## MVP Slice
- CEO and PM authentication
- Project creation and PM assignment
- Payment requests and approvals
- Project-scoped document upload
- Audit logging and in-app notifications

## Repository Layout
```text
app/                  Expo Router entrypoints and screens
src/shared/           Shared auth, permissions, API, and UI helpers
supabase/migrations/  Schema, policies, and triggers
supabase/functions/   Edge Function stubs for command parsing and processing
```

## Local Setup
1. Install dependencies with `npm install`
2. Copy `.env.example` to `.env`
3. Add your Supabase project URL and anon key
4. Start the app with `npm run start`

The initial scaffold includes a mock sign-in path so core navigation can be previewed before Supabase is wired up.
