import os
import httpx

class SportmonksProvider:
    BASE_URL = "https://api.sportmonks.com/v3/football"

    def __init__(self):
        self.token = os.getenv("SPORTMONKS_API_TOKEN")
        self.league_id = os.getenv("SPORTMONKS_LEAGUE_ID")

    def configured(self) -> bool:
        return bool(self.token and self.league_id)

    async def get(self, path: str, params: dict | None = None):
        if not self.configured():
            raise RuntimeError("Sportmonks credentials/league are not configured")
        query = {"api_token": self.token, **(params or {})}
        async with httpx.AsyncClient(timeout=25) as client:
            response = await client.get(f"{self.BASE_URL}/{path.lstrip('/')}", params=query)
            response.raise_for_status()
            return response.json()

    # Implement after verifying the subscribed league and season IDs:
    # - discover seasons for league_id
    # - fetch teams, fixtures, standings
    # - fetch fixture statistics and lineups
    # - map provider statistic type IDs to stable internal metric codes
    # - paginate every response and persist raw payloads for auditability
