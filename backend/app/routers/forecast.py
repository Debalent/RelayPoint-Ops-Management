"""
app/routers/forecast.py — AI demand forecast endpoints

Uses LangChain + OpenAI to generate staffing recommendations.
Falls back to a static mock response if the API key is not configured.
"""
from __future__ import annotations
import json
from datetime import date, datetime
from typing import List
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.config import settings
from app.routers.auth import get_current_user, TokenData

router = APIRouter()

# ─── Schemas ─────────────────────────────────────────────────────────────────

class ForecastHour(BaseModel):
    hour: str          # "HH:MM"
    label: str         # "6am"
    demand: int        # 0-100 relative demand index
    staff: int         # 0-100 relative staffing index


class ForecastResponse(BaseModel):
    date: str
    property_id: str
    hours: List[ForecastHour]
    ai_summary: str
    generated_at: str


# ─── Mock data (used when OpenAI key is absent) ───────────────────────────────

MOCK_HOURS: List[ForecastHour] = [
    ForecastHour(hour="06:00", label="6am",  demand=42, staff=38),
    ForecastHour(hour="08:00", label="8am",  demand=78, staff=70),
    ForecastHour(hour="10:00", label="10am", demand=65, staff=65),
    ForecastHour(hour="12:00", label="12pm", demand=90, staff=80),
    ForecastHour(hour="14:00", label="2pm",  demand=85, staff=80),
    ForecastHour(hour="16:00", label="4pm",  demand=72, staff=70),
    ForecastHour(hour="18:00", label="6pm",  demand=95, staff=85),
    ForecastHour(hour="20:00", label="8pm",  demand=88, staff=80),
    ForecastHour(hour="22:00", label="10pm", demand=55, staff=55),
]

MOCK_SUMMARY = (
    "Peak demand expected 6pm–9pm. Consider adding 1–2 F&B staff for dinner service. "
    "Housekeeping load is highest 10am–2pm — ensure 10/10 staff coverage. "
    "Engineering team is adequately staffed for today's occupancy (87%)."
)


async def _ai_forecast(context: dict) -> ForecastResponse:
    """Call LangChain/OpenAI to generate a staffing forecast."""
    try:
        from langchain_openai import ChatOpenAI
        from langchain.schema import HumanMessage, SystemMessage

        llm = ChatOpenAI(
            model="gpt-4o-mini",
            temperature=0.2,
            openai_api_key=settings.openai_api_key,
        )

        system_prompt = (
            "You are a hospitality operations AI. Given hotel context, produce a staffing "
            "demand forecast as JSON: {hours: [{hour, label, demand, staff}], summary: str}. "
            "demand and staff are 0-100 relative indices."
        )
        user_prompt = (
            f"Hotel context: occupancy={context['occupancy']}%, "
            f"date={context['date']}, total_rooms={context['total_rooms']}. "
            "Return only valid JSON."
        )

        response = await llm.ainvoke([
            SystemMessage(content=system_prompt),
            HumanMessage(content=user_prompt),
        ])

        data = json.loads(response.content)
        hours = [ForecastHour(**h) for h in data["hours"]]
        return ForecastResponse(
            date=context["date"],
            property_id="default",
            hours=hours,
            ai_summary=data.get("summary", ""),
            generated_at=datetime.utcnow().isoformat(),
        )
    except Exception:
        # Gracefully degrade to mock
        return ForecastResponse(
            date=context["date"],
            property_id="default",
            hours=MOCK_HOURS,
            ai_summary=MOCK_SUMMARY,
            generated_at=datetime.utcnow().isoformat(),
        )


# ─── Routes ──────────────────────────────────────────────────────────────────

@router.get("/today", response_model=ForecastResponse)
async def forecast_today(
    occupancy: int = 87,
    total_rooms: int = 200,
    _user: TokenData = Depends(get_current_user),
):
    """
    Returns today's AI demand forecast.
    If OPENAI_API_KEY is not configured, returns mock data.
    """
    if not settings.openai_api_key:
        return ForecastResponse(
            date=str(date.today()),
            property_id="default",
            hours=MOCK_HOURS,
            ai_summary=MOCK_SUMMARY,
            generated_at=datetime.utcnow().isoformat(),
        )

    return await _ai_forecast({
        "date": str(date.today()),
        "occupancy": occupancy,
        "total_rooms": total_rooms,
    })
