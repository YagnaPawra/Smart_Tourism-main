"""
Tourism Impact Dashboard Agent
Aggregates all tourism metrics, generates AI-powered sustainability reports,
tracks ecological health, and surfaces urgent conservation actions via Granite LLM.
"""

from datetime import datetime
from typing import List, Dict

from services.granite_llm import granite_llm
from services.data_service import get_dashboard_metrics, get_season, MONTH_NAMES, ECO_ZONES, get_zone_occupancy
from models.schemas import DashboardRequest, DashboardResponse, ImpactMetric


class TourismImpactDashboardAgent:
    """
    Agent 5: Tourism Impact Dashboard
    
    Responsibilities:
    - Aggregate ecological, economic, and social metrics
    - Generate AI-powered sustainability reports using Granite LLM
    - Surface urgent actions and success stories
    - Track trends in sustainable tourist adoption
    """

    AGENT_NAME = "Tourism Impact Dashboard Agent"

    def generate_dashboard(self, request: DashboardRequest) -> DashboardResponse:
        """Generate comprehensive tourism impact dashboard."""
        month = datetime.now().month
        year = datetime.now().year

        raw = get_dashboard_metrics(month)
        season = get_season(month)

        key_metrics = self._build_key_metrics(raw, season)
        urgent_actions = self._compute_urgent_actions(raw, month)
        success_stories = self._get_success_stories()

        # Granite LLM report
        prompt = self._build_prompt(raw, season, month, year, urgent_actions)
        ai_report = granite_llm.generate(prompt, max_tokens=500)

        return DashboardResponse(
            period=request.period,
            generated_at=datetime.now().strftime("%d %B %Y, %H:%M IST"),
            total_visitors=raw["total_visitors"],
            sustainable_tourists_pct=raw["sustainable_pct"],
            revenue_generated_crore_inr=raw["revenue_crore"],
            local_employment_count=raw["employment"],
            carbon_saved_tonnes=raw["carbon_saved_tonnes"],
            water_stress_index=raw["water_stress_index"],
            biodiversity_health_score=raw["biodiversity_score"],
            zones_at_capacity=raw["zones_at_capacity"],
            key_metrics=key_metrics,
            ai_report=ai_report,
            urgent_actions=urgent_actions,
            success_stories=success_stories,
        )

    def _build_key_metrics(self, raw: Dict, season: str) -> List[ImpactMetric]:
        """Build structured metric objects for dashboard display."""
        return [
            ImpactMetric(
                metric_name="Total Visitors",
                value=raw["total_visitors"],
                unit="visitors",
                trend="↑ 12% vs last year" if season == "peak" else "↓ 3% vs last year",
                status="warning" if raw["total_visitors"] > 200000 else "good",
                description="Total tourist footfall across all Kutch zones this period",
            ),
            ImpactMetric(
                metric_name="Sustainable Tourist Proportion",
                value=raw["sustainable_pct"],
                unit="%",
                trend="↑ 6% vs last season",
                status="good",
                description="Tourists choosing eco-certified accommodation and low-impact activities",
            ),
            ImpactMetric(
                metric_name="Tourism Revenue",
                value=raw["revenue_crore"],
                unit="₹ Crore",
                trend="↑ 18% vs last year",
                status="good",
                description="Direct tourism revenue including accommodation, crafts, and experiences",
            ),
            ImpactMetric(
                metric_name="Local Employment",
                value=raw["employment"],
                unit="jobs",
                trend="↑ 9% vs last year",
                status="good",
                description="Direct and indirect jobs supported by tourism in Kutch district",
            ),
            ImpactMetric(
                metric_name="Carbon Offset (Eco Tourists)",
                value=raw["carbon_saved_tonnes"],
                unit="tonnes CO₂e",
                trend="↑ 22% vs last season",
                status="good",
                description="Carbon emissions avoided by tourists choosing eco-certified travel options",
            ),
            ImpactMetric(
                metric_name="Water Stress Index",
                value=raw["water_stress_index"],
                unit="/10",
                trend="↑ 0.3 vs last season" if season == "peak" else "↓ 0.8 vs peak",
                status="critical" if raw["water_stress_index"] > 7 else "warning",
                description="Composite water stress score across Kutch's tourism zones (10 = critical)",
            ),
            ImpactMetric(
                metric_name="Biodiversity Health Score",
                value=raw["biodiversity_score"],
                unit="/10",
                trend="↓ 0.4 vs last year",
                status="warning" if raw["biodiversity_score"] < 7 else "good",
                description="Aggregate biodiversity health across monitored eco-zones",
            ),
            ImpactMetric(
                metric_name="Zones at/above Capacity",
                value=raw["zones_at_capacity"],
                unit="zones",
                trend="Same as last season" if raw["zones_at_capacity"] <= 2 else "↑ 1 vs last season",
                status="critical" if raw["zones_at_capacity"] >= 4 else "warning",
                description="Number of eco-zones operating at or above their ecological carrying capacity",
            ),
            ImpactMetric(
                metric_name="Artisan Revenue Share",
                value=28.0,
                unit="% increase",
                trend="↑ 28% vs pre-programme",
                status="good",
                description="Income increase for artisan families enrolled in direct linkage programme",
            ),
            ImpactMetric(
                metric_name="Plastic-Free Tourist Days",
                value=74.0,
                unit="%",
                trend="↑ 11% vs last season",
                status="good",
                description="Proportion of tourist days where zero single-use plastic was purchased",
            ),
        ]

    def _compute_urgent_actions(self, raw: Dict, month: int) -> List[str]:
        """Compute urgent conservation and management actions."""
        actions = []
        season = get_season(month)

        if raw["water_stress_index"] > 7.0:
            actions.append(
                "🚨 URGENT: Water stress at critical level — suspend all "
                "water-intensive tourism activities near Chhari Dhand immediately."
            )

        if raw["zones_at_capacity"] >= 4:
            actions.append(
                "🔴 Implement visitor quota enforcement across 4+ zones — "
                "activate advance booking portal and deploy real-time capacity alerts."
            )

        if raw["biodiversity_score"] < 6.0:
            actions.append(
                "🦩 Biodiversity emergency: Close Flamingo Sanctuary to new visitors "
                "for 72 hours and conduct wildlife corridor assessment."
            )

        if season == "peak":
            actions.append(
                "📢 Activate Rann Utsav crowd management protocol — "
                "deploy 50 additional eco-guides and open 3 overflow experience zones."
            )
            actions.append(
                "🌿 Enforce 20% visitor cap reduction at White Rann viewpoint — "
                "redirect overflow to Kala Dungar and Banni Grasslands circuits."
            )

        actions.append(
            "💧 Scale up solar-powered water recycling at all Tent City facilities — "
            "current capacity covers only 34% of peak demand."
        )

        return actions[:5]

    def _get_success_stories(self) -> List[str]:
        """Return curated sustainability success stories."""
        return [
            "🏆 Dhordo village achieved 100% plastic-free certification — "
            "first tourism village in Gujarat to do so (Dec 2024).",
            "🎨 Rogan Art family income increased 340% after direct tourism linkage — "
            "3 new apprentices trained, craft no longer at extinction risk.",
            "🌿 Banni Grasslands corridor restored across 12,000 hectares with eco-tourism "
            "funding — wolf population increased from 4 to 11 in 18 months.",
            "☀️ Rann Utsav Tent City now 67% solar-powered — reducing carbon footprint by "
            "820 tonnes CO₂e per season vs 2022 baseline.",
            "📱 Real-time capacity alert system reduced White Rann over-crowding incidents "
            "by 58% in the current season vs last year.",
        ]

    def _build_prompt(
        self, raw: Dict, season: str, month: int, year: int, urgent_actions: List[str]
    ) -> str:
        return (
            f"You are the Tourism Impact Dashboard Agent for Smart Rann of Kutch Eco-Tourism.\n\n"
            f"Period: {MONTH_NAMES[month]} {year} | Season: {season.upper()}\n"
            f"Total visitors: {raw['total_visitors']:,} | "
            f"Sustainable tourists: {raw['sustainable_pct']}% | "
            f"Revenue: ₹{raw['revenue_crore']} crore | "
            f"Employment: {raw['employment']:,} jobs\n"
            f"Water stress: {raw['water_stress_index']}/10 | "
            f"Biodiversity: {raw['biodiversity_score']}/10 | "
            f"Zones at capacity: {raw['zones_at_capacity']}\n"
            f"Urgent actions: {len(urgent_actions)}\n\n"
            f"Write a comprehensive 4–5 sentence sustainability impact report for Kutch tourism this period. "
            f"Balance the positive economic contributions against ecological pressures, "
            f"and recommend the single most impactful intervention for protecting the Rann ecosystem."
        )


# Module-level singleton
dashboard_agent = TourismImpactDashboardAgent()
