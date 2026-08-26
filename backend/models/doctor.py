"""
Doctor data model.

Validates and normalizes raw NPI registry rows into clean, consistent
records before they are inserted into MongoDB.
"""
from typing import Optional
import uuid

from pydantic import BaseModel, Field


class Doctor(BaseModel):
    doctor_id: str = Field(default_factory=lambda: str(uuid.uuid4()))

    first_name: str
    last_name: str
    full_name: str
    credential: Optional[str] = None
    specialty: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    zip: Optional[str] = None
    phone: Optional[str] = None
    hospital_id: Optional[str] = None

    @staticmethod
    def from_raw(row: dict) -> "Doctor":
        def clean(value) -> Optional[str]:
            if value is None:
                return None
            text = str(value).strip()
            return text or None

        raw_first = row.get("first_name")
        raw_last = row.get("last_name")

        first = str(raw_first).strip() if raw_first is not None else ""
        last = str(raw_last).strip() if raw_last is not None else ""

        full_name = " ".join(p for p in [first, last] if p)

        return Doctor(
            first_name=first,
            last_name=last,
            full_name=full_name,
            credential=clean(row.get("credential")),
            specialty=clean(row.get("specialty")),
            address=clean(row.get("address")),
            city=clean(row.get("city")),
            zip=clean(row.get("zip")),
            phone=clean(row.get("phone")),
        )
