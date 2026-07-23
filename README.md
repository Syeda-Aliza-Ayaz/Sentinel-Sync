# Sentinel-Sync

The Adaptive Campus Intelligence Hub — basically a dashboard for campus stuff (cafeteria menus, lab equipment status, library transit, an AI FAQ bot eventually) built as a bunch of small services talking to each other instead of one giant app.

This is my project for **CIS Community Summer Activity 2026** (advanced track). Building it phase by phase as the activity goes.

## Where we're at: Phase 1 ✅

Phase 1 = database only. No backend, no frontend, nothing fancy yet. Just:

- designing the schema (`users` + `services` tables)
- spinning up an isolated Postgres container for it
- seeding mock data and manually breaking constraints on purpose to prove they work
- writing up the API routes I'm planning to build later, before actually building them

Nothing here is "the app" yet — this phase is literally just the data layer, verified in isolation.

## What's in here

```
database/
  schema.sql              → table definitions (users, services)
  docker-compose.db.yml    → spins up just the Postgres container
  test_seed.sql            → mock rows + commented-out "this should fail" tests
docs/
  api_contract.md          → planned API routes for later phases (nothing built yet)
```

## How to run it

You need Docker installed. That's it — psql is optional since it comes bundled inside the container.

```powershell
cd database
docker compose -f docker-compose.db.yml up -d
```

This builds a Postgres container, runs `schema.sql` and `test_seed.sql` automatically on first boot (that's what the numbered filenames in the compose file are for), and you're good to go.

To poke around inside the database:

```powershell
docker exec -it sentinel_sync_db psql -U sentinel_admin -d sentinel_sync
```

then run stuff like:

```sql
\dt
SELECT * FROM users;
SELECT * FROM services;
```

To shut it down:

```powershell
docker compose -f database/docker-compose.db.yml down
```

(add `-v` if you want to nuke the volume and start totally fresh)

## What's next

Phase 2 is where actual microservices architecture comes in — mapping out the event-driven stuff between services. Will update this as I go.
