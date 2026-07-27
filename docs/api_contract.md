# Ibasho API Contract

Status: `/register`, `/login`, `/me` implemented in Phase 2 (`backend/auth/`). Services routes below are still just planned — Phase 1's draft used an `/auth/` prefix, dropped here to match the Phase 2 brief, which specified bare `/register` and `/login`.

## Auth
| Method | Route     | Body                              | Response                          |
|--------|-----------|-------------------------------------|--------------------------------------|
| POST   | /register | { name, email, password }           | { user_id, name, email }             |
| POST   | /login    | { email, password }                 | { access_token, token_type }         |
| GET    | /me       | — (needs `Authorization: Bearer`)   | { user_id, name, email }             |

## Services / Equipment
| Method | Route              | Body                                  | Response                                  |
|--------|--------------------|-----------------------------------------|--------------------------------------------|
| GET    | /services          | —                                       | [ { item_id, service_name, status, ... } ] |
| GET    | /services/{item_id}| —                                       | { item_id, service_name, status, ... }     |
| PATCH  | /services/{item_id}| { status }                              | updated service row                        |

## Notes
- All authenticated routes expect `Authorization: Bearer <access_token>`.
- `status` is restricted to: `Available`, `Low Stock`, `Maintenance` (matches DB CHECK constraint in schema.sql).
