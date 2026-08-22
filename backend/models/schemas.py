"""
Pydantic schemas for Smart Rann of Kutch Eco-Tourism Planner
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from enum import Enum


# ─── Enums ────────────────────────────────────────────────────────────────────

class SeasonType(str, Enum):
    PEAK = "peak"
    OFF_PEAK = "off_peak"
    SHOULDER = "shoulder"


class ZoneStatus(str, Enum):
    SAFE = "safe"
    MODERATE = "moderate"
    CRITICAL = "critical"
    CLOSED = "closed"


class TravelStyle(str, Enum):
    ECO = "eco"
    CULTURAL = "cultural"
    ADVENTURE = "adventure"
    FAMILY = "family"
    PHOTOGRAPHY = "photography"


# ─── Tourist Load Forecasting ─────────────────────────────────────────────────

class TouristLoadRequest(BaseModel):
    month: int = Field(..., ge=1, le=12, description="Month of travel (1–12)")
    year: int = Field(default=2025, ge=2024, le=2030)
    zone: Optional[str] = Field(default="all", description="Specific zone or 'all'")
    num_days: int = Field(default=7, ge=1, le=30, description="Forecast horizon in days")


class ZoneForecast(BaseModel):
    zone_name: str
    expected_visitors: int
    capacity_utilization_pct: float
    status: ZoneStatus
    recommended_max_visitors: int


class TouristLoadResponse(BaseModel):
    forecast_period: str
    total_expected_visitors: int
    peak_day: str
    season_type: SeasonType
    zone_forecasts: List[ZoneForecast]
    ai_insight: str
    alerts: List[str]


# ─── Sustainable Itinerary ────────────────────────────────────────────────────

class ItineraryRequest(BaseModel):
    travel_style: TravelStyle = TravelStyle.ECO
    duration_days: int = Field(default=5, ge=1, le=14)
    group_size: int = Field(default=2, ge=1, le=50)
    interests: List[str] = Field(default=["wildlife", "culture", "crafts"])
    avoid_crowded: bool = Field(default=True)
    start_date: Optional[str] = Field(default=None, description="YYYY-MM-DD")


class ItineraryDay(BaseModel):
    day: int
    title: str
    location: str
    activities: List[str]
    eco_tips: List[str]
    estimated_visitors_today: int
    crowd_level: str
    local_contact: Optional[str] = None


class ItineraryResponse(BaseModel):
    itinerary_id: str
    title: str
    duration_days: int
    carbon_footprint_kg: float
    water_usage_liters: float
    sustainability_score: float = Field(..., ge=0, le=100)
    days: List[ItineraryDay]
    ai_narrative: str
    lesser_known_spots: List[str]


# ─── Ecological Carrying Capacity ─────────────────────────────────────────────

class CapacityCheckRequest(BaseModel):
    zone_name: str
    proposed_visitor_count: int = Field(..., ge=0)
    visit_date: Optional[str] = Field(default=None, description="YYYY-MM-DD")


class EcoZone(BaseModel):
    zone_name: str
    zone_type: str
    max_daily_capacity: int
    current_occupancy: int
    capacity_utilization_pct: float
    status: ZoneStatus
    biodiversity_index: float = Field(..., ge=0, le=10)
    water_stress_level: str
    last_updated: str
    restrictions: List[str]


class CapacityResponse(BaseModel):
    zone_name: str
    is_admissible: bool
    current_load: int
    max_capacity: int
    utilization_pct: float
    status: ZoneStatus
    recommendation: str
    alternative_zones: List[str]
    ai_assessment: str
    ecological_alerts: List[str]


class AllZonesResponse(BaseModel):
    zones: List[EcoZone]
    overall_pressure: str
    ai_summary: str
    total_zones_at_risk: int


# ─── Artisan & Community ──────────────────────────────────────────────────────

class ArtisanSearchRequest(BaseModel):
    craft_type: Optional[str] = Field(default=None, description="e.g. Rogan Art, Ajrakh, Bandhani")
    location: Optional[str] = Field(default=None)
    experience_type: Optional[str] = Field(default=None, description="workshop, homestay, village_tour")
    max_group_size: Optional[int] = Field(default=None)


class Artisan(BaseModel):
    artisan_id: str
    name: str
    craft: str
    village: str
    taluka: str
    experience_offered: List[str]
    languages: List[str]
    contact: str
    rating: float = Field(..., ge=0, le=5)
    price_per_person_inr: int
    availability: str
    story: str
    impact_metric: str


class ArtisanResponse(BaseModel):
    total_found: int
    artisans: List[Artisan]
    community_impact_summary: str
    ai_recommendation: str


# ─── AI Ask / Command Bar ─────────────────────────────────────────────────────

class AIAskRequest(BaseModel):
    query: str = Field(..., min_length=3, description="Natural language question to Smart Rann AI")
    context: Optional[Dict[str, Any]] = Field(default=None, description="Optional additional context")


class AIAskResponse(BaseModel):
    answer: str
    modules_used: List[str]
    confidence: int = Field(..., ge=0, le=100)
    key_factors: List[str]
    recommendations: List[str]
    risk_level: str
    is_mock: bool = Field(default=True)


# ─── Dashboard / Impact ───────────────────────────────────────────────────────

class DashboardRequest(BaseModel):
    period: str = Field(default="current_month", description="current_month | last_30_days | ytd")


class ImpactMetric(BaseModel):
    metric_name: str
    value: float
    unit: str
    trend: str
    status: str
    description: str


class DashboardResponse(BaseModel):
    period: str
    generated_at: str
    total_visitors: int
    sustainable_tourists_pct: float
    revenue_generated_crore_inr: float
    local_employment_count: int
    carbon_saved_tonnes: float
    water_stress_index: float
    biodiversity_health_score: float
    zones_at_capacity: int
    key_metrics: List[ImpactMetric]
    ai_report: str
    urgent_actions: List[str]
    success_stories: List[str]
