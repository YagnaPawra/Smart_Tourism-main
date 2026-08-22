"""
Ecological Carrying Capacity Agent
Monitors fragile Kutch eco-zones, enforces visitor caps, and generates
biodiversity-based alerts using IBM Granite LLM analysis.
"""

from datetime import datetime
from typing import List, Dict, Any

from services.granite_llm import granite_llm
from services.data_service import ECO_ZONES, get_season, get_zone_occupancy, MONTH_NAMES
from models.schemas import (
    CapacityCheckRequest, CapacityResponse,
    AllZonesResponse, EcoZone, ZoneStatus,
    ImpactMetric
)


class EcologicalCarryingCapacityAgent:
    """
    Agent 3: Ecological Carrying Capacity
    
    Responsibilities:
    - Monitor all Kutch eco-zones in real time
    - Check admission feasibility for proposed visitor numbers
    - Trigger ecological alerts with AI-generated mitigation plans
    - Recommend alternative zones when primary zones are stressed
    """

    AGENT_NAME = "Ecological Carrying Capacity Agent"

    ZONE_ALTERNATIVES = {
        "White Rann Viewpoint": ["Banni Grasslands", "Kala Dungar (Black Hill)"],
        "Chhari Dhand Flamingo Sanctuary": ["Narayan Sarovar Wildlife Sanctuary", "Banni Grasslands"],
        "Kala Dungar (Black Hill)": ["Dholavira (Harappan Site)", "White Rann Viewpoint"],
        "Banni Grasslands": ["Narayan Sarovar Wildlife Sanctuary", "Mandvi Beach"],
        "Narayan Sarovar Wildlife Sanctuary": ["Banni Grasslands", "Khengarpar Forest"],
        "Dholavira (Harappan Site)": ["Aina Mahal & Bhuj Heritage Zone", "Mandvi Beach"],
        "Mandvi Beach": ["Dholavira (Harappan Site)", "Aina Mahal & Bhuj Heritage Zone"],
        "Aina Mahal & Bhuj Heritage Zone": ["Dholavira (Harappan Site)", "Mandvi Beach"],
    }

    def check_capacity(self, request: CapacityCheckRequest) -> CapacityResponse:
        """Check if a zone can admit the proposed visitor count."""
        zone_name = request.zone_name
        proposed = request.proposed_visitor_count

        # Resolve date/month
        month = datetime.now().month
        if request.visit_date:
            try:
                month = datetime.strptime(request.visit_date, "%Y-%m-%d").month
            except ValueError:
                pass

        if zone_name not in ECO_ZONES:
            # Fuzzy match
            for name in ECO_ZONES:
                if zone_name.lower() in name.lower():
                    zone_name = name
                    break

        zone_data = ECO_ZONES.get(zone_name, list(ECO_ZONES.values())[0])
        max_cap = zone_data["max_daily_capacity"]
        occ = get_zone_occupancy(zone_name, month)
        current_load = occ["current"]
        available = max(0, max_cap - current_load)
        post_load = current_load + proposed
        post_pct = round((post_load / max_cap) * 100, 1)

        # Determine admissibility
        is_admissible = proposed <= available and post_pct <= 100

        # Status after admission
        if post_pct >= 110:
            status = ZoneStatus.CRITICAL
        elif post_pct >= 85:
            status = ZoneStatus.MODERATE
        else:
            status = ZoneStatus.SAFE

        # Recommendation
        if is_admissible and status == ZoneStatus.SAFE:
            recommendation = (
                f"✅ Admission approved. {proposed} visitors can enter {zone_name}. "
                f"Post-admission load: {post_load:,} ({post_pct}% of capacity). "
                f"Timed slots recommended for groups over 15."
            )
        elif is_admissible and status == ZoneStatus.MODERATE:
            recommendation = (
                f"⚠️ Conditional admission. {proposed} visitors may enter but capacity will be at "
                f"{post_pct}% — deploy extra rangers and enforce no-go zones near sensitive habitats."
            )
        else:
            recommendation = (
                f"🚫 Admission not recommended. {zone_name} is at {occ['pct']}% capacity already. "
                f"Only {available} additional visitors can be safely accommodated. "
                f"Please divert or reduce group size."
            )

        alternatives = self.ZONE_ALTERNATIVES.get(zone_name, ["Banni Grasslands", "Mandvi Beach"])
        ecological_alerts = self._generate_eco_alerts(zone_name, zone_data, post_pct, month)

        # Granite LLM assessment
        prompt = self._build_prompt(zone_name, zone_data, proposed, post_pct, status, month)
        ai_assessment = granite_llm.generate(prompt, max_tokens=350)

        return CapacityResponse(
            zone_name=zone_name,
            is_admissible=is_admissible,
            current_load=current_load,
            max_capacity=max_cap,
            utilization_pct=occ["pct"],
            status=ZoneStatus(occ["status"]),
            recommendation=recommendation,
            alternative_zones=alternatives,
            ai_assessment=ai_assessment,
            ecological_alerts=ecological_alerts,
        )

    def get_all_zones(self) -> AllZonesResponse:
        """Return status of all monitored eco-zones."""
        month = datetime.now().month
        zones = []
        at_risk_count = 0

        for zone_name, zone_data in ECO_ZONES.items():
            occ = get_zone_occupancy(zone_name, month)
            status = ZoneStatus(occ["status"])
            if status in (ZoneStatus.CRITICAL, ZoneStatus.MODERATE):
                at_risk_count += 1

            zones.append(EcoZone(
                zone_name=zone_name,
                zone_type=zone_data["zone_type"],
                max_daily_capacity=zone_data["max_daily_capacity"],
                current_occupancy=occ["current"],
                capacity_utilization_pct=occ["pct"],
                status=status,
                biodiversity_index=zone_data["biodiversity_index"],
                water_stress_level=zone_data["water_stress"],
                last_updated=datetime.now().strftime("%Y-%m-%d %H:%M IST"),
                restrictions=zone_data["restrictions"],
            ))

        # Sort critical first
        zones.sort(key=lambda z: z.capacity_utilization_pct, reverse=True)

        # Overall pressure assessment
        avg_pct = sum(z.capacity_utilization_pct for z in zones) / len(zones)
        if avg_pct >= 80:
            overall = "CRITICAL — Immediate visitor redistribution required"
        elif avg_pct >= 60:
            overall = "MODERATE — Active monitoring and timed-entry enforcement active"
        else:
            overall = "MANAGEABLE — Sustainable visitor flow; continue monitoring"

        prompt = (
            f"Ecological status of Kutch eco-zones: {at_risk_count} of {len(zones)} zones "
            f"at or above safe capacity. Average utilisation: {avg_pct:.0f}%. Season: {get_season(month)}.\n"
            f"Provide a concise ecological carrying capacity summary and top 3 conservation actions needed."
        )
        ai_summary = granite_llm.generate(prompt, max_tokens=350)

        return AllZonesResponse(
            zones=zones,
            overall_pressure=overall,
            ai_summary=ai_summary,
            total_zones_at_risk=at_risk_count,
        )

    def _generate_eco_alerts(
        self, zone_name: str, zone_data: Dict, post_pct: float, month: int
    ) -> List[str]:
        """Generate zone-specific ecological alerts."""
        alerts = []
        season = get_season(month)

        if zone_data["water_stress"] == "Critical":
            alerts.append(
                f"💧 WATER CRISIS: {zone_name} is in critical water stress — "
                f"visitor activities drawing groundwater must be suspended."
            )
        if zone_data["biodiversity_index"] > 8.5:
            alerts.append(
                f"🦩 HIGH BIODIVERSITY ZONE: Extra buffer zones and silence enforcement "
                f"mandatory — wildlife disturbance risk is HIGH."
            )
        if post_pct > 100:
            alerts.append(
                f"🔴 OVERCAPACITY: Admitting {post_pct:.0f}% of max load risks permanent "
                f"damage to {zone_data['zone_type']} habitat. Divert immediately."
            )
        if season == "peak" and zone_data["biodiversity_index"] > 7.0:
            alerts.append(
                "🌿 PEAK SEASON SENSITIVITY: Flora and fauna are under seasonal stress — "
                "enforce 20% additional buffer on visitor caps."
            )

        return alerts

    def _build_prompt(
        self,
        zone_name: str,
        zone_data: Dict,
        proposed: int,
        post_pct: float,
        status: ZoneStatus,
        month: int,
    ) -> str:
        return (
            f"You are the Ecological Carrying Capacity Agent for Rann of Kutch.\n\n"
            f"Zone: {zone_name} | Type: {zone_data['zone_type']} | "
            f"Biodiversity Index: {zone_data['biodiversity_index']}/10 | "
            f"Water Stress: {zone_data['water_stress']} | Season: {get_season(month)}\n"
            f"Proposed additional visitors: {proposed:,} | Post-admission load: {post_pct}% | "
            f"Status: {status.value.upper()}\n\n"
            f"Provide a concise ecological risk assessment and 2 specific conservation recommendations "
            f"for protecting this zone given the proposed visitor load."
        )


# Module-level singleton
carrying_capacity_agent = EcologicalCarryingCapacityAgent()
