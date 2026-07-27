# Ibasho

*Ibasho (居場所)* — Japanese for "a place where you belong." Felt like the right name for a dashboard whose whole point is helping students find their footing on campus: where to eat, where a lab seat is free, where the library shuttle actually is.

Officially this started as **Sentinel-Sync: The Adaptive Campus Intelligence Hub**, the project blueprint assigned for **CIS Community Summer Activity 2026** (advanced track) — a decentralized dashboard for campus services (cafeteria menus, lab equipment availability, library transit tracking, an AI FAQ bot eventually), built as small independent services instead of one giant app. Renamed it to something that actually says what it's for.

Building it phase by phase as the activity goes.

## Where we're at: Phase 2 ✅

### Phase 1 — the data layer

- designed the schema (`users` + `services` tables)
- spun up an isolated Postgres container for it
- seeded mock data and manually broke constraints on purpose to prove they work
- wrote up the API routes planned for later, before actually building them

### Phase 2 — auth service + event bus infra

- a standalone FastAPI service (`backend/auth/`) with `/register`, `/login`, and a bonus `/me` route, doing real bcrypt password hashing and real JWT issuing/verification against the Phase 1 `users` table
- a Redis container (`docker-compose.infra.yml`) standing in as the event bus — nothing publishes to it yet, this phase is just making sure it's up and reachable
- a Postman collection (`backend/tests/auth_test.json`) that hits every route headless and checks status codes + response shape, including the "this should fail" cases (duplicate email, wrong password, missing token)

Still no frontend, and no service is actually publishing/subscribing to Redis yet — that wiring comes later. This phase proves the auth engine works on its own and the event bus is alive, verified purely through API calls (Postman/newman), no UI involved.

## What's in here

```
database/
  schema.sql              → table definitions (users, services)
  docker-compose.db.yml   → spins up just the Postgres container
  test_seed.sql           → mock rows + commented-out "this should fail" tests
docs/
  api_contract.md         → planned API routes (Phase 2 built /register, /login, /me from this)
backend/
  auth/                   → isolated FastAPI service: register, login, JWT, bcrypt hashing
  tests/
    auth_test.json        → Postman collection covering the auth routes end to end
docker-compose.infra.yml  → Redis event bus container (Phase 2 just brings it up, nothing uses it yet)
```

## How to run it

You need Docker and Python installed.

**1. Database (Phase 1):**
```powershell
cd database
docker compose -f docker-compose.db.yml up -d
```
Note: the container publishes on host port **5433**, not 5432 — if your machine also has a native Postgres install (common on Windows), it'll already own 5432 and silently steal the connection instead of erroring, which is a genuinely confusing bug to chase. 5433 sidesteps that entirely.

**2. Redis event bus (Phase 2):**
```powershell
docker compose -f docker-compose.infra.yml up -d
```

**3. Auth service (Phase 2):**
```powershell
cd backend/auth
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
copy .env.example .env
.venv\Scripts\python -m uvicorn main:app --reload
```
Runs on `http://localhost:8000`. Try `/register` then `/login` with a tool like Postman, or hit `http://localhost:8000/docs` for FastAPI's auto-generated interactive API explorer.

**4. Run the auth tests headlessly:**
```powershell
npx newman run backend/tests/auth_test.json --env-var base_url=http://localhost:8000
```
(needs Node.js for `npx`; newman itself needs no separate install, `npx` fetches it on first run)

To poke around inside the database directly:
```powershell
docker exec -it ibasho_db psql -U ibasho_admin -d ibasho
```

To shut everything down:
```powershell
docker compose -f database/docker-compose.db.yml down
docker compose -f docker-compose.infra.yml down
```
(add `-v` to either if you want to nuke the volume and start totally fresh)

## What's next

Phase 3 is generative AI territory — the FAQ bot, vector ingestion/retrieval. Will update this as I go.
