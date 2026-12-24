import { NextResponse } from "next/server";

export const revalidate = 900;

const API = "https://api.football-data.org/v4";

export async function GET() {
  const token = process.env.FOOTBALL_DATA_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "FOOTBALL_DATA_TOKEN is not configured", configured: false },
      { status: 503 },
    );
  }

  const headers = { "X-Auth-Token": token };
  const options = { headers, next: { revalidate: 900 } };

  try {
    const [standingsResponse, matchesResponse] = await Promise.all([
      fetch(`${API}/competitions/PL/standings`, options),
      fetch(`${API}/competitions/PL/matches?limit=20`, options),
    ]);

    if (!standingsResponse.ok || !matchesResponse.ok) {
      const failed = !standingsResponse.ok ? standingsResponse : matchesResponse;
      const message = await failed.text();
      return NextResponse.json(
        { error: "Football data provider request failed", status: failed.status, detail: message.slice(0, 500) },
        { status: failed.status === 429 ? 429 : 502 },
      );
    }

    const [standings, matches] = await Promise.all([
      standingsResponse.json(),
      matchesResponse.json(),
    ]);

    return NextResponse.json({
      provider: "football-data.org",
      competition: "Premier League",
      fetchedAt: new Date().toISOString(),
      standings: standings.standings?.find((item: { type: string }) => item.type === "TOTAL")?.table ?? [],
      matches: matches.matches ?? [],
      season: standings.season ?? matches.matches?.[0]?.season ?? null,
      dataMode: "live",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach football-data.org" },
      { status: 502 },
    );
  }
}
