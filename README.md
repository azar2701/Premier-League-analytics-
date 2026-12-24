# Premier League Analytics

Web MVP scaffold for a Premier League analytics platform.

## Current status
- Interactive Next.js dashboard with team selector, season selector, metric filters and team comparison.
- FastAPI backend with health, teams, stats and comparison endpoints.
- Demo dataset is clearly marked as DEMO. It is not live or verified football data.
- Provider adapter boundary is prepared for API-Football. Advanced data such as xG, player statistics and detailed match statistics requires a provider plan that actually covers those fields.

## Stack
- Frontend: Next.js, TypeScript, Recharts
- Backend: Python, FastAPI, Pydantic
- Planned database: PostgreSQL

## Run locally

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:3000

The frontend uses demo values by default. Set `NEXT_PUBLIC_API_URL=http://localhost:8000` to connect it to the backend.

## Configure a data provider
1. Create an API-Football account and confirm that the selected subscription includes the Premier League, the required season, team/player statistics and xG.
2. Copy the API token into `backend/.env` (never put it in a `NEXT_PUBLIC_` variable).
3. Set `API_FOOTBALL_KEY` and `API_FOOTBALL_LEAGUE_ID` in the backend environment.
4. Implement and test season discovery and provider response mapping in `backend/app/providers/api_football.py`.
5. Do not mark a metric as available unless the provider returned it for the relevant fixture/team/season.

## Data quality rules
- Store provider, provider entity ID, season, collection timestamp and raw payload for traceability.
- Distinguish zero from missing/null.
- Keep per-match values separate from season aggregates.
- Normalize rates per 90 only when minutes played are available.
- Never combine provider xG values from different models without labelling the model.
- Cache provider responses and respect rate limits/terms.

## Planned database entities
`seasons`, `teams`, `players`, `fixtures`, `team_match_stats`, `player_match_stats`,
`team_season_stats`, `player_season_stats`, `data_sources`, `sync_runs`.

## Important
This is a starter codebase, not a deployed production service. No live provider credentials or real match data are included.

## API-Football endpoints included
- `/api/teams` — current season team list
- `/api/standings` — current league table
- `/api/fixtures` — fixtures, optionally filtered by provider team ID and recent count
- `/api/team-statistics/{team_id}` — season team statistics

The API key is read only by FastAPI from `backend/.env`. The frontend must never receive the key. Set the current season as the API-Football season year (2026 for season 2026/27). Confirm the account plan includes the Premier League and requested endpoints. Advanced metrics such as xG/PPDA may not be present in the selected plan or endpoint response; unavailable metrics must remain null, not be fabricated.
