"""
Smart Rann of Kutch — Eco-Tourism & Carrying Capacity Planner
FastAPI Backend — Main Application Entry Point

Exposes REST API endpoints for all 5 AI agents:
  1. /api/tourist-load      — Tourist Load Forecasting Agent
  2. /api/itinerary         — Sustainable Itinerary Agent
  3. /api/capacity          — Ecological Carrying Capacity Agent
  4. /api/artisans          — Artisan & Community Linkage Agent
  5. /api/dashboard         — Tourism Impact Dashboard Agent
"""

import logging
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
import os

load_dotenv()

# ─── Agent imports ────────────────────────────────────────────────────────────
from agents.tourist_load_agent import tourist_load_agent
from agents.itinerary_agent import itinerary_agent
from agents.carrying_capacity_agent import carrying_capacity_agent
from agents.artisan_community_agent import artisan_community_agent
from agents.dashboard_agent import dashboard_agent

# ─── Schema imports ───────────────────────────────────────────────────────────
from models.schemas import (
    TouristLoadRequest, TouristLoadResponse,
    ItineraryRequest, ItineraryResponse,
    CapacityCheckRequest, CapacityResponse, AllZonesResponse,
    ArtisanSearchRequest, ArtisanResponse,
    DashboardRequest, DashboardResponse,
    AIAskRequest, AIAskResponse,
)

# ─── Logging ──────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(name)s | %(levelname)s | %(message)s"
)
logger = logging.getLogger(__name__)

# ─── App setup ────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Smart Rann of Kutch — Eco-Tourism & Carrying Capacity Planner",
    description=(
        "Agentic AI platform powered by IBM Granite LLM + IBM Cloud. "
        "Manages tourist load, recommends sustainable itineraries, and protects "
        "ecologically sensitive zones in Kutch and surrounding regions."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Health ───────────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "Smart Rann of Kutch Eco-Tourism Planner",
        "status": "operational",
        "version": "1.0.0",
        "agents": [
            "Tourist Load Forecasting Agent",
            "Sustainable Itinerary Recommendation Agent",
            "Ecological Carrying Capacity Agent",
            "Local Artisan & Community Linkage Agent",
            "Tourism Impact Dashboard Agent",
        ],
        "llm": "IBM Granite via WatsonX AI",
    }


@app.get("/health", tags=["Health"])
async def health():
    from services.granite_llm import granite_llm
    return {
        "status": "healthy",
        "llm_connected": granite_llm.is_connected,
        "llm_model": "ibm/granite-13b-instruct-v2",
        "mode": "live" if granite_llm.is_connected else "mock",
    }


# ─── Agent 1: Tourist Load Forecasting ───────────────────────────────────────

@app.post(
    "/api/tourist-load/forecast",
    response_model=TouristLoadResponse,
    tags=["Tourist Load Forecasting Agent"],
    summary="Forecast tourist load for Kutch zones",
)
async def forecast_tourist_load(request: TouristLoadRequest):
    """
    **Tourist Load Forecasting Agent**
    
    Forecasts visitor counts per zone, identifies peak periods,
    raises capacity alerts, and provides AI-driven management insights.
    """
    try:
        logger.info(f"[TouristLoad] Forecast for month={request.month}, zone={request.zone}")
        result = tourist_load_agent.forecast(request)
        return result
    except Exception as exc:
        logger.error(f"[TouristLoad] Error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(exc))


# ─── Agent 2: Sustainable Itinerary ──────────────────────────────────────────

@app.post(
    "/api/itinerary/generate",
    response_model=ItineraryResponse,
    tags=["Sustainable Itinerary Agent"],
    summary="Generate a sustainable eco-tourism itinerary",
)
async def generate_itinerary(request: ItineraryRequest):
    """
    **Sustainable Itinerary Recommendation Agent**
    
    Generates personalised eco-friendly multi-day itineraries using IBM Granite LLM,
    prioritising lesser-known sites, local stays, and minimal ecological impact.
    """
    try:
        logger.info(f"[Itinerary] Generating {request.duration_days}-day {request.travel_style} itinerary")
        result = itinerary_agent.generate_itinerary(request)
        return result
    except Exception as exc:
        logger.error(f"[Itinerary] Error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(exc))


# ─── Agent 3: Ecological Carrying Capacity ────────────────────────────────────

@app.get(
    "/api/capacity/zones",
    response_model=AllZonesResponse,
    tags=["Ecological Carrying Capacity Agent"],
    summary="Get real-time status of all eco-zones",
)
async def get_all_zones():
    """
    **Ecological Carrying Capacity Agent**
    
    Returns real-time carrying capacity status for all monitored Kutch eco-zones,
    with biodiversity indices, water stress levels, and AI-generated conservation summaries.
    """
    try:
        logger.info("[Capacity] Fetching all zone statuses")
        result = carrying_capacity_agent.get_all_zones()
        return result
    except Exception as exc:
        logger.error(f"[Capacity] Error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(exc))


@app.post(
    "/api/capacity/check",
    response_model=CapacityResponse,
    tags=["Ecological Carrying Capacity Agent"],
    summary="Check if a zone can admit proposed visitor count",
)
async def check_zone_capacity(request: CapacityCheckRequest):
    """
    **Ecological Carrying Capacity Agent — Admission Check**
    
    Checks whether a specific zone can safely admit the proposed number of visitors,
    providing ecological risk assessment and alternative zone suggestions.
    """
    try:
        logger.info(f"[Capacity] Checking {request.proposed_visitor_count} visitors for {request.zone_name}")
        result = carrying_capacity_agent.check_capacity(request)
        return result
    except Exception as exc:
        logger.error(f"[Capacity] Error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(exc))


# ─── Agent 4: Artisan & Community Linkage ────────────────────────────────────

@app.post(
    "/api/artisans/search",
    response_model=ArtisanResponse,
    tags=["Artisan & Community Linkage Agent"],
    summary="Discover Kutch artisans and community experiences",
)
async def search_artisans(request: ArtisanSearchRequest):
    """
    **Local Artisan & Community Linkage Agent**
    
    Surfaces authentic Kutch artisan experiences — workshops, homestays, village tours —
    with IBM Granite LLM generating culturally rich, personalised recommendations.
    """
    try:
        logger.info(f"[Artisan] Search: craft={request.craft_type}, location={request.location}")
        result = artisan_community_agent.find_artisans(request)
        return result
    except Exception as exc:
        logger.error(f"[Artisan] Error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(exc))


@app.get(
    "/api/artisans/all",
    response_model=ArtisanResponse,
    tags=["Artisan & Community Linkage Agent"],
    summary="Get all featured Kutch artisans",
)
async def get_all_artisans():
    """Return all featured artisans with community impact summary."""
    try:
        result = artisan_community_agent.find_artisans(ArtisanSearchRequest())
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


# ─── Agent 5: Tourism Impact Dashboard ───────────────────────────────────────

@app.post(
    "/api/dashboard/report",
    response_model=DashboardResponse,
    tags=["Tourism Impact Dashboard Agent"],
    summary="Generate comprehensive tourism impact report",
)
async def get_dashboard_report(request: DashboardRequest):
    """
    **Tourism Impact Dashboard Agent**
    
    Aggregates all tourism metrics — ecological health, economic impact, social outcomes —
    and generates an AI sustainability report powered by IBM Granite LLM.
    """
    try:
        logger.info(f"[Dashboard] Generating report for period={request.period}")
        result = dashboard_agent.generate_dashboard(request)
        return result
    except Exception as exc:
        logger.error(f"[Dashboard] Error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(exc))


@app.get(
    "/api/dashboard/quick",
    tags=["Tourism Impact Dashboard Agent"],
    summary="Quick dashboard snapshot",
)
async def quick_dashboard():
    """Return a quick dashboard snapshot with current month data."""
    try:
        result = dashboard_agent.generate_dashboard(DashboardRequest(period="current_month"))
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


# ─── Agent 6: AI Command Bar / Ask ───────────────────────────────────────────

@app.post(
    "/api/ai/ask",
    response_model=AIAskResponse,
    tags=["AI Command Bar"],
    summary="Natural-language query to Smart Rann AI",
)
async def ai_ask(request: AIAskRequest):
    """
    **Smart Rann AI Command Bar**

    Accepts any natural-language question about tourism, ecology, artisans, or capacity.
    Routes the query to the relevant agents, synthesises their data, and returns a
    structured IBM Granite–powered answer.
    """
    from services.granite_llm import granite_llm
    from services.data_service import get_dashboard_metrics, ECO_ZONES
    from datetime import datetime

    try:
        logger.info(f"[AIAsk] Query: {request.query[:80]}")
        query_lower = request.query.lower()

        # ── Determine which modules are relevant ──────────────────────────────
        modules_used = []
        if any(w in query_lower for w in ["visitor", "tourist", "crowd", "load", "peak", "forecast"]):
            modules_used.append("Crowd Intelligence")
        if any(w in query_lower for w in ["capacity", "zone", "ecological", "biodiversity", "water", "stress"]):
            modules_used.append("Eco Capacity Guardian")
        if any(w in query_lower for w in ["itinerary", "route", "journey", "travel", "trip", "day", "plan"]):
            modules_used.append("Smart Journey Planner")
        if any(w in query_lower for w in ["artisan", "craft", "community", "village", "culture", "rogan", "ajrakh"]):
            modules_used.append("Community Connector")
        if any(w in query_lower for w in ["impact", "revenue", "employment", "sustainability", "carbon", "report"]):
            modules_used.append("Sustainability Impact")
        if not modules_used:
            modules_used = ["Crowd Intelligence", "Eco Capacity Guardian", "Sustainability Impact"]

        # ── Gather context data ───────────────────────────────────────────────
        current_month = datetime.now().month
        metrics = get_dashboard_metrics(current_month)
        zone_statuses = []
        for zname, zdata in list(ECO_ZONES.items())[:4]:
            from services.data_service import get_zone_occupancy
            occ = get_zone_occupancy(zname, current_month)
            zone_statuses.append(f"{zname}: {occ['status']} ({occ['pct']}%)")

        context_str = (
            f"Current month: {current_month}. "
            f"Total visitors: {metrics['total_visitors']:,}. "
            f"Water stress: {metrics['water_stress_index']}/10. "
            f"Zones at capacity: {metrics['zones_at_capacity']}. "
            f"Sustainable tourist %: {metrics['sustainable_pct']}%. "
            f"Zone statuses: {'; '.join(zone_statuses)}."
        )

        # ── Build prompt ──────────────────────────────────────────────────────
        prompt = (
            f"You are Smart Rann, an IBM Granite-powered sustainable tourism intelligence "
            f"system for the Rann of Kutch.\n\n"
            f"Current data context: {context_str}\n\n"
            f"User question: {request.query}\n\n"
            f"Modules consulted: {', '.join(modules_used)}\n\n"
            f"Provide a concise, evidence-based answer with specific numbers from the context. "
            f"Focus on sustainability and ecological impact."
        )

        # ── Determine risk level ──────────────────────────────────────────────
        wsi = metrics["water_stress_index"]
        zac = metrics["zones_at_capacity"]
        if zac >= 4 or wsi >= 8:
            risk_level = "critical"
        elif zac >= 2 or wsi >= 6:
            risk_level = "high"
        elif zac >= 1 or wsi >= 4:
            risk_level = "moderate"
        else:
            risk_level = "low"

        # ── Generate answer ───────────────────────────────────────────────────
        answer = granite_llm.generate(prompt, max_tokens=500)

        # ── Mock structured output ────────────────────────────────────────────
        key_factors = [
            f"Water Stress Index: {wsi}/10",
            f"{zac} of 12 zones at/near capacity",
            f"{metrics['sustainable_pct']}% tourists choosing sustainable options",
            f"Peak season: {metrics.get('season', 'active')} conditions",
        ]
        recommendations = [
            "Implement timed-entry slots for White Rann (6–9 AM and 4–6 PM)",
            "Redirect 30% overflow traffic to Banni Grasslands circuit",
            "Promote community homestays for 80% local economic retention",
        ]

        return AIAskResponse(
            answer=answer,
            modules_used=modules_used,
            confidence=85 if not granite_llm.is_connected else 92,
            key_factors=key_factors,
            recommendations=recommendations,
            risk_level=risk_level,
            is_mock=not granite_llm.is_connected,
        )

    except Exception as exc:
        logger.error(f"[AIAsk] Error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(exc))


# ─── Exception handlers ───────────────────────────────────────────────────────

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Check server logs."},
    )
