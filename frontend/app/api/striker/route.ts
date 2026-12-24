import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const API = "https://mcp.strikerapi.com/v1";
const SEASON = 2026;
const CACHE_SECONDS = 60 * 60 * 72;

type Json = Record<string, unknown>;

async function striker(tool: string, params: Json) {
  const response = await fetch(`${API}/${tool}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.STRIKERAPI_API_KEY!.trim(),
    },
    body: JSON.stringify(params),
    next: { revalidate: CACHE_SECONDS },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`${tool} returned HTTP ${response.status}: ${message.slice(0, 180)}`);
  }

  const payload = await response.json();
  return payload?.data ?? payload;
}

function arrayAt(value: unknown, key: string): unknown[] {
  if (!value || typeof value !== "object") return [];
  const found = (value as Record<string, unknown>)[key];
  return Array.isArray(found) ? found : [];
}

export async function GET() {
  const apiKey = process.env.STRIKERAPI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { provider: "StrikerAPI", configured: false, error: "API key is not configured" },
      { status: 503 },
    );
  }
  // Reject pasted curl commands or multiline values before they reach fetch headers.
  if (/\\s/.test(apiKey) || apiKey.includes("curl") || apiKey.includes("-H")) {
    return NextResponse.json({
      provider: "StrikerAPI",
      configured: true,
      error: "STRIKERAPI_API_KEY must contain only the raw API token, not a curl command or extra text.",
    }, { status: 400 });
  }

  try {
    const [standingsRaw, goalsRaw, assistsRaw, xgRaw, teamStatsRaw, squadRaw] = await Promise.all([
      striker("get_standings", { league: "soccer", season: SEASON }),
      striker("get_leaders", { league: "soccer", stat: "goals", season: SEASON, stage: "league", limit: 10 }),
      striker("get_leaders", { league: "soccer", stat: "assists", season: SEASON, stage: "league", limit: 10 }),
      striker("get_leaders", { league: "soccer", stat: "xg", season: SEASON, stage: "league", limit: 10 }),
      striker("get_team_stats", { league: "soccer", season: SEASON }),
      striker("get_squad", { league: "soccer" }),
    ]);

    const standings = arrayAt(standingsRaw, "standings");
    const teams = arrayAt(teamStatsRaw, "teams");
    const squad = arrayAt(squadRaw, "players");

    return NextResponse.json({
      provider: "StrikerAPI",
      competition: "English Premier League",
      season: "2026/27",
      seasonStartYear: SEASON,
      fetchedAt: new Date().toISOString(),
      sourceUpdatedAt: {
        standings: (standingsRaw as Json)?.table_as_of ?? null,
        squad: (squadRaw as Json)?.updated_at ?? null,
      },
      standings,
      leaders: {
        goals: arrayAt(goalsRaw, "leaders"),
        assists: arrayAt(assistsRaw, "leaders"),
        xg: arrayAt(xgRaw, "leaders"),
      },
      teams,
      squad,
      counts: {
        standings: standings.length,
        goalsLeaders: arrayAt(goalsRaw, "leaders").length,
        assistsLeaders: arrayAt(assistsRaw, "leaders").length,
        xgLeaders: arrayAt(xgRaw, "leaders").length,
        teams: teams.length,
        players: squad.length,
      },
      cacheHours: CACHE_SECONDS / 3600,
      notes: {
        xg: "Provider-calculated expected goals from located shots; not an official Premier League metric.",
        teamStats: (teamStatsRaw as Json)?.method ?? "Per-match team averages; null means unavailable, not zero.",
        squad: "Current registered league squad; player-level season performance is provided separately in the leader lists.",
      },
    }, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch (error) {
    return NextResponse.json({
      provider: "StrikerAPI",
      configured: true,
      error: "StrikerAPI request failed. Check the API token and provider response in server logs.",
    }, { status: 502 });
  }
}
