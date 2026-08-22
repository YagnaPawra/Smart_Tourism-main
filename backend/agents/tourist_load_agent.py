"""
Tourist Load Forecasting Agent
Uses IBM Granite LLM + historical Kutch tourism data to forecast visitor loads,
identify peak periods, and recommend zone-specific visitor management strategies.
"""

import random
import uuid
from datetime import datetime, timedelta
from typing import List, Dict, Any

from services.granite_llm import granite_llm
from services.data_service import (
    ECO_ZONES, MONTHLY_VISITOR_DATA, MONTH_NAMES,
    get_season, get_zone_occupancy
)
from models.schemas import (
    TouristLoadRequest, TouristLoadResponse,
    ZoneForecast, ZoneStatus, SeasonType
)


class TouristLoadForecastingAgent:
    """
    Agent 1: Tourist Load Forecasting
    
    Responsibilities:
    - Forecast daily and weekly visitor counts per zone
    - Identify peak vs off-peak periods
    - Raise capacity alerts proactively
    - Suggest visitor diversion strategies using Granite LLM
    """

    AGENT_NAME = "Tourist Load Forecasting Agent"

    def forecast(self, request: TouristLoadRequest) -> TouristLoadResponse:
        """Main forecast method — orchestrates data + LLM insights."""
        month = request.month
        year = request.year
        monthly_data = MONTHLY_VISITOR_DATA.get(month, MONTHLY_VISITOR_DATA[10])
        season = get_season(month)

        # ── Compute zone-level forecasts ───────────────────────────────────────
        zone_forecasts = self._compute_zone_forecasts(month, request.zone)

        # ── Identify peak day in forecast window ───────────────────────────────
        peak_day = self._get_peak_day(month, year, request.num_days)

        # ── Total visitor estimate ─────────────────────────────────────────────
        base_daily = monthly_data["avg_daily"]
        weekend_multiplier = 1.35
        total_expected = int(base_daily * request.num_days * random.uniform(0.9, 1.1))

        # ── Build alerts ───────────────────────────────────────────────────────
        alerts = self._generate_alerts(zone_forecasts, season, monthly_data.get("event"))

        # ── Granite LLM insight ────────────────────────────────────────────────
        prompt = self._build_prompt(month, year, season, total_expected, zone_forecasts, alerts)
        ai_insight = granite_llm.generate(prompt, max_tokens=400)

        return TouristLoadResponse(
            forecast_period=f"{MONTH_NAMES[month]} {year} ({request.num_days}-day window)",
            total_expected_visitors=total_expected,
            peak_day=peak_day,
            season_type=SeasonType(season),
            zone_forecasts=zone_forecasts,
            ai_insight=ai_insight,
            alerts=alerts,
        )

    def _compute_zone_forecasts(self, month: int, zone_filter: str) -> List[ZoneForecast]:
        """Generate per-zone forecasts."""
        forecasts = []
        zones = ECO_ZONES if zone_filter == "all" else {
            z: v for z, v in ECO_ZONES.items()
            if zone_filter.lower() in z.lower()
        }

        for zone_name, zone_data in zones.items():
            occ = get_zone_occupancy(zone_name, month)
            max_cap = zone_data["max_daily_capacity"]
            recommended = int(max_cap * 0.80)  # 80% recommended ceiling

            forecasts.append(ZoneForecast(
                zone_name=zone_name,
                expected_visitors=occ["current"],
                capacity_utilization_pct=occ["pct"],
                status=ZoneStatus(occ["status"]),
                recommended_max_visitors=recommended,
            ))

        # Sort by utilisation descending
        forecasts.sort(key=lambda x: x.capacity_utilization_pct, reverse=True)
        return forecasts

    def _get_peak_day(self, month: int, year: int, num_days: int) -> str:
        """Determine likely peak day within forecast window."""
        # Peak is typically a weekend during Rann Utsav season
        base = datetime(year, month, 1)
        # Find first Saturday
        days_to_sat = (5 - base.weekday()) % 7
        peak = base + timedelta(days=days_to_sat)
        if peak.day > min(num_days, 28):
            peak = base + timedelta(days=min(6, num_days - 1))
        return peak.strftime("%A, %d %B %Y")

    def _generate_alerts(
        self, zone_forecasts: List[ZoneForecast], season: str, event: Any
    ) -> List[str]:
        """Generate actionable alerts based on forecasts."""
        alerts = []

        if event:
            alerts.append(f"🎪 Active Event: {event} — expect surge of 30–50% above baseline.")

        for zf in zone_forecasts:
            if zf.status == ZoneStatus.CRITICAL:
                alerts.append(
                    f"🔴 CRITICAL: {zf.zone_name} at {zf.capacity_utilization_pct:.0f}% capacity "
                    f"— implement visitor cap immediately."
                )
            elif zf.status == ZoneStatus.MODERATE:
                alerts.append(
                    f"🟡 MODERATE: {zf.zone_name} at {zf.capacity_utilization_pct:.0f}% — "
                    f"recommend timed-entry slots."
                )

        if season == "peak" and not any("diversion" in a for a in alerts):
            alerts.append(
                "📢 Peak season active: Activate visitor diversion to Banni Grasslands "
                "and Dholavira to reduce pressure on White Rann."
            )

        return alerts[:6]  # Cap at 6 alerts

    def _build_prompt(
        self,
        month: int,
        year: int,
        season: str,
        total: int,
        zone_forecasts: List[ZoneForecast],
        alerts: List[str],
    ) -> str:
        critical_zones = [zf.zone_name for zf in zone_forecasts if zf.status == ZoneStatus.CRITICAL]
        return (
            f"You are the Tourist Load Forecasting Agent for Rann of Kutch eco-tourism management.\n\n"
            f"Forecast period: {MONTH_NAMES[month]} {year} | Season: {season.upper()} | "
            f"Expected visitors: {total:,}\n"
            f"Critical zones: {', '.join(critical_zones) if critical_zones else 'None'}\n"
            f"Active alerts: {len(alerts)}\n\n"
            f"Provide a concise tourist load management insight and 2–3 specific actionable "
            f"recommendations to protect the Kutch ecosystem while maintaining visitor experience."
        )


# Module-level singleton
tourist_load_agent = TouristLoadForecastingAgent()
