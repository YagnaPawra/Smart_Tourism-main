"""
Local Artisan & Community Linkage Agent
Connects tourists with Kutch's rich craft ecosystem — artisans, homestays,
cultural experiences — using IBM Granite LLM for personalised recommendations.
"""

from typing import List, Optional
from services.granite_llm import granite_llm
from services.data_service import ARTISANS
from models.schemas import ArtisanSearchRequest, ArtisanResponse, Artisan


class ArtisanCommunityAgent:
    """
    Agent 4: Local Artisan & Community Linkage
    
    Responsibilities:
    - Surface authentic artisan experiences aligned with traveller interests
    - Ensure economic benefits flow directly to communities
    - Highlight endangered craft traditions needing patronage
    - Generate personalised community engagement plans via Granite LLM
    """

    AGENT_NAME = "Local Artisan & Community Linkage Agent"

    COMMUNITY_IMPACT = {
        "total_artisan_families": 3200,
        "crafts_represented": 31,
        "villages_covered": 48,
        "annual_revenue_crore_inr": 124,
        "women_artisans_pct": 62,
        "gi_tagged_crafts": 8,
        "endangered_crafts": ["Rogan Art", "Copper Bell Making (Ghantdi)", "Lippan Art"],
    }

    def find_artisans(self, request: ArtisanSearchRequest) -> ArtisanResponse:
        """Find and recommend artisans matching the tourist's interests."""
        filtered = self._filter_artisans(request)

        if not filtered:
            # Fallback: return all artisans
            filtered = [Artisan(**a) for a in ARTISANS]
        
        # Sort by rating descending
        filtered.sort(key=lambda a: a.rating, reverse=True)

        # Prioritise endangered crafts
        endangered = self.COMMUNITY_IMPACT["endangered_crafts"]
        filtered.sort(key=lambda a: (0 if a.craft in endangered else 1))

        impact_summary = self._generate_impact_summary(filtered)
        prompt = self._build_prompt(request, filtered)
        ai_recommendation = granite_llm.generate(prompt, max_tokens=400)

        return ArtisanResponse(
            total_found=len(filtered),
            artisans=filtered[:6],  # Return top 6
            community_impact_summary=impact_summary,
            ai_recommendation=ai_recommendation,
        )

    def _filter_artisans(self, request: ArtisanSearchRequest) -> List[Artisan]:
        """Filter artisans based on search criteria."""
        results = []

        for artisan_data in ARTISANS:
            artisan = Artisan(**artisan_data)

            # Filter by craft type
            if request.craft_type:
                if request.craft_type.lower() not in artisan.craft.lower():
                    continue

            # Filter by location
            if request.location:
                loc_match = (
                    request.location.lower() in artisan.village.lower()
                    or request.location.lower() in artisan.taluka.lower()
                )
                if not loc_match:
                    continue

            # Filter by experience type
            if request.experience_type:
                if request.experience_type not in artisan.experience_offered:
                    continue

            results.append(artisan)

        return results

    def _generate_impact_summary(self, artisans: List[Artisan]) -> str:
        """Generate a community impact summary for the filtered artisans."""
        total_crafts = len(set(a.craft for a in artisans))
        villages = set(a.village for a in artisans)
        avg_price = (
            sum(a.price_per_person_inr for a in artisans) / len(artisans)
            if artisans else 0
        )
        endangered = [a for a in artisans if a.craft in self.COMMUNITY_IMPACT["endangered_crafts"]]

        summary_parts = [
            f"Found {len(artisans)} artisan(s) across {len(villages)} Kutch village(s) "
            f"representing {total_crafts} unique craft tradition(s).",
        ]

        if endangered:
            craft_names = ", ".join(a.craft for a in endangered)
            summary_parts.append(
                f"⚠️ {len(endangered)} endangered craft(s) included: {craft_names} — "
                f"your patronage directly sustains these irreplaceable traditions."
            )

        summary_parts.append(
            f"Average experience cost: ₹{avg_price:.0f}/person. "
            f"100% of booking revenue goes directly to artisan families — no middlemen."
        )

        overall = self.COMMUNITY_IMPACT
        summary_parts.append(
            f"Khamir network: {overall['total_artisan_families']:,} artisan families | "
            f"{overall['women_artisans_pct']}% women-led | {overall['gi_tagged_crafts']} GI-tagged crafts"
        )

        return " ".join(summary_parts)

    def _build_prompt(self, request: ArtisanSearchRequest, artisans: List[Artisan]) -> str:
        """Build Granite LLM prompt for personalised artisan recommendation."""
        craft_list = ", ".join(set(a.craft for a in artisans[:4]))
        villages = ", ".join(set(a.village for a in artisans[:4]))

        filters = []
        if request.craft_type:
            filters.append(f"craft: {request.craft_type}")
        if request.location:
            filters.append(f"location: {request.location}")
        if request.experience_type:
            filters.append(f"experience: {request.experience_type}")

        filter_str = " | ".join(filters) if filters else "All crafts"

        return (
            f"You are the Artisan & Community Linkage Agent for Kutch eco-tourism.\n\n"
            f"Tourist search: {filter_str}\n"
            f"Matched crafts: {craft_list}\n"
            f"Villages: {villages}\n"
            f"Endangered crafts in results: "
            f"{', '.join(self.COMMUNITY_IMPACT['endangered_crafts'])}\n\n"
            f"Write a warm, culturally-informed recommendation (3–4 sentences) that explains "
            f"why visiting these artisans is an irreplaceable cultural experience and how "
            f"every purchase sustains living heritage in Kutch."
        )


# Module-level singleton
artisan_community_agent = ArtisanCommunityAgent()
