"""
MedConnect NYC — Dispatch API

Given a patient's latitude/longitude and optional specialty filters,
this service:
  1. Loads hospitals into memory
  2. Computes distances using the Haversine formula
  3. Finds doctors linked to hospitals
  4. Returns the closest matches with full doctor + hospital info

Run locally with:
    python app.py
Then POST to http://localhost:5000/dispatch
"""
import os
from math import radians, sin, cos, asin, sqrt

from dotenv import load_dotenv
from flask import Flask, request, jsonify
from pymongo import MongoClient

load_dotenv()

app = Flask(__name__)

client = MongoClient(os.getenv("MONGO_URI"))
db = client[os.getenv("MONGO_DB_NAME", "medconnect")]
doctors_col = db["doctors"]
hospitals_col = db["hospitals"]

# Preload hospitals into memory for faster lookup
hospitals_by_id = {h["hospital_id"]: h for h in hospitals_col.find({})}


def haversine_km(lat1, lon1, lat2, lon2):
    """Compute great-circle distance (km) between two coordinates."""
    R = 6371.0
    d_lat = radians(lat2 - lat1)
    d_lon = radians(lon2 - lon1)
    a = sin(d_lat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(d_lon / 2) ** 2
    c = 2 * asin(sqrt(a))
    return R * c


def run_dispatch(lat, lng, specialty=None, specialty_code=None, limit=10):
    """Shared logic: filter doctors, compute distances, sort, and limit."""
    query = {"hospital_id": {"$ne": None}}

    if specialty_code:
        query["specialty_code"] = specialty_code
    elif specialty:
        query["specialty"] = specialty

    matches = []

    for d in doctors_col.find(query):
        hospital = hospitals_by_id.get(d.get("hospital_id"))
        if not hospital:
            continue

        coords = hospital.get("coordinates")
        if not coords:
            continue

        h_lat, h_lng = coords.get("lat"), coords.get("lng")
        if h_lat is None or h_lng is None:
            continue

        matches.append({
            "distance_km": haversine_km(lat, lng, h_lat, h_lng),
            "doctor": {
                "doctor_id": d.get("doctor_id"),
                "full_name": d.get("full_name"),
                "specialty": d.get("specialty"),
                "specialty_code": d.get("specialty_code"),
                "credential": d.get("credential"),
                "phone": d.get("phone"),
                "zip": d.get("zip"),
            },
            "hospital": {
                "hospital_id": hospital.get("hospital_id"),
                "name": hospital.get("name"),
                "address": hospital.get("address"),
                "city": hospital.get("city"),
                "state": hospital.get("state"),
                "zip": hospital.get("zip"),
                "coordinates": hospital.get("coordinates"),
            },
        })

    matches.sort(key=lambda m: m["distance_km"])
    matches = matches[:limit]

    return {
        "patient": {"lat": lat, "lng": lng},
        "filters": {"specialty": specialty, "specialty_code": specialty_code},
        "count": len(matches),
        "matches": matches,
    }


@app.get("/")
def root():
    """Health check + sample response using real DB data."""
    sample_lat, sample_lng = 40.7128, -74.0060
    response = run_dispatch(lat=sample_lat, lng=sample_lng, limit=10)

    return jsonify({
        "message": "MedConnect NYC Dispatch API is running.",
        "endpoint": "/dispatch",
        "method": "POST",
        "sample_request_body": {"lat": sample_lat, "lng": sample_lng, "specialty": None, "limit": 10},
        "sample_response": response,
    })


@app.post("/dispatch")
def dispatch():
    data = request.get_json(force=True)

    try:
        lat = float(data["lat"])
        lng = float(data["lng"])
    except (KeyError, ValueError, TypeError):
        return jsonify({"error": "lat and lng are required and must be numeric."}), 400

    specialty = data.get("specialty")
    specialty_code = data.get("specialty_code")
    limit = int(data.get("limit", 10))

    return jsonify(run_dispatch(lat, lng, specialty, specialty_code, limit))


if __name__ == "__main__":
    app.run(debug=True, port=5000)
