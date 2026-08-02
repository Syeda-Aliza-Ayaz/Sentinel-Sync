# Ibasho

*Ibasho (居場所)* — Japanese for "a place where you belong." Felt like the right name for a dashboard whose whole point is helping students find their footing on campus: where to eat, where a lab seat is free, where the library shuttle actually is.

Officially this started as **Sentinel-Sync: The Adaptive Campus Intelligence Hub**, the project blueprint assigned for **CIS Community Summer Activity 2026** (advanced track) — a decentralized dashboard for campus services (cafeteria menus, lab equipment availability, library transit tracking, an AI FAQ bot eventually), built as small independent services instead of one giant app. Renamed it to something that actually says what it's for.

Building it phase by phase as the activity goes.

## Where we're at: Phase 4 ✅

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

### Phase 3 — content microservice + AI FAQ assistant

- `services/content_service/`: a second isolated FastAPI service. `PATCH /api/equipment/{id}` updates the Phase 1 `services` (equipment) table; `POST /api/notices` writes to a new `notices` table. Both are real state changes gated behind the Phase 2 JWT (verified with the same shared secret, no call back to the auth service), and both publish a JSON event to the Redis bus from Phase 2 — the event bus finally has something running through it.
- `services/ai_assistant/`: a retrieval-augmented FAQ endpoint. Campus guideline docs (`data/campus_guidelines/*.md` — café, lab/equipment, library, general conduct) get chunked and embedded into **Milvus Lite** (real Milvus, embedded/file-backed mode — no etcd/minio/standalone containers needed) using a local `fastembed` (ONNX runtime) embedding model, so no API key is needed just to search. `POST /api/faq/query` vector-matches the question against those embeddings, then streams a **Groq**-generated answer grounded in the matched excerpts back as Server-Sent Events.

### Phase 4 — the frontend

- `frontend/`: a React + Tailwind CSS (v4) single-page app, built entirely against **static mock data** for now — no fetch calls to any backend service yet, per the phase brief. That wiring is Phase 5's job.
- `Dashboard.jsx`: a filterable CSS Grid "marketplace gallery" — pill filters for Equipment & Labs / Campus Café / Library Shuttle sit above a card grid, plus a stat-tile row and a campus notices strip (the notices content mirrors `database/test_seed.sql`'s actual seeded rows, so the mock data isn't just made up out of nowhere).
- `AIAssistant.jsx`: the FAQ bot's dedicated full-page UI — a split-screen layout (suggested-question sidebar + chat thread) with a preloaded mock conversation, a canned-response engine that keyword-matches new questions, and a floating toast stack simulating live campus events (equipment/notice/café updates) on an interval, with a manual "preview a live alert" trigger for testing the layout on demand.
- `FloatingChat.jsx`: a Notion-style floating chat bubble (bottom-right, on every page except the dedicated assistant page itself) that pops open a compact chat widget. Its header has a real "open in new tab" icon — genuinely opens `/assistant` in a new browser tab via `react-router-dom`, not just a fake toggle. The widget and the full page share the same canned-response logic (`useFaqChat` hook, `ChatBubble`/`TypingBubble` components) so behavior stays consistent between the two surfaces.
- Design intentionally avoids the generic AI-tool blue/purple gradient look: navy + gold + sage/terracotta palette, Fraunces (display serif) paired with Manrope (UI sans), warm cream backgrounds. Verified in an actual headless browser at desktop and mobile viewports — including driving the FAB, the widget, and the real new-tab navigation — not just eyeballed as JSX.

## What's in here

```
database/
  schema.sql                    → table definitions (users, services, notices)
  docker-compose.db.yml         → spins up just the Postgres container
  test_seed.sql                 → mock rows + commented-out "this should fail" tests
docs/
  api_contract.md                → API routes, updated as each phase implements them
backend/
  auth/                          → isolated FastAPI service: register, login, JWT, bcrypt hashing
  tests/
    auth_test.json               → Postman collection covering the auth routes end to end
services/
  content_service/               → FastAPI service: equipment status + notices CRUD, publishes to Redis
  ai_assistant/                  → FastAPI service: LangChain + Milvus Lite + Groq RAG FAQ endpoint
    data/campus_guidelines/      → source docs embedded into the vector store
    ingest.py                    → (re)builds the Milvus Lite vector store from those docs
frontend/                        → React + Tailwind SPA (static mock data — no live network calls yet)
  src/components/
    Dashboard.jsx                 → CSS Grid marketplace gallery (equipment, café, shuttle)
    AIAssistant.jsx                → dedicated /assistant page: split-screen FAQ chat + mock toasts
    FloatingChat.jsx               → Notion-style floating bubble + widget, pops out /assistant in a new tab
    ChatBubble.jsx                 → shared chat-bubble/typing-indicator UI (used by both chat surfaces)
  src/hooks/useFaqChat.js         → shared canned-response chat logic (used by both chat surfaces)
  src/data/mockData.js            → all the static mock data every component renders from
docker-compose.infra.yml         → Redis event bus container — now actually used by content_service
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

**5. Content service (Phase 3):**
```powershell
cd services/content_service
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
copy .env.example .env
```
Edit `.env` so `JWT_SECRET` matches whatever `backend/auth/.env` has (they must share the same secret — this service verifies tokens, it doesn't issue them). Then:
```powershell
.venv\Scripts\python -m uvicorn main:app --reload --port 8001
```
Runs on `http://localhost:8001`. Grab an `access_token` from the auth service's `/login`, then try `PATCH /api/equipment/1` or `POST /api/notices` with `Authorization: Bearer <token>` — check `docker logs -f ibasho_event_bus` (or `redis-cli` `SUBSCRIBE equipment_updates`) to watch the published event land.

**6. AI FAQ assistant (Phase 3):**
```powershell
cd services/ai_assistant
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
copy .env.example .env
```
Put a free [Groq API key](https://console.groq.com/keys) in `.env` as `GROQ_API_KEY`. Then build the vector store (needed once, and again whenever the docs in `data/campus_guidelines/` change):
```powershell
.venv\Scripts\python ingest.py
```
The first run also downloads the local embedding model (~130 MB via `fastembed`/ONNX runtime, cached afterward — no API key needed for this part). Then start the service:
```powershell
.venv\Scripts\python -m uvicorn main:app --reload --port 8002
```
Runs on `http://localhost:8002`. `POST /api/faq/query` with `{ "question": "..." }` returns a `text/event-stream` response — a `sources` event naming which guideline docs matched, then streamed `token` events with the answer, then `done`. Try it with `curl -N` (the `-N` disables buffering so you see tokens arrive as they stream) or FastAPI's `/docs` page (note `/docs` won't show the live stream itself, just the schema).

**7. Frontend (Phase 4):**
```powershell
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`. Needs nothing else running — this phase is static mock data end to end, no backend services required. Toggle between "Dashboard" and "Ask Ibasho" in the top nav; the "Preview a live alert" button in the assistant view fires a mock toast on demand.

To shut everything down:
```powershell
docker compose -f database/docker-compose.db.yml down
docker compose -f docker-compose.infra.yml down
```
(add `-v` to either if you want to nuke the volume and start totally fresh — note this also wipes the `notices` table, so re-run `test_seed.sql` after)

## What's next

Phase 5 is Docker Compose orchestration — tying every service + Postgres + Redis + Milvus together into one `docker compose up`, and finally wiring the frontend's mock data over to the real APIs built in Phases 2–3.
