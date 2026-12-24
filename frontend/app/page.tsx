"use client";

import { useEffect, useState } from "react";

type Standing = {
  position: number;
  team: { name: string; shortName?: string };
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
};
type Match = {
  id: number;
  utcDate: string;
  status: string;
  homeTeam: { name: string };
  awayTeam: { name: string };
  score: { fullTime: { home: number | null; away: number | null } };
};
type LiveData = {
  standings?: Standing[];
  matches?: Match[];
  fetchedAt?: string;
  error?: string;
};

export default function Home() {
  const [data, setData] = useState<LiveData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/football-data")
      .then(async (response) => {
        const payload = await response.json() as LiveData;
        if (!response.ok) throw new Error(payload.error || "Live data unavailable");
        setData(payload);
      })
      .catch((error: Error) => setData({ error: error.message }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="shell">
      <header className="top">
        <div>
          <div className="brand">PL<span> / </span>ANALYTICS</div>
          <div className="sub">Premier League · Independent football data workspace</div>
        </div>
        <div className="pill">FREE DATA</div>
      </header>

      <section className="panel section">
        <h2>Premier League · Current table</h2>
        <p className="muted" style={{ fontSize: 12 }}>
          {loading ? "Loading data…" : data?.error ? "Data unavailable: " + data.error :
            "Source: football-data.org · Retrieved " + (data?.fetchedAt ? new Date(data.fetchedAt).toLocaleString() : "")}
        </p>
        {data?.standings?.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>Pts</th></tr></thead>
              <tbody>{data.standings.map((row) => (
                <tr key={row.position}>
                  <td>{row.position}</td><td>{row.team.shortName || row.team.name}</td>
                  <td>{row.playedGames}</td><td>{row.won}</td><td>{row.draw}</td><td>{row.lost}</td>
                  <td>{row.goalsFor}</td><td>{row.goalsAgainst}</td><td>{row.goalDifference}</td><td><b>{row.points}</b></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : !loading && <p className="muted">The API token is not configured yet, or the provider did not return standings.</p>}
      </section>

      <section className="panel section">
        <h2>Fixtures & results</h2>
        {data?.matches?.length ? data.matches.map((match) => (
          <div className="barrow fixture-row" key={match.id}>
            <span className="fixture-home">{match.homeTeam.name}</span>
            <b className="fixture-score">{match.score.fullTime.home ?? "–"} : {match.score.fullTime.away ?? "–"}</b>
            <span className="fixture-away">{match.awayTeam.name}</span>
            <span className="muted fixture-date">{new Date(match.utcDate).toLocaleDateString()}</span>
          </div>
        )) : <p className="muted">Fixtures will appear here after the API token is configured.</p>}
      </section>

      <section className="panel section">
        <h2>Data coverage</h2>
        <div className="barrow"><span>League standings</span><b>Available</b></div>
        <div className="barrow"><span>Fixtures and results</span><b>Available</b></div>
        <div className="barrow"><span>Goals and points</span><b>Available through match data</b></div>
        <div className="barrow"><span>xG, xGA, PPDA and detailed event data</span><b>Not included in this free source</b></div>
        <p className="footer">Only data supplied by the selected free-tier source is presented as real. Advanced metrics will remain unavailable unless a free, properly licensed source is found.</p>
      </section>
      <div className="footer">Premier League Analytics · Free-source mode · No paid data subscriptions</div>
    </main>
  );
}
