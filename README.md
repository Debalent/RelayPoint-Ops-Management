# RelayPoint Ops Management

> AI-powered hospitality workflow automation — real-time task management, staff forecasting, and cross-department coordination for hotels.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Expo SDK 50 (Metro bundler, `react-native-web`) |
| Styling | Pure CSS design system (custom properties) — no Tailwind |
| Backend | Python FastAPI + SQLAlchemy 2 (async) + Alembic + PostgreSQL |
| AI | `openai==1.2.4` + `langchain==0.0.335` + `langchain-openai==0.0.2` |
| Deployment | GitHub Pages via `gh-pages` (frontend), Docker (backend) |

**Brand colors:** Navy `#000D2E` · Blue `#1080D0` · Teal `#2DB580` · Deep `#003080`  
**Fonts:** Inter + Plus Jakarta Sans (Google Fonts)

---

## Project Structure

```
RelayPoint-Ops-Management/
├── frontend/                     # Expo + React Native Web
│   ├── index.js                  # Entry — registerRootComponent (web + native)
│   ├── App.jsx                   # Root shell: sidebar + topbar + content routing
│   ├── app.json                  # Expo config (baseUrl = /RelayPoint-Ops-Management)
│   ├── fix-paths.js              # Post-build: fix Windows backslash paths in dist/
│   ├── public/
│   │   └── index.html            # HTML shell (Google Fonts preconnect)
│   └── src/
│       ├── components/
│       │   ├── LoginForm.jsx     # Split-screen login: hero panel + auth form + demo bypass
│       │   ├── Sidebar.jsx       # Collapsible nav with SVG icons + user chip
│       │   ├── Dashboard.jsx     # KPI cards, task feed, dept health grid
│       │   └── ForecastCardWeb.jsx  # AI demand forecast bar chart (mock fallback)
│       ├── hooks/
│       │   └── useAuth.js        # { token, isAuthenticated, login, logout } via localStorage
│       └── styles/
│           └── index.css         # Full design system (tokens, components, animations)
│
├── backend/                      # FastAPI
│   ├── main.py                   # CORS + router registration
│   ├── requirements.txt
│   ├── docker-compose.dev.yml    # PostgreSQL + Redis + hot-reload API
│   ├── .env.example              # Copy to .env — fill in secrets
│   ├── alembic.ini
│   ├── alembic/
│   │   ├── env.py                # Async Alembic env (auto-detects ORM models)
│   │   └── versions/
│   └── app/
│       ├── config.py             # Pydantic settings (reads .env)
│       ├── database.py           # Async SQLAlchemy engine + get_db dependency
│       ├── models/task.py        # OpsTask ORM model
│       ├── routers/
│       │   ├── auth.py           # JWT login + /me
│       │   ├── tasks.py          # CRUD for OpsTask
│       │   └── forecast.py       # AI demand forecast (OpenAI / mock fallback)
│       └── schemas/task.py       # Pydantic request/response schemas
│
└── .gitignore
```

---

## Quick Start

### Frontend

```bash
cd frontend
npm install
npm run web          # Expo Metro dev server → http://localhost:19006
```

**Demo login:** click **Continue with Demo** — no backend required. All components have mock-data fallbacks.

### Backend

```bash
cd backend
cp .env.example .env        # fill in OPENAI_API_KEY and SECRET_KEY

# Start Postgres + Redis + API with hot reload
docker compose -f docker-compose.dev.yml up

# Apply migrations (first run)
alembic upgrade head
```

API docs: `http://localhost:8000/api/docs`

---

## Deploy to GitHub Pages

```bash
cd frontend
npm run deploy
# runs: expo export → fix-paths.js → gh-pages -d dist
```

The `baseUrl` in `app.json` (`experiments.baseUrl`) is set to `/RelayPoint-Ops-Management`.  
Update it if your repo name differs — then redeploy.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `SECRET_KEY` | ✅ | JWT signing key (`openssl rand -hex 32`) |
| `DATABASE_URL` | ✅ | `postgresql+asyncpg://user:pass@host/db` |
| `OPENAI_API_KEY` | Optional | Enables live AI forecast; omit → mock data |
| `REDIS_URL` | Optional | Celery broker |
| `CORS_ORIGINS` | Optional | Comma-separated allowed frontend origins |

---

## Development Notes

- **No Expo Router** — routing is plain `useAuth` state in `App.jsx`
- **CSS strategy** — extend `src/styles/index.css` using the token variables; no inline styles
- **Mock-data pattern** — every component/endpoint renders without a backend; API calls fail silently
- **Windows path fix** — `fix-paths.js` normalises `dist/index.html` after `expo export --platform web`
