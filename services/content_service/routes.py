from fastapi import APIRouter, Depends, HTTPException, status

from auth import get_current_user_id
from database import get_connection
from events import publish_event
from models import (
    EquipmentResponse,
    EquipmentStatusUpdate,
    NoticeCreate,
    NoticeResponse,
)

router = APIRouter()


@router.get("/api/equipment", response_model=list[EquipmentResponse])
def list_equipment():
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute("SELECT * FROM services ORDER BY item_id")
        rows = cur.fetchall()
        cur.close()
    return rows


@router.get("/api/equipment/{item_id}", response_model=EquipmentResponse)
def get_equipment(item_id: int):
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute("SELECT * FROM services WHERE item_id = %s", (item_id,))
        row = cur.fetchone()
        cur.close()

    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Equipment not found")
    return row


@router.patch("/api/equipment/{item_id}", response_model=EquipmentResponse)
def update_equipment(
    item_id: int,
    payload: EquipmentStatusUpdate,
    user_id: int = Depends(get_current_user_id),
):
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            UPDATE services
            SET status = %s, last_updated_by = %s, last_updated_at = NOW()
            WHERE item_id = %s
            RETURNING *
            """,
            (payload.status, user_id, item_id),
        )
        row = cur.fetchone()
        conn.commit()
        cur.close()

    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Equipment not found")

    publish_event("equipment_updates", dict(row))
    return row


@router.get("/api/notices", response_model=list[NoticeResponse])
def list_notices():
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute("SELECT * FROM notices ORDER BY created_at DESC")
        rows = cur.fetchall()
        cur.close()
    return rows


@router.post("/api/notices", response_model=NoticeResponse, status_code=status.HTTP_201_CREATED)
def create_notice(payload: NoticeCreate, user_id: int = Depends(get_current_user_id)):
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO notices (title, body, posted_by)
            VALUES (%s, %s, %s)
            RETURNING *
            """,
            (payload.title, payload.body, user_id),
        )
        row = cur.fetchone()
        conn.commit()
        cur.close()

    publish_event("notices", dict(row))
    return row
