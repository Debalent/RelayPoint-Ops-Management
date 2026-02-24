"""
RelayPoint FastAPI backend — main application entry point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, tasks, forecast
from app.config import settings

app = FastAPI(
    title="RelayPoint Ops API",
    description="AI-powered hospitality workflow automation backend",
    version="0.1.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# ─── CORS ────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ─────────────────────────────────────────────────────────────────
app.include_router(auth.router,     prefix="/api/auth",     tags=["auth"])
app.include_router(tasks.router,    prefix="/api/tasks",    tags=["tasks"])
app.include_router(forecast.router, prefix="/api/forecast", tags=["forecast"])


@app.get("/api/health", tags=["meta"])
async def health():
    return {"status": "ok", "service": "relaypoint-ops-api"}
