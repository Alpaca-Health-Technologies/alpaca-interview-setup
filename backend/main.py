from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import anthropic
import sqlite3

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# DB setup
def get_db():
    conn = sqlite3.connect("alpaca.db")
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS patients (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            dob TEXT NOT NULL
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS session_notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL,
            raw_notes TEXT NOT NULL,
            generated_note TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    # Seed a patient if empty
    existing = conn.execute("SELECT * FROM patients").fetchall()
    if not existing:
        conn.execute("INSERT INTO patients (id, name, dob) VALUES (1, 'Alex Johnson', '2015-04-12')")
        conn.execute("INSERT INTO patients (id, name, dob) VALUES (2, 'Sam Rivera', '2017-08-23')")
    conn.commit()
    conn.close()

init_db()

# Models
class NoteRequest(BaseModel):
    patient_id: int
    raw_notes: str

# Routes
@app.get("/patients")
def get_patients():
    conn = get_db()
    patients = conn.execute("SELECT * FROM patients").fetchall()
    conn.close()
    return [dict(p) for p in patients]

@app.get("/patients/{patient_id}/notes")
def get_notes(patient_id: int):
    conn = get_db()
    notes = conn.execute(
        "SELECT * FROM session_notes WHERE patient_id = ? ORDER BY created_at DESC",
        (patient_id,)
    ).fetchall()
    conn.close()
    return [dict(n) for n in notes]

@app.post("/generate-note")
def generate_note(req: NoteRequest):
    # TODO: Use the Anthropic client to generate a structured, 
    # HIPAA-compliant ABA session note from req.raw_notes.
    # Save the result to session_notes and return it.
    return {"generated_note": "Not implemented yet"}
