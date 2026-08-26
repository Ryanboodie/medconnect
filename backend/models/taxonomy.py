"""
NUCC Taxonomy data model.

Maps taxonomy codes (e.g. "207K00000X") from the NUCC Health Care
Provider Taxonomy code set to human-readable specialty names.
"""
from typing import Optional
import uuid

from pydantic import BaseModel, Field


class Taxonomy(BaseModel):
    taxonomy_id: str = Field(default_factory=lambda: str(uuid.uuid4()))

    code: str
    display_name: Optional[str] = None
    grouping: Optional[str] = None
    classification: Optional[str] = None
    specialization: Optional[str] = None
    section: Optional[str] = None

    @staticmethod
    def from_raw(row: dict) -> "Taxonomy":
        def clean(value) -> Optional[str]:
            if value is None:
                return None
            text = str(value).strip()
            return text or None

        return Taxonomy(
            code=clean(row.get("Code")),
            display_name=clean(row.get("Display Name")),
            grouping=clean(row.get("Grouping")),
            classification=clean(row.get("Classification")),
            specialization=clean(row.get("Specialization")),
            section=clean(row.get("Section")),
        )
