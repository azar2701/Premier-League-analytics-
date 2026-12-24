from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from .demo_data import TEAMS, TEAM_STATS
from .providers.api_football import ApiFootballProvider

app = FastAPI(title="Premier League Analytics API", version="0.2.0")
provider = ApiFootballProvider()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {
        "status": "ok",
        "provider": "api-football",
        "provider_configured": provider.configured(),
        "season": provider.season,
        "data_mode": "live" if provider.configured() else "demo",
    }

@app.get("/api/teams")
async def teams(season: str = Query(default="2026")):
    if provider.configured():
        try:
            result = await provider.league_teams()
            return {"season": season, "data_mode": "live", "items": result.get("response", [])}
        except Exception as exc:
            raise HTTPException(status_code=502, detail=f"Provider request failed: {exc}")
    return {"season": season, "data_mode": "demo", "items": TEAMS,
            "warning": "Configure API_FOOTBALL_KEY to retrieve live data."}

@app.get("/api/standings")
async def standings():
    if not provider.configured():
        return {"data_mode": "demo", "items": [], "warning": "API-Football key required."}
    try:
        result = await provider.standings()
        return {"data_mode": "live", "items": result.get("response", [])}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Provider request failed: {exc}")

@app.get("/api/fixtures")
async def fixtures(team_id: int | None = None, last: int | None = None):
    if not provider.configured():
        return {"data_mode": "demo", "items": [], "warning": "API-Football key required."}
    try:
        result = await provider.fixtures(team_id=team_id, last=last)
        return {"data_mode": "live", "items": result.get("response", [])}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Provider request failed: {exc}")

@app.get("/api/team-statistics/{team_id}")
async def live_team_statistics(team_id: int):
    if not provider.configured():
        raise HTTPException(status_code=503, detail="API_FOOTBALL_KEY is not configured")
    try:
        result = await provider.team_statistics(team_id)
        return {"data_mode": "live", "item": result.get("response")}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Provider request failed: {exc}")

@app.get("/api/stats/{team_id}")
def team_stats(team_id: str, season: str = "2026/27", split: str = "overall"):
    if team_id not in TEAM_STATS:
        raise HTTPException(status_code=404, detail="Team not found")
    if split not in ("overall", "home", "away"):
        raise HTTPException(status_code=400, detail="split must be overall, home or away")
    return {"team_id": team_id, "season": season, "split": split, "data_mode": "demo",
            "warning": "Illustrative fallback only; live stats use /api/team-statistics/{provider_team_id}.",
            "stats": TEAM_STATS[team_id]}

@app.get("/api/compare")
def compare(team_a: str, team_b: str, season: str = "2026/27"):
    if team_a not in TEAM_STATS or team_b not in TEAM_STATS:
        raise HTTPException(status_code=404, detail="Unknown team")
    keys = ["goals_for", "goals_against", "xg", "xga", "possession", "shots_per_match", "clean_sheets"]
    return {"season": season, "data_mode": "demo", "warning": "Illustrative values only.",
            "teams": [{"team": team_a, **{k: TEAM_STATS[team_a][k] for k in keys}},
                      {"team": team_b, **{k: TEAM_STATS[team_b][k] for k in keys}}]}
