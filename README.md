# RecommendMe

Full-stack RecommendMe project.

- `frontend/` - Vite React application
- `backend/` - FastAPI API service

## Local Frontend

```bash
cd frontend
npm install
npm run dev
```

## Local Backend

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
copy .env.example .env
.\.venv\Scripts\python -m uvicorn app.main:app --reload
```

Keep real `.env` files and API keys out of Git.
