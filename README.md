# MedConnect NYC

**Live demo:** https://ryanboodie.github.io/medconnect/

MedConnect NYC is an on-demand healthcare dispatch platform prototype for New York City — think "Uber for house-call doctors," with built-in pharmacy ordering, telemedicine, and prescription upload flows. It was built as a group project for a graduate **Data Engineering** course, focused on the full lifecycle of a real-world ETL/ELT pipeline: sourcing a 10GB public dataset, cleaning and modeling it, loading it into a database, enriching it with a third-party API, and serving it through a backend API.

## What's in this repo

| Folder | What it is | Runs where |
|---|---|---|
| [`docs/`](./docs) | The clickable frontend prototype (the live demo above) | Static — GitHub Pages |
| [`etl/`](./etl) | PySpark/pandas pipeline: clean the raw NPI dataset, model it with Pydantic, load to MongoDB, geocode hospitals, assign doctors to hospitals | Locally (Jupyter) |
| [`backend/`](./backend) | Flask API (`/dispatch`) that matches a patient's location to the nearest doctors using the Haversine formula | Locally (Python) |
| [`scraper/`](./scraper) | Supplementary Google Places scraper for NYC hospitals/pharmacies | Locally (Jupyter) |
| [`data/`](./data) | Sample/mock JSON data for the emergency, telemedicine, and pharmacy-upload modules shown in the demo | Reference only |

## Architecture

```
CMS NPI dataset (10GB CSV)
        │
        ▼
  etl/00_ETLs.ipynb  ──────►  PySpark: filter to Manhattan, clean names/
                               credentials/phones, map NUCC taxonomy codes
        │
        ▼
  etl/01_Models.ipynb  ────►  Pydantic models (Doctor, Hospital, Taxonomy)
        │                     validate and normalize every record
        ▼
  etl/02_Import_to_Mongo.ipynb ──►  Bulk insert into MongoDB
        │
        ▼
  etl/03_Geocoding.ipynb  ─────►  Google Geocoding API adds lat/lng to
                                   every hospital record
        │
        ▼
  etl/04_Assign_Hospital.ipynb ──►  ZIP-code matching assigns each doctor
                                     to a hospital (batched bulk writes)
        │
        ▼
  backend/app.py (Flask)  ──────►  POST /dispatch { lat, lng, specialty }
                                    → nearest doctors, sorted by distance
                                    (Haversine formula)
```

The `docs/` frontend is a fully self-contained click-through prototype (built for demoing the product experience) and is not yet wired up to call the live `/dispatch` endpoint above — that's the natural next step if this project continues. The demo screens for emergency dispatch, telemedicine, and prescription uploads currently use the sample data in `data/healthcare_mock_dataset.json` as a reference for what those collections would look like in MongoDB.

## Running the frontend demo locally

No build step, no dependencies — it's plain HTML/CSS/JS.

```bash
git clone https://github.com/ryanboodie/medconnect.git
cd medconnect/docs
python3 -m http.server 8000
# open http://localhost:8000
```

## Running the data pipeline + backend locally

**1. Prerequisites**
- Python 3.11+
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster (or a local `mongod`)
- A [Google Cloud](https://console.cloud.google.com/) API key with the Geocoding API (and Places API, if you want to run the scraper) enabled
- The raw NPI dataset from [CMS NPPES](https://download.cms.gov/nppes/NPI_Files.html) — this file is not included in this repo (it's ~10GB); download it and place it under `etl/data/`
- [Apache Spark](https://spark.apache.org/downloads.html) / PySpark, only needed for `00_ETLs.ipynb`

**2. Clone and set up your environment**

```bash
git clone https://github.com/ryanboodie/medconnect.git
cd medconnect
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r backend/requirements.txt
```

**3. Configure secrets**

```bash
cp backend/.env.example backend/.env
# then edit backend/.env and fill in your own MONGO_URI and GOOGLE_API_KEY
```

The notebooks in `etl/` and `scraper/` also read from a `.env` file in the directory they're run from — copy `backend/.env.example` there too, or point `load_dotenv()` at a shared path.

**4. Run the pipeline (in order)**

Open each notebook in Jupyter and run top to bottom:

1. `etl/00_ETLs.ipynb` — cleans the raw NPI CSV into `doctors_manhattan_npi4.csv` / hospital CSVs
2. `etl/01_Models.ipynb` — defines the Pydantic models used everywhere else
3. `etl/02_Import_to_Mongo.ipynb` — loads the cleaned CSVs into MongoDB
4. `etl/03_Geocoding.ipynb` — adds lat/lng to every hospital
5. `etl/04_Assign_Hospital.ipynb` — assigns each doctor to a hospital by ZIP

**5. Run the API**

```bash
cd backend
python app.py
# API is now live at http://localhost:5000
```

Test it:

```bash
curl -X POST http://localhost:5000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"lat": 40.7128, "lng": -74.0060, "limit": 5}'
```

## A note on API keys

This repo does not contain any live API keys. The `docs/` demo uses Google's key-free map embed format, so it works out of the box with no setup. Running the ETL geocoding step or the scraper requires your own Google Cloud API key — see step 3 above.

## Team

Built for a graduate Data Engineering course by:

- Roneil Boodie
- Sophia Hajjar
- Amirah Aqilah
- Agustina Mangas
- Maria Elias

## License

Released under the [MIT License](./LICENSE).
