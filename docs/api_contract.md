# Ibasho API Contract

Status: `/register`, `/login`, `/me` implemented in Phase 2 (`backend/auth/`). Equipment + notices implemented in Phase 3 (`services/content_service/`). AI FAQ retrieval implemented in Phase 3 (`services/ai_assistant/`).

## Auth (`backend/auth/`, port 8000)
| Method | Route     | Body                              | Response                          |
|--------|-----------|-------------------------------------|--------------------------------------|
| POST   | /register | { name, email, password }           | { user_id, name, email }             |
| POST   | /login    | { email, password }                 | { access_token, token_type }         |
| GET    | /me       | — (needs `Authorization: Bearer`)   | { user_id, name, email }             |

## Content service — equipment & notices (`services/content_service/`, port 8001)
| Method | Route                | Body                        | Response                                        |
|--------|-----------------------|------------------------------|--------------------------------------------------|
| GET    | /api/equipment        | —                            | [ { item_id, service_name, status, ... } ]       |
| GET    | /api/equipment/{id}   | —                            | { item_id, service_name, status, ... }           |
| PATCH  | /api/equipment/{id}   | { status } (needs Bearer)    | updated equipment row; publishes `equipment_updates` event to Redis |
| GET    | /api/notices          | —                            | [ { notice_id, title, body, ... } ]              |
| POST   | /api/notices          | { title, body } (needs Bearer)| created notice row; publishes `notices` event to Redis |

- `status` is restricted to: `Available`, `Low Stock`, `Maintenance` (matches DB CHECK constraint in schema.sql).
- Every PATCH/POST publishes a JSON event to the Redis event bus (`docker-compose.infra.yml`) so other services can react to state changes without polling Postgres.

## AI FAQ assistant (`services/ai_assistant/`, port 8002)
| Method | Route          | Body            | Response                                                        |
|--------|-----------------|------------------|-------------------------------------------------------------------|
| POST   | /api/faq/query | { question }     | `text/event-stream`: one `sources` event, then `token` events, then `done` |

- Retrieves relevant campus guideline chunks from a Milvus Lite vector store (embedded via local HuggingFace sentence-transformers, no API key needed), then streams a Groq-generated answer grounded in those chunks.
- Run `python ingest.py` in `services/ai_assistant/` once before first use (and whenever `data/campus_guidelines/*.md` changes) to (re)build the vector store.

## Notes
- All authenticated routes expect `Authorization: Bearer <access_token>` — tokens are issued by `backend/auth/` and verified by other services using the same shared `JWT_SECRET`, without calling back to the auth service.
