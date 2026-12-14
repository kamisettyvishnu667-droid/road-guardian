# Road Guardian

AI-assisted road safety monitoring dashboard designed so traffic officers can understand whether every monitored road is **Safe**, **Watch**, or **High risk** within 5 seconds. Every risk level is an estimate, never a certainty of an accident.

## Project Structure

- `frontend/` — React, TypeScript, Vite, Tailwind CSS, Recharts, and MapLibre GL 3D map UI (Phase 1)
- `backend/` — FastAPI, SQLAlchemy, Alembic migrations, seed data, and vendor-agnostic camera adapter layer (Phase 2)
- `.env.example` — Environment variable placeholders (copy to `.env` locally; `.env` is git-ignored)

## Running Locally

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend (Phase 2)
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

## Security & Zero-Downtime Key Rotation

- **Secrets stay on the backend:** `CAMERA_API_KEY`, `JWT_SECRET_KEY`, and stream credentials live only in `.env` or your secrets manager — never in `frontend/`, code, Git, logs, or API responses.
- **Redacted logs & stripped URLs:** Backend logging filters replace configured secrets and `user:pass@` URL credentials with `[REDACTED]`.
- **Zero-downtime key rotation:**
  1. Set `CAMERA_API_KEY_PREVIOUS` (or `JWT_SECRET_KEY_PREVIOUS`) to the current key in your environment/secrets manager.
  2. Set `CAMERA_API_KEY` (or `JWT_SECRET_KEY`) to the new key and call `reload_settings()` or roll backend instances.
  3. Once all active sessions/requests use the new key, clear `*_PREVIOUS` and revoke the old key at the provider.
