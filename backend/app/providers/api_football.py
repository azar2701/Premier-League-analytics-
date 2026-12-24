import os
import httpx
from typing import Any

class ApiFootballProvider:
    """API-Football v3 adapter. API key stays server-side."""
    BASE_URL = "https://v3.football.api-sports.io"

    def __init__(self):
        self.api_key = os.getenv("API_FOOTBALL_KEY")
        self.base_url = os.getenv("API_FOOTBALL_BASE_URL", self.BASE_URL)
        self.league_id = os.getenv("API_FOOTBALL_LEAGUE_ID", "39")
        self.season = os.getenv("API_FOOTBALL_SEASON", "2026")

    def configured(self) -> bool:
        return bool(self.api_key)

    async def get(self, endpoint: str, params: dict[str, Any] | None = None):
        if not self.configured():
            raise RuntimeError("API_FOOTBALL_KEY is not configured")
        headers = {"x-apisports-key": self.api_key}
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.get(
                f"{self.base_url}/{endpoint.lstrip('/')}",
                headers=headers,
                params=params or {},
            )
            response.raise_for_status()
            payload = response.json()
        if payload.get("errors"):
            raise RuntimeError(f"API-Football returned errors: {payload['errors']}")
        return payload

    async def league_teams(self):
        return await self.get("teams", {"league": self.league_id, "season": self.season})

    async def standings(self):
        return await self.get("standings", {"league": self.league_id, "season": self.season})

    async def fixtures(self, team_id: int | None = None, last: int | None = None):
        params = {"league": self.league_id, "season": self.season}
        if team_id is not None:
            params["team"] = team_id
        if last is not None:
            params["last"] = last
        return await self.get("fixtures", params)

    async def team_statistics(self, team_id: int):
        return await self.get("teams/statistics", {
            "league": self.league_id, "season": self.season, "team": team_id
        })

    async def fixture_statistics(self, fixture_id: int):
        return await self.get("fixtures/statistics", {"fixture": fixture_id})

    async def fixture_events(self, fixture_id: int):
        return await self.get("fixtures/events", {"fixture": fixture_id})

    async def fixture_lineups(self, fixture_id: int):
        return await self.get("fixtures/lineups", {"fixture": fixture_id})

    async def players(self, team_id: int, page: int = 1):
        return await self.get("players", {
            "league": self.league_id, "season": self.season,
            "team": team_id, "page": page
        })
