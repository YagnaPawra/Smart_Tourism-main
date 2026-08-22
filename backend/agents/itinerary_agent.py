"""
Sustainable Itinerary Recommendation Agent
Uses IBM Granite LLM to generate personalised, eco-friendly travel itineraries
that prioritise lesser-known spots, reduce ecological impact, and support local communities.
"""

import uuid
import random
from datetime import datetime, timedelta
from typing import List, Dict, Optional

from services.granite_llm import granite_llm
from services.data_service import ECO_ZONES, get_season, get_zone_occupancy, MONTH_NAMES
from models.schemas import (
    ItineraryRequest, ItineraryResponse, ItineraryDay, TravelStyle
)


# ─── Kutch Destination Knowledge Base ────────────────────────────────────────

DESTINATIONS = {
    "eco": [
        {
            "location": "Banni Grasslands",
            "activities": [
                "Guided grassland walk with Maldhari herder",
                "Sunrise bird-watching (250+ species)",
                "Camel safari through Banni landscape",
                "Visit Hodka village community centre",
            ],
            "eco_tips": [
                "Walk softly — the grassland crust is fragile",
                "Silence your phone near Chhari Dhand wetland",
                "Use binoculars, avoid approaching birds within 50m",
            ],
            "local_contact": "Hodka Eco-Tourism Committee: +91-94264-XXXXX",
        },
        {
            "location": "Chhari Dhand Wetland",
            "activities": [
                "Flamingo and pelican observation (paddle boat)",
                "Guided photography walk at golden hour",
                "Meet local Jat fishermen community",
            ],
            "eco_tips": [
                "Stay 500m away from flamingo nesting colonies",
                "No single-use plastics near water",
                "Book in advance — strict 300/day cap",
            ],
            "local_contact": "Forest Range Officer, Nakhatrana: +91-2752-XXXXXX",
        },
        {
            "location": "Narayan Sarovar Sanctuary",
            "activities": [
                "Wildlife safari (wolf, fox, nilgai, desert cat)",
                "Sacred lake circuit walk",
                "Birdwatching at Narayan Sarovar lake edge",
            ],
            "eco_tips": [
                "Safari only during 6–10 AM and 3–6 PM windows",
                "Keep vehicle engine off when observing wildlife",
                "No plastic; carry paper bags for any waste",
            ],
            "local_contact": "Sanctuary office: +91-2839-XXXXXX",
        },
    ],
    "cultural": [
        {
            "location": "Bhuj Old City & Aina Mahal",
            "activities": [
                "Aina Mahal (Hall of Mirrors) — 18th century palace",
                "Hamirsar Lake evening promenade",
                "Bhuj Bazaar for local spices and textiles",
                "Swaminarayan Temple complex tour",
            ],
            "eco_tips": [
                "Walk or use cycle-rickshaw in the old city",
                "Buy directly from artisans, not middlemen",
            ],
            "local_contact": "Bhuj Heritage Walk: +91-94265-XXXXX",
        },
        {
            "location": "Dholavira UNESCO Heritage Site",
            "activities": [
                "Guided tour of 5,000-year-old Harappan city",
                "Explore the world's oldest signboard (Harappan script)",
                "Sunset at the stadium-shaped reservoir",
                "Visit site museum with excavation artefacts",
            ],
            "eco_tips": [
                "Mandatory guided tour — do not touch structures",
                "Carry water from Bhuj; no vendors on-site",
                "Visit on weekdays to avoid crowds",
            ],
            "local_contact": "ASI Dholavira: +91-2836-XXXXXX",
        },
        {
            "location": "Nirona Village",
            "activities": [
                "Rogan Art live demonstration (unique to this village)",
                "Copper Bell (Ghantdi) forging workshop",
                "Lacquer craft (Lippan) wall-art session",
                "Village lunch with local family",
            ],
            "eco_tips": [
                "Buy certified authentic craft — look for GI tag",
                "Avoid haggling; prices reflect weeks of skilled labour",
            ],
            "local_contact": "Nirona Gram Panchayat: +91-94273-XXXXX",
        },
    ],
    "photography": [
        {
            "location": "White Rann at Sunset",
            "activities": [
                "Golden hour photography on the salt flats",
                "Night sky / Milky Way photography (no light pollution)",
                "Silhouette camel photography at dusk",
                "Flamingo flight photography at Chhari Dhand",
            ],
            "eco_tips": [
                "Stay on marked paths — do not walk on salt crust off-trail",
                "No tripods staked into the salt surface",
                "Pack out all waste including lens caps",
            ],
            "local_contact": "Rann Utsav Media Desk: +91-79-XXXXXXXX",
        },
        {
            "location": "Kala Dungar at Sunrise",
            "activities": [
                "360° panoramic photography of Rann",
                "Sunrise timelapse from Black Hill summit",
                "Fox and desert hare wildlife photography",
            ],
            "eco_tips": [
                "Arrive before 6 AM to secure sunrise slot",
                "No drones without Forest Dept permit",
                "Limited parking — carpool or use shared Jeeps",
            ],
            "local_contact": "Kala Dungar Guide Assoc: +91-94262-XXXXX",
        },
    ],
    "family": [
        {
            "location": "Dhordo Village & Rann Utsav Camp",
            "activities": [
                "Tent city experience with traditional Bhungas",
                "Folk music and Garba performance evenings",
                "Camel cart ride across the Rann",
                "Kutchi cuisine cooking class for children",
            ],
            "eco_tips": [
                "Choose eco-certified camps over luxury resorts",
                "Use refill stations; camp bans single-use plastic",
                "Participate in daily camp clean-up walks",
            ],
            "local_contact": "Dhordo Tourism Cell: +91-94265-XXXXX",
        },
        {
            "location": "Mandvi Beach & Vijay Vilas Palace",
            "activities": [
                "Heritage palace tour (filming location of Lagaan)",
                "Beach walk — observe local fishermen at dawn",
                "Traditional dhow (wooden ship) building yard visit",
                "Seafood lunch at local fishermen co-op",
            ],
            "eco_tips": [
                "Join beach clean-up if visiting Nov–Feb (turtle season)",
                "No motorised water sports near turtle nesting zones",
            ],
            "local_contact": "Mandvi Tourism Board: +91-2832-XXXXXX",
        },
    ],
    "adventure": [
        {
            "location": "Great Rann Cycling Expedition",
            "activities": [
                "50km cycle trail from Bhuj to Khavda",
                "Wild camping on Rann edge (with guide)",
                "Sunrise yoga on salt flats",
                "Meeting Fakirani nomads along the route",
            ],
            "eco_tips": [
                "Use biodegradable camping gear",
                "No open fires — use portable stove",
                "Carry all waste out; leave no trace",
            ],
            "local_contact": "Kutch Cycling Club: +91-98254-XXXXX",
        },
    ],
}

LESSER_KNOWN_SPOTS = [
    "Lakhpat Fort — deserted walled city on Pakistan border (only 30 families remain)",
    "Vande Mataram Memorial & Museum, Mandvi — colonial history site",
    "Fulay village — traditional Kutchi architecture, untouched by tourism",
    "Khengarpar forest — dense thorn-scrub with wolves, desert cats, hyenas",
    "Koteshwar Temple at Land's End — confluence of land, river, sea at Gujarat's tip",
    "Bela village — traditional Kutchi Bhunga round-house cluster",
    "Rudra Mata Dam — migratory waterfowl haven in winter",
    "Tuna Port — fossil-rich cliffs; paleontology for enthusiasts",
    "Chhori Dungari — sacred grove tended by Rabari pastoralists",
    "Kanthkot Fort — 8th-century hilltop fort with zero tourist infrastructure",
]


class SustainableItineraryAgent:
    """
    Agent 2: Sustainable Itinerary Recommendation
    
    Responsibilities:
    - Generate multi-day eco-friendly itineraries using Granite LLM
    - Prioritise low-traffic, high-authenticity destinations
    - Calculate carbon footprint and sustainability scores
    - Integrate local artisan and homestay connections
    """

    AGENT_NAME = "Sustainable Itinerary Recommendation Agent"

    def generate_itinerary(self, request: ItineraryRequest) -> ItineraryResponse:
        """Main itinerary generation — orchestrates data + Granite LLM narrative."""
        style_key = request.travel_style.value

        # Resolve start date
        start = datetime.now()
        if request.start_date:
            try:
                start = datetime.strptime(request.start_date, "%Y-%m-%d")
            except ValueError:
                pass

        month = start.month
        season = get_season(month)

        # ── Build day-by-day itinerary ─────────────────────────────────────────
        days = self._build_days(request, style_key, start, month)

        # ── Compute sustainability metrics ─────────────────────────────────────
        carbon = self._estimate_carbon(request)
        water = self._estimate_water(request)
        score = self._sustainability_score(request, season)

        # ── Select lesser-known spots ──────────────────────────────────────────
        num_spots = min(request.duration_days, 4)
        lesser = LESSER_KNOWN_SPOTS[:num_spots]

        # ── Granite LLM narrative ──────────────────────────────────────────────
        prompt = self._build_prompt(request, days, season, score)
        ai_narrative = granite_llm.generate(prompt, max_tokens=500)

        return ItineraryResponse(
            itinerary_id=str(uuid.uuid4())[:8].upper(),
            title=self._make_title(request.travel_style, request.duration_days),
            duration_days=request.duration_days,
            carbon_footprint_kg=carbon,
            water_usage_liters=water,
            sustainability_score=score,
            days=days,
            ai_narrative=ai_narrative,
            lesser_known_spots=lesser,
        )

    def _build_days(
        self, request: ItineraryRequest, style_key: str, start: datetime, month: int
    ) -> List[ItineraryDay]:
        """Construct per-day itinerary items."""
        style_destinations = DESTINATIONS.get(style_key, DESTINATIONS["eco"])
        # Supplement with eco destinations if not enough
        all_destinations = style_destinations + DESTINATIONS["eco"]
        days = []

        for day_num in range(1, request.duration_days + 1):
            dest_idx = (day_num - 1) % len(all_destinations)
            dest = all_destinations[dest_idx]
            visit_date = start + timedelta(days=day_num - 1)
            zone_occ = get_zone_occupancy(dest["location"], month)

            # Limit activities based on group size
            max_activities = 3 if request.group_size > 10 else 4
            activities = dest["activities"][:max_activities]

            days.append(ItineraryDay(
                day=day_num,
                title=f"Day {day_num} — {dest['location']}",
                location=dest["location"],
                activities=activities,
                eco_tips=dest["eco_tips"],
                estimated_visitors_today=zone_occ["current"],
                crowd_level=zone_occ["status"],
                local_contact=dest.get("local_contact"),
            ))

        return days

    def _estimate_carbon(self, request: ItineraryRequest) -> float:
        """Estimate carbon footprint in kg CO2e for the itinerary."""
        # Base: 2.1 kg/person/day for eco travel vs 8.5 for standard
        if request.travel_style == TravelStyle.ECO:
            base = 1.8
        elif request.travel_style == TravelStyle.ADVENTURE:
            base = 2.5
        else:
            base = 2.2
        return round(base * request.duration_days * request.group_size, 1)

    def _estimate_water(self, request: ItineraryRequest) -> float:
        """Estimate water usage in litres."""
        # Kutch is water-stressed — 35L/person/day eco-conscious vs 120L standard resort
        if request.travel_style == TravelStyle.ECO:
            base = 38.0
        else:
            base = 52.0
        return round(base * request.duration_days * request.group_size, 0)

    def _sustainability_score(self, request: ItineraryRequest, season: str) -> float:
        """Compute 0–100 sustainability score."""
        base = 75.0
        if request.travel_style == TravelStyle.ECO:
            base += 15
        if request.avoid_crowded:
            base += 5
        if season == "off_peak":
            base += 5  # Reduce pressure on peak zones
        if request.group_size <= 4:
            base += 3
        elif request.group_size > 20:
            base -= 8
        return min(round(base, 1), 100.0)

    def _make_title(self, style: TravelStyle, days: int) -> str:
        titles = {
            TravelStyle.ECO: f"{days}-Day Kutch Eco-Journey",
            TravelStyle.CULTURAL: f"{days}-Day Cultural Immersion in Kutch",
            TravelStyle.ADVENTURE: f"{days}-Day Kutch Adventure Trail",
            TravelStyle.FAMILY: f"{days}-Day Family Kutch Discovery",
            TravelStyle.PHOTOGRAPHY: f"{days}-Day Kutch Photography Expedition",
        }
        return titles.get(style, f"{days}-Day Kutch Itinerary")

    def _build_prompt(
        self,
        request: ItineraryRequest,
        days: List[ItineraryDay],
        season: str,
        score: float,
    ) -> str:
        locations = ", ".join(d.location for d in days[:4])
        return (
            f"You are the Sustainable Itinerary Agent for Rann of Kutch eco-tourism.\n\n"
            f"Itinerary: {request.duration_days}-day {request.travel_style.value} trip | "
            f"Group: {request.group_size} | Season: {season} | "
            f"Sustainability Score: {score}/100\n"
            f"Key locations: {locations}\n\n"
            f"Write a vivid, inspiring 3–4 sentence narrative about this sustainable Kutch itinerary, "
            f"highlighting why choosing eco-travel here protects the fragile saline desert ecosystem "
            f"and empowers local Kutchi communities."
        )


# Module-level singleton
itinerary_agent = SustainableItineraryAgent()
