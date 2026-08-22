"""
Data Service — Kutch Tourism Analytics
Provides realistic simulated data for all agents based on actual Kutch/Rann patterns.
"""

import random
from datetime import datetime, timedelta
from typing import Dict, List, Any


# ─── Kutch Eco-Zones Registry ─────────────────────────────────────────────────

ECO_ZONES = {
    "White Rann Viewpoint": {
        "zone_type": "Saline Desert",
        "max_daily_capacity": 2500,
        "base_occupancy_pct": {"peak": 0.95, "shoulder": 0.62, "off_peak": 0.28},
        "biodiversity_index": 6.8,
        "water_stress": "High",
        "restrictions": [
            "No vehicles beyond 500m marker after 5 PM",
            "No plastic bags or bottles",
            "Stay on marked paths — salt crust is fragile",
            "No drone flights without Forest Dept permit",
        ],
    },
    "Kala Dungar (Black Hill)": {
        "zone_type": "Highland Viewpoint",
        "max_daily_capacity": 800,
        "base_occupancy_pct": {"peak": 0.88, "shoulder": 0.55, "off_peak": 0.22},
        "biodiversity_index": 7.4,
        "water_stress": "Moderate",
        "restrictions": [
            "Timed entry slots: 6 AM–9 AM and 4 PM–6 PM only",
            "No camping overnight",
            "Group size limit: 30 per guide",
        ],
    },
    "Banni Grasslands": {
        "zone_type": "Grassland Ecosystem",
        "max_daily_capacity": 1200,
        "base_occupancy_pct": {"peak": 0.70, "shoulder": 0.45, "off_peak": 0.18},
        "biodiversity_index": 8.6,
        "water_stress": "Moderate",
        "restrictions": [
            "Guided tours only — no self-drive",
            "Silence zones near Chhari Dhand wetland",
            "Photography restricted near Maldhari camps",
        ],
    },
    "Chhari Dhand Flamingo Sanctuary": {
        "zone_type": "Wetland / Bird Sanctuary",
        "max_daily_capacity": 300,
        "base_occupancy_pct": {"peak": 1.05, "shoulder": 0.72, "off_peak": 0.30},
        "biodiversity_index": 9.2,
        "water_stress": "Critical",
        "restrictions": [
            "Strict 500m buffer from nesting sites",
            "No motorboats — paddle boats only",
            "Visitor cap: 300/day with advance booking mandatory",
            "No entry Oct–Jan (breeding season)",
        ],
    },
    "Mandvi Beach": {
        "zone_type": "Coastal Zone",
        "max_daily_capacity": 5000,
        "base_occupancy_pct": {"peak": 0.80, "shoulder": 0.50, "off_peak": 0.25},
        "biodiversity_index": 6.2,
        "water_stress": "Low",
        "restrictions": [
            "No motorised water sports in turtle nesting zones (Nov–Feb)",
            "Beach clean-up participation encouraged",
        ],
    },
    "Narayan Sarovar Wildlife Sanctuary": {
        "zone_type": "Wildlife Reserve",
        "max_daily_capacity": 600,
        "base_occupancy_pct": {"peak": 0.65, "shoulder": 0.40, "off_peak": 0.15},
        "biodiversity_index": 8.8,
        "water_stress": "High",
        "restrictions": [
            "Safari timings: 6 AM–10 AM and 3 PM–6 PM",
            "No loud music or fireworks",
            "Vehicle speed limit: 20 km/h",
        ],
    },
    "Dholavira (Harappan Site)": {
        "zone_type": "Archaeological / Heritage",
        "max_daily_capacity": 1500,
        "base_occupancy_pct": {"peak": 0.75, "shoulder": 0.48, "off_peak": 0.20},
        "biodiversity_index": 5.5,
        "water_stress": "Moderate",
        "restrictions": [
            "No touching or climbing on excavated structures",
            "Guided tour mandatory",
            "Photography: personal only, no commercial shoots without permission",
        ],
    },
    "Aina Mahal & Bhuj Heritage Zone": {
        "zone_type": "Cultural Heritage",
        "max_daily_capacity": 3000,
        "base_occupancy_pct": {"peak": 0.82, "shoulder": 0.55, "off_peak": 0.30},
        "biodiversity_index": 4.0,
        "water_stress": "Low",
        "restrictions": [
            "Respectful dress code in heritage buildings",
            "No food inside museum premises",
        ],
    },
}


# ─── Artisan Database ─────────────────────────────────────────────────────────

ARTISANS = [
    {
        "artisan_id": "ART001",
        "name": "Sumar Khatri",
        "craft": "Ajrakh Block Printing",
        "village": "Dhamadka",
        "taluka": "Anjar",
        "experience_offered": ["workshop", "studio_visit", "purchase"],
        "languages": ["Kutchi", "Gujarati", "Hindi"],
        "contact": "+91-94265-XXXXX",
        "rating": 4.9,
        "price_per_person_inr": 800,
        "availability": "Daily 9 AM – 5 PM (closed Fridays)",
        "story": (
            "Fifth-generation Ajrakh master whose family survived the 2001 earthquake "
            "and rebuilt their craft in Ajrakhpur. Uses only natural indigo, madder root, "
            "and iron-mud dyes. GI-tagged craft with UNESCO recognition."
        ),
        "impact_metric": "Employs 18 village women, exports to 14 countries",
    },
    {
        "artisan_id": "ART002",
        "name": "Abdul Gafur Khatri",
        "craft": "Rogan Art",
        "village": "Nirona",
        "taluka": "Bhuj",
        "experience_offered": ["live_demonstration", "workshop", "purchase"],
        "languages": ["Kutchi", "Gujarati", "Hindi", "English"],
        "contact": "+91-98254-XXXXX",
        "rating": 5.0,
        "price_per_person_inr": 1200,
        "availability": "By appointment, 10 AM – 4 PM",
        "story": (
            "One of only 2 remaining families in the world practising Rogan Art — "
            "a 400-year-old craft using castor oil paint applied with a metal rod, "
            "never touching the fabric. Presented to President Obama by PM Modi in 2015."
        ),
        "impact_metric": "Last surviving family of this craft globally; 3 generations active",
    },
    {
        "artisan_id": "ART003",
        "name": "Govindbhai Vankar",
        "craft": "Kutchi Weaving (Shawls & Durries)",
        "village": "Bhujodi",
        "taluka": "Bhuj",
        "experience_offered": ["loom_tour", "weaving_lesson", "homestay", "purchase"],
        "languages": ["Kutchi", "Gujarati", "Hindi"],
        "contact": "+91-94274-XXXXX",
        "rating": 4.7,
        "price_per_person_inr": 600,
        "availability": "Daily 8 AM – 7 PM",
        "story": (
            "Bhujodi is a weavers' village where 90% of households weave. "
            "Govindbhai uses traditional pit-looms with hand-spun wool from Banni sheep, "
            "incorporating motifs that map the Rann landscape."
        ),
        "impact_metric": "Village cooperative of 240 weavers; annual revenue ₹1.8 crore",
    },
    {
        "artisan_id": "ART004",
        "name": "Fatima Bai Mutwa",
        "craft": "Ahir Embroidery & Mirror Work",
        "village": "Sumrasar Sheikh",
        "taluka": "Bhuj",
        "experience_offered": ["embroidery_workshop", "village_walk", "purchase"],
        "languages": ["Kutchi", "Gujarati"],
        "contact": "+91-96876-XXXXX",
        "rating": 4.8,
        "price_per_person_inr": 500,
        "availability": "Mon–Sat, 10 AM – 5 PM",
        "story": (
            "Fatima's mirror-work embroidery (Shisha) takes 3–6 months per piece "
            "and fetches ₹8,000–₹45,000 at craft fairs. Each motif tells the story "
            "of a pastoral life in the Rann."
        ),
        "impact_metric": "Self-help group of 65 women artisans; 100% fair-trade certified",
    },
    {
        "artisan_id": "ART005",
        "name": "Ramesh Maharaj",
        "craft": "Copper Bell Making (Ghantdi)",
        "village": "Nirona",
        "taluka": "Bhuj",
        "experience_offered": ["forge_visit", "metal_craft_demo", "purchase"],
        "languages": ["Kutchi", "Gujarati", "Hindi"],
        "contact": "+91-90333-XXXXX",
        "rating": 4.6,
        "price_per_person_inr": 700,
        "availability": "Daily 9 AM – 6 PM",
        "story": (
            "Ghantdi copper bells are made without any tools — purely by hand-forging. "
            "Each bell has a unique tone determined by its shape. Used by Banni pastoralists "
            "to track cattle in the fog-covered Rann. Only 3 families practise this craft."
        ),
        "impact_metric": "Craft recognised by Crafts Council of India; 2 national awards",
    },
    {
        "artisan_id": "ART006",
        "name": "Hussain Sodha",
        "craft": "Bandhani (Tie-Dye)",
        "village": "Anjar",
        "taluka": "Anjar",
        "experience_offered": ["tying_workshop", "dyeing_demo", "purchase"],
        "languages": ["Kutchi", "Gujarati", "Hindi"],
        "contact": "+91-94268-XXXXX",
        "rating": 4.7,
        "price_per_person_inr": 650,
        "availability": "Daily 9 AM – 6 PM",
        "story": (
            "Bandhani sarees require 1,000–100,000 hand-tied knots per piece. "
            "Hussain's family uses natural dyes sourced from pomegranate rind, "
            "turmeric, and lac insects — a practice increasingly rare in the age of chemicals."
        ),
        "impact_metric": "GI-tagged craft; 8 apprentices trained annually",
    },
    {
        "artisan_id": "ART007",
        "name": "Lalabhai Meghwal",
        "craft": "Leather Embroidery (Juttis & Bags)",
        "village": "Dhordo",
        "taluka": "Lakhpat",
        "experience_offered": ["craft_demo", "homestay", "village_tour", "purchase"],
        "languages": ["Kutchi", "Gujarati"],
        "contact": "+91-98244-XXXXX",
        "rating": 4.5,
        "price_per_person_inr": 450,
        "availability": "Mon–Sat, 9 AM – 5 PM",
        "story": (
            "Dhordo village is the base camp of Rann Utsav. Lalabhai's leather juttis "
            "are embroidered with Meghwal tribal motifs using cotton and silk threads. "
            "His homestay offers authentic Kutchi meals cooked in traditional wood-fire earthen pots."
        ),
        "impact_metric": "Homestay host to 300+ tourists/year; income 4x vs farming alone",
    },
]


# ─── Monthly Tourism Data ─────────────────────────────────────────────────────

MONTHLY_VISITOR_DATA = {
    1: {"avg_daily": 8200, "season": "peak", "event": "Rann Utsav"},
    2: {"avg_daily": 6800, "season": "peak", "event": "Rann Utsav"},
    3: {"avg_daily": 3200, "season": "shoulder", "event": None},
    4: {"avg_daily": 1800, "season": "off_peak", "event": None},
    5: {"avg_daily": 900, "season": "off_peak", "event": None},
    6: {"avg_daily": 400, "season": "off_peak", "event": "Monsoon — limited access"},
    7: {"avg_daily": 300, "season": "off_peak", "event": "Monsoon — limited access"},
    8: {"avg_daily": 350, "season": "off_peak", "event": "Monsoon — limited access"},
    9: {"avg_daily": 600, "season": "off_peak", "event": None},
    10: {"avg_daily": 2100, "season": "shoulder", "event": "Pre-Utsav"},
    11: {"avg_daily": 5400, "season": "peak", "event": "Rann Utsav begins"},
    12: {"avg_daily": 7600, "season": "peak", "event": "Rann Utsav — peak"},
}

MONTH_NAMES = {
    1: "January", 2: "February", 3: "March", 4: "April",
    5: "May", 6: "June", 7: "July", 8: "August",
    9: "September", 10: "October", 11: "November", 12: "December",
}


def get_season(month: int) -> str:
    return MONTHLY_VISITOR_DATA.get(month, {}).get("season", "off_peak")


def get_zone_occupancy(zone_name: str, month: int) -> Dict[str, Any]:
    """Calculate current occupancy for a zone based on season."""
    zone = ECO_ZONES.get(zone_name, {})
    season = get_season(month)
    base_pct = zone.get("base_occupancy_pct", {}).get(season, 0.3)
    # Add slight random variation
    variation = random.uniform(-0.05, 0.08)
    occupancy_pct = min(base_pct + variation, 1.25)
    max_cap = zone.get("max_daily_capacity", 1000)
    current = int(max_cap * occupancy_pct)

    if occupancy_pct >= 1.10:
        status = "critical"
    elif occupancy_pct >= 0.85:
        status = "moderate"
    elif occupancy_pct < 0.0:
        status = "closed"
    else:
        status = "safe"

    return {
        "current": current,
        "max": max_cap,
        "pct": round(occupancy_pct * 100, 1),
        "status": status,
    }


def get_dashboard_metrics(month: int) -> Dict[str, Any]:
    """Aggregate dashboard metrics for a given month."""
    season = get_season(month)
    monthly_data = MONTHLY_VISITOR_DATA.get(month, MONTHLY_VISITOR_DATA[10])
    days = 30
    total_visitors = monthly_data["avg_daily"] * days

    return {
        "total_visitors": total_visitors,
        "sustainable_pct": round(random.uniform(28, 42), 1),
        "revenue_crore": round(total_visitors * 0.0000425, 2),
        "employment": 18400 if season == "peak" else 9200,
        "carbon_saved_tonnes": round(total_visitors * 0.0008, 1),
        "water_stress_index": 7.2 if season == "peak" else 4.5,
        "biodiversity_score": 5.8 if season == "peak" else 7.1,
        "zones_at_capacity": 4 if season == "peak" else 1,
    }
