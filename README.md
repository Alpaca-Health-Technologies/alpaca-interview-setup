# Alpaca Health — Interview Starter

A minimal full-stack app with a Next.js frontend and FastAPI backend, ready to go.

---

## Setup (do this before the interview)

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at http://localhost:8000

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:3000
