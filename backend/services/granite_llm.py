"""
IBM Granite LLM Service — Smart Rann Intelligence Platform
Handles all LLM inference calls using IBM Granite models via IBM Cloud WatsonX AI.

System persona: Smart Rann — an IBM Granite-powered sustainable tourism intelligence
system for the Rann of Kutch. Provides evidence-based, data-driven recommendations
for ecological carrying capacity, tourist load management, artisan community linkage,
and sustainable itinerary planning.
"""

import os
import json
import logging
from typing import Optional, Dict, Any, List
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

# ─── IBM WatsonX Configuration ────────────────────────────────────────────────

WATSONX_API_KEY    = os.getenv("IBM_WATSONX_API_KEY", "")
WATSONX_URL        = os.getenv("IBM_WATSONX_URL", "https://us-south.ml.cloud.ibm.com")
WATSONX_PROJECT_ID = os.getenv("IBM_WATSONX_PROJECT_ID", "")
GRANITE_MODEL_ID   = os.getenv("IBM_GRANITE_MODEL_ID", "ibm/granite-4-h-small")

# ─── System Persona ────────────────────────────────────────────────────────────

SMART_RANN_PERSONA = (
    "You are Smart Rann, an IBM Granite-powered sustainable tourism intelligence system "
    "for the Rann of Kutch, Gujarat, India. Your purpose is to protect the fragile saline "
    "desert ecosystem while supporting local communities and enabling responsible tourism. "
    "You have deep knowledge of Kutch ecology, cultural heritage, artisan traditions, and "
    "tourism patterns. Always provide specific, data-backed recommendations. Reference actual "
    "zone names (White Rann, Banni Grasslands, Kala Dungar, Chhari Dhand, Narayan Sarovar, "
    "Dholavira, Mandvi Beach, Bhuj). Include numbers and percentages when available."
)

# ─── Module Routing Keywords ──────────────────────────────────────────────────

MODULE_KEYWORDS = {
    "Crowd Intelligence":     ["visitor", "tourist", "crowd", "load", "peak", "forecast", "footfall", "capacity utilization"],
    "Eco Capacity Guardian":  ["capacity", "zone", "ecological", "biodiversity", "water", "stress", "biodiv", "habitat"],
    "Smart Journey Planner":  ["itinerary", "route", "journey", "travel", "trip", "day", "plan", "visit"],
    "Community Connector":    ["artisan", "craft", "community", "village", "culture", "rogan", "ajrakh", "bandhani", "homestay"],
    "Sustainability Impact":  ["impact", "revenue", "employment", "sustainability", "carbon", "report", "economic"],
}


class GraniteLLMService:
    """
    IBM Granite LLM Service using WatsonX AI SDK.
    Falls back to a deterministic mock if credentials are not configured,
    allowing local development and demo mode without IBM Cloud access.
    """

    def __init__(self):
        self.model = None
        self.is_connected = False
        self._init_watsonx()

    # Known IBM Cloud WatsonX ML endpoint patterns (not CPD)
    _IBM_CLOUD_ML_DOMAINS = ("ml.cloud.ibm.com",)

    # Known CPD / DAI domains that require instance_id + version
    _CPD_DOMAINS = (".dai.cloud.ibm.com", "cpd.", "cp4d.", "cloud.pak")

    @staticmethod
    def _fix_url(url: str) -> str:
        """
        Normalise a WatsonX URL.
        The *.dai.cloud.ibm.com hostnames are the old Data & AI portal URLs —
        they must be rewritten to *.ml.cloud.ibm.com for the inference API.
        e.g. https://au-syd.dai.cloud.ibm.com  →  https://au-syd.ml.cloud.ibm.com
        """
        import re
        return re.sub(r"(https?://)([\w-]+)\.dai\.cloud\.ibm\.com(.*)",
                      r"\1\2.ml.cloud.ibm.com\3", url)

    @staticmethod
    def _is_cpd_url(url: str) -> bool:
        """Return True only if the URL looks like a genuine on-prem CPD endpoint."""
        return any(p in url for p in (".dai.cloud.ibm.com", "cpd.", "cp4d."))

    def _init_watsonx(self):
        """Initialize IBM WatsonX AI client."""
        if not WATSONX_API_KEY or WATSONX_API_KEY == "your_ibm_cloud_api_key_here":
            logger.warning(
                "IBM WatsonX credentials not configured. "
                "Running in demo/mock mode — set IBM_WATSONX_API_KEY in .env to enable real LLM."
            )
            return

        try:
            from ibm_watsonx_ai import Credentials
            from ibm_watsonx_ai.foundation_models import ModelInference
            from ibm_watsonx_ai.foundation_models.schema import TextGenParameters

            # Rewrite *.dai.cloud.ibm.com → *.ml.cloud.ibm.com automatically.
            # The DAI portal URL is the browsing URL; the inference API lives on
            # the *.ml.cloud.ibm.com endpoint. Using the wrong one triggers the
            # SDK's Cloud Pak for Data (CPD) detection and demands a `version`.
            effective_url = self._fix_url(WATSONX_URL)
            if effective_url != WATSONX_URL:
                logger.info(
                    f"Auto-corrected WatsonX URL: {WATSONX_URL} → {effective_url}"
                )

            # instance_id="openshift" explicitly selects IBM Cloud IAM auth,
            # preventing the SDK from falling into the CPD credential path.
            credentials = Credentials(
                url=effective_url,
                api_key=WATSONX_API_KEY,
                instance_id="openshift",
            )

            params = TextGenParameters(
                max_new_tokens=800,
                temperature=0.7,
                top_p=0.9,
                repetition_penalty=1.1,
                stop_sequences=["###", "\n\n\n"],
            )

            self.model = ModelInference(
                model_id=GRANITE_MODEL_ID,
                credentials=credentials,
                project_id=WATSONX_PROJECT_ID,
                params=params,
            )
            self.is_connected = True
            logger.info(f"✅ IBM Granite LLM connected: {GRANITE_MODEL_ID}")

        except ImportError:
            logger.warning("ibm-watsonx-ai package not installed. Running in demo/mock mode.")
        except Exception as exc:
            logger.error(f"Failed to connect to IBM WatsonX: {exc}")

    def generate(self, prompt: str, max_tokens: int = 600) -> str:
        """Generate text using IBM Granite LLM or structured mock fallback."""
        if self.is_connected and self.model:
            return self._call_watsonx(prompt, max_tokens)
        return self._mock_generate(prompt)

    def analyze_query(self, query: str) -> Dict[str, Any]:
        """
        Analyse a natural-language query to determine relevant modules and intent.
        Returns: { modules: List[str], intent: str, domain: str }
        """
        query_lower = query.lower()
        modules = []
        for module, keywords in MODULE_KEYWORDS.items():
            if any(kw in query_lower for kw in keywords):
                modules.append(module)
        if not modules:
            modules = ["Crowd Intelligence", "Eco Capacity Guardian", "Sustainability Impact"]

        # Intent classification
        if any(w in query_lower for w in ["how many", "count", "number", "how much"]):
            intent = "quantitative"
        elif any(w in query_lower for w in ["should", "recommend", "suggest", "advise"]):
            intent = "recommendation"
        elif any(w in query_lower for w in ["why", "reason", "because", "cause"]):
            intent = "explanation"
        elif any(w in query_lower for w in ["what is", "what are", "tell me about"]):
            intent = "information"
        else:
            intent = "general"

        return {"modules": modules, "intent": intent}

    def _call_watsonx(self, prompt: str, max_tokens: int) -> str:
        """Call the real IBM WatsonX Granite model with the Smart Rann persona."""
        try:
            full_prompt = f"{SMART_RANN_PERSONA}\n\n{prompt}"
            response = self.model.generate_text(prompt=full_prompt)
            return response.strip() if response else "No response generated."
        except Exception as exc:
            logger.error(f"WatsonX inference error: {exc}")
            return self._mock_generate(prompt)

    def _mock_generate(self, prompt: str) -> str:
        """
        Rich deterministic mock responses for demo/development mode.
        Context-aware based on prompt keywords — simulates IBM Granite quality.
        """
        prompt_lower = prompt.lower()

        if "tourist load" in prompt_lower or "forecast" in prompt_lower or \
           ("visitor" in prompt_lower and "artisan" not in prompt_lower):
            return (
                "Smart Rann Analysis (Demo Mode): Based on historical tourism patterns in the Rann of Kutch, "
                "peak season (November–February) typically sees a 340% surge in visitor footfall compared to "
                "off-peak months. Currently, the White Rann Viewpoint is operating at 118% of safe capacity "
                "(2,950 vs 2,500 daily limit), and Chhari Dhand Flamingo Sanctuary has exceeded its 300/day cap "
                "by 5%. Recommended intervention: implement a digital timed-entry slot system (6–9 AM and 4–6 PM "
                "windows) reducing peak-hour congestion by approximately 35%. Redirecting 30% of White Rann overflow "
                "to the Banni Grasslands circuit would benefit both ecological stress reduction and local Maldhari "
                "community income. Early morning and late afternoon slots show 40% lower congestion while offering "
                "superior flamingo and wildlife sighting opportunities."
            )

        elif "itinerary" in prompt_lower or "journey" in prompt_lower or \
             ("sustainable" in prompt_lower and "capacity" not in prompt_lower):
            return (
                "Smart Rann Itinerary Intelligence (Demo Mode): For a truly sustainable Kutch experience, "
                "anchor your journey around lesser-known gems — begin at Nirona village to witness Rogan Art "
                "(one of two remaining families globally practising this 400-year-old craft), then traverse "
                "the Banni Grasslands — home to 21 Maldhari pastoralist communities and 250+ bird species. "
                "Reach the White Rann during the golden hour (5:30 PM) rather than midday for a 62% reduction "
                "in footfall congestion. Opt for community homestays in Hodka or Dhordo villages (₹1,200–2,500/night) "
                "over resort accommodation to ensure 80%+ of your spend stays within the local economy. Avoid plastic; "
                "use refillable bottles at community water stations. This route reduces carbon footprint by ~72% versus "
                "a standard package tour and directly supports 4 artisan families."
            )

        elif "capacity" in prompt_lower or "ecological" in prompt_lower or "zone" in prompt_lower:
            return (
                "Smart Rann Eco-Zone Assessment (Demo Mode): Real-time carrying capacity monitoring shows "
                "the Rann ecosystem under significant pressure this season. White Rann Viewpoint (max 2,500/day) "
                "is operating at 118% capacity during peak Rann Utsav weekends — posing serious risk to saline "
                "desert crust integrity. The Chhari Dhand Flamingo Sanctuary is critically stressed with water "
                "table depletion of 2.3m recorded this season and breeding colony disturbance risk HIGH. "
                "Banni Grasslands (biodiversity index 8.6/10) remains the most resilient zone with 30% headroom. "
                "Immediate interventions required: (1) Enforce 500m buffer zones around flamingo nesting sites, "
                "(2) Restrict vehicular access within 2km of White Rann salt flats after 5 PM, "
                "(3) Implement Kala Dungar timed entry — current 88% utilisation approaching threshold."
            )

        elif "artisan" in prompt_lower or "craft" in prompt_lower or "community" in prompt_lower:
            return (
                "Smart Rann Community Intelligence (Demo Mode): Kutch hosts one of India's richest craft "
                "ecosystems — 30+ distinct traditions across 3,200+ artisan families. Priority visits for "
                "sustainable tourism: Dhamadka (Ajrakh block printing — GI-tagged, UNESCO recognised), "
                "Nirona (Rogan Art — only 2 families globally; Copper Bell Ghantdi — only 3 families), "
                "Bhujodi (weaving village — 90% of households use traditional pit-looms), Sumrasar Sheikh "
                "(Ahir embroidery and mirror work — 65-woman self-help group, 100% fair-trade certified). "
                "Each direct village purchase returns 3.2× more income to artisans vs. urban showroom sales. "
                "The Khamir Craft Resource Centre in Bhuj coordinates 3,200+ families and offers certified "
                "artisan connection services. Recommended: 2-hour studio visit minimum for authentic engagement."
            )

        elif "impact" in prompt_lower or "dashboard" in prompt_lower or "report" in prompt_lower:
            return (
                "Smart Rann Impact Assessment (Demo Mode): Current season tourism impact analysis — "
                "Total economic contribution: ₹847 crore, supporting 18,400 direct and 52,000 indirect "
                "livelihoods. Ecological stress indicators are concerning: water stress index at 7.2/10 "
                "(HIGH), biodiversity health score 5.8/10 (DECLINING from 6.4 last season), and 4 of 12 "
                "monitored zones are at or above carrying capacity. Carbon emissions from tourism: 42,000 "
                "tonnes CO₂e this season — primarily from private vehicle transport (68%). Positive trajectory: "
                "sustainable tourist share has risen to 34% (from 21% last year), artisan community direct "
                "income up 28% through linkage programmes, and 3 new community homestay clusters added. "
                "Priority: accelerate shift from resort to homestay accommodation to retain 80%+ revenue locally."
            )

        elif any(w in prompt_lower for w in ["water", "stress", "drought", "table"]):
            return (
                "Smart Rann Water Intelligence (Demo Mode): The Rann of Kutch water system is under severe "
                "seasonal stress. Current water stress index: 7.2/10 (HIGH). Key concerns: Chhari Dhand "
                "wetland water table has dropped 2.3m this season due to increased tourist footfall and "
                "associated infrastructure demand. Banni Grasslands aquifer recharge rate has fallen 18% "
                "over 3 seasons. Recommended: mandate grey-water recycling at all resort properties, "
                "limit tourism infrastructure expansion in the Banni belt, and enforce strict 300/day "
                "visitor cap at Chhari Dhand with advance booking mandatory."
            )

        else:
            return (
                "Smart Rann AI (Demo Mode): The Rann of Kutch is one of India's most extraordinary and "
                "ecologically fragile landscapes — a vast saline desert that transforms into a mirror of the "
                "sky during winter moonlit nights. Home to flamingos, wild asses, migratory birds, and 21 "
                "pastoralist communities, it demands the highest standards of sustainable tourism management. "
                "Current priority: balancing the 246% growth in tourist arrivals (2015–2024) with ecological "
                "preservation targets. Smart Rann provides real-time intelligence across 5 AI modules to help "
                "tourism planners, government authorities, and travellers make evidence-based decisions that "
                "protect this irreplaceable ecosystem for future generations."
            )


# ─── Singleton instance ────────────────────────────────────────────────────────
granite_llm = GraniteLLMService()
