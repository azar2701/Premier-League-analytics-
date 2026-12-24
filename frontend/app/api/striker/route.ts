import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const API = "https://mcp.strikerapi.com/v1";
const SEASON = 2026;
const CACHE_TTL = 12 * 60 * 60 * 1000;

type CacheEntry = { expiresAt: number; data: unknown };
const cache = new Map<string, CacheEntry>();

async function callStriker(endpoint: string, body: Record<string, unknown>, key: string) {
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  const response = await fetch(`${API}/${endpoint}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.STRIKERAPI_API_KEY!,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`StrikerAPI ${endpoint} failed (${response.status}): ${detail.slice(0, 300)}`);
  }

  const payload = await response.json();
  const data = payload?.data ?? payload;
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL });
  return data;
}

export async function GET() {
  const token = process.env.STRIKERAPI_API_KEY;
  if (!token) {
    return NextResponse.json(
      { provider: "StrikerAPI", configured: false, error: "STRIKERAPI_API_KEY is not configured" },
      { status: 503 },
    );
  }

  try {
    const [goals, xg, teamStats] = await Promise.all([
      callStriker("get_leaders", { stat: "goals", season: SEASON, stage: "league", limit: 10 }, "leaders-goals-2026"),
      callStriker("get_leaders", { stat: "xg", season: SEASON, stage: "league", limit: 10 }, "leaders-xg-2026"),
      callStriker("get_team_stats", { season: SEASON }, "team-stats-2026"),
    ]);

    return NextResponse.json({
      provider: "StrikerAPI",
      season: "2026/27",
      seasonStartYear: SEASON,
      fetchedAt: new Date().toISOString(),
      cacheTtlHours: 12,
      goals: (goals as { leaders?: unknown[] }).leaders ?? [],
      xg: (xg as { leaders?: unknown[] }).leaders ?? [],
      teams: (teamStats as { teams?: unknown[] }).teams ?? [],
      notes: {
        xg: "Provider-calculated expected goals from located shots; not an official Premier League metric.",
        teamStats: "Per-match averages; unavailable fields remain null and must not be interpreted as zero.",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        provider: "StrikerAPI",
        configured: true,
        error: error instanceof Error ? error.message : "StrikerAPI request failed",
      },
      { status: 502 },
    );
  }
}
