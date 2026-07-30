import os
from contextlib import contextmanager

import psycopg2
from psycopg2.extras import RealDictCursor

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5433")
DB_NAME = os.getenv("DB_NAME", "ibasho")
DB_USER = os.getenv("DB_USER", "ibasho_admin")
DB_PASSWORD = os.getenv("DB_PASSWORD", "changeme_local_only")


@contextmanager
def get_connection():
    """Yields a connection to the shared Phase 1 Postgres container.

    Rows come back as dicts (RealDictCursor) so route code can read
    row["item_id"] instead of dealing with positional tuple indexes.
    """
    conn = psycopg2.connect(
        host=DB_HOST,
        port=DB_PORT,
        dbname=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD,
        cursor_factory=RealDictCursor,
    )
    try:
        yield conn
    finally:
        conn.close()
