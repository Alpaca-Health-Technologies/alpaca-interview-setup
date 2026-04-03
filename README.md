# Alpaca Health — Interview Starter

A minimal full-stack app for generating ABA session notes. The backend is running, the UI is wired up, and two patients are seeded. **Your task is to complete the feature.**

---

## Setup (do this before the interview)

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Add your Anthropic API key:
```bash
export ANTHROPIC_API_KEY=your_key_here
```

Run the server:
```bash
uvicorn main:app --reload
```

Backend runs at http://localhost:8000

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173

---

## What's already working
- `/patients` — returns seeded patients
- `/patients/{id}/notes` — returns past session notes
- React UI with patient selector, notes input, and output area

## What you need to build
Complete the `generate_note` endpoint in `backend/main.py` and the `handleGenerate` function in `frontend/src/App.jsx` so that:

1. A clinician can type raw session notes into the input
2. Clicking **Generate Note** calls the backend
3. The backend uses the Anthropic API to produce a structured session note
4. The generated note is saved to the database and displayed on screen

---

## Notes
- Two patients are pre-seeded: Alex Johnson and Sam Rivera
- The Anthropic SDK is already installed — `import anthropic` is ready to use
- Think about what makes a session note useful and appropriate for a clinical record
