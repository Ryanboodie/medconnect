"""
Hospital data model.

Validates and normalizes raw NPI registry rows for organizational
providers (hospitals) and attaches geocoded coordinates once available.
"""
from typing import Optional, Dict
import uuid

from pydantic import BaseModel, Field


class Hospital(BaseModel):
    hospital_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    npi: str
    name: Optional[str] = None
    specialty: Optional[str] = None
    specialty_code: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip: Optional[str] = None
    phone: Optional[str] = None
    coordinates: Optional[Dict[str, float]] = None

    @staticmethod
    def from_raw(row: dict) -> "Hospital":
        def clean(value):
            if value is None:
                return None
            if isinstance(value, str):
                value = value.strip()
                return value if value else None
            return value

        coords = None
        lat = row.get("lat")
        lng = row.get("lng")
        if lat and lng:
            try:
                coords = {"lat": float(lat), "lng": float(lng)}
            except (TypeError, ValueError):
                pass

        return Hospital(
            npi=clean(row.get("npi")),
            name=clean(row.get("name")),
            specialty=clean(row.get("specialty")),
            specialty_code=clean(row.get("specialty_code")),
            address=clean(row.get("address")),
            city=clean(row.get("city")),
            state=clean(row.get("state")),
            zip=clean(row.get("zip")),
            phone=clean(row.get("phone")),
            coordinates=coords,
        )
