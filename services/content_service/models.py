from datetime import datetime
from typing import Literal

from pydantic import BaseModel

EquipmentStatus = Literal["Available", "Low Stock", "Maintenance"]


class EquipmentResponse(BaseModel):
    item_id: int
    service_name: str
    status: EquipmentStatus
    last_updated_by: int | None
    last_updated_at: datetime


class EquipmentStatusUpdate(BaseModel):
    status: EquipmentStatus


class NoticeCreate(BaseModel):
    title: str
    body: str


class NoticeResponse(BaseModel):
    notice_id: int
    title: str
    body: str
    posted_by: int | None
    created_at: datetime
