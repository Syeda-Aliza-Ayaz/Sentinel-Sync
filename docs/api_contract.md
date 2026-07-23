# Sentinel-Sync API Contract (draft — Phase 1)

Status: planning only, no endpoints implemented yet.

## Auth
| Method | Route          | Body                          | Response                     |
|--------|----------------|--------------------------------|-------------------------------|
| POST   | /auth/register | { name, email, password }      | { user_id, name, email }      |
| POST   | /auth/login    | { email, password }            | { access_token }               |

## Services / Equipment
| Method | Route              | Body                                  | Response                                  |
|--------|--------------------|-----------------------------------------|--------------------------------------------|
| GET    | /services          | —                                       | [ { item_id, service_name, status, ... } ] |
| GET    | /services/{item_id}| —                                       | { item_id, service_name, status, ... }     |
| PATCH  | /services/{item_id}| { status }                              | updated service row                        |

## Notes
- All authenticated routes expect `Authorization: Bearer <access_token>`.
- `status` is restricted to: `Available`, `Low Stock`, `Maintenance` (matches DB CHECK constraint in schema.sql).
