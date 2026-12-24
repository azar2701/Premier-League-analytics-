"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type TeamRow = {
  position: number;
  team: { id: number; name: string };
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

function StatCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <article className="panel analysis-stat"><span className="muted">{label}</span><strong>{value}</strong><small className="muted">{detail}</small></article>;
}

export default function AnalysisPage() {
  const [teams, setTeams] = useState<TeamRow[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/football-data")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Data unavailable");
        setTeams(data.standings || []);
        setMatches(data.matches || []);
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load analysis"))
      .finally(() => setLoading(false));
  }, []);

  const leaders = useMemo(() => {
    if (!teams.length) return null;
    const byGoals = [...teams].sort((a, b) => b.goalsFor - a.goalsFor)[0];
    const byDefense = [...teams].sort((a, b) => {
      const rateA = a.playedGames ? a.goalsAgainst / a.playedGames : Infinity;
      const rateB = b.playedGames ? b.goalsAgainst / b.playedGames : Infinity;
      return rateA - rateB;
    })[0];
    const byDifference = [...teams].sort((a, b) => b.goalDifference - a.goalDifference)[0];
    return { top: teams[0], byGoals, byDefense, byDifference };
  }, [teams]);

  const recentResults = useMemo(
    () => matches.filter((match) => ["FINISHED", "AWARDED"].includes(match.status))
      .sort((a, b) => new Date(b.utcDate).getTime() - new Date(a.utcDate).getTime()),
    [matches],
  );
  const maxPoints = Math.max(1, ...teams.map((team) => team.points));
  const maxGoals = Math.max(1, ...teams.map((team) => team.goalsFor));

  return <main className="shell page-shell">
    <div className="page-heading">
      <p className="eyebrow">PERFORMANCE</p>
      <h1>Analysis & metrics</h1>
      <p className="muted">Descriptive analysis calculated from the current league table and match feed.</p>
    </div>
    {loading ? <p className="muted">Loading league analysis…</p> : error ? <div className="notice">{error}</div> : !leaders ? <div className="panel empty-panel"><h2>No standings data available</h2><p className="muted">The provider did not return a league table.</p></div> : <>
      <section className="analysis-stats">
        <StatCard label="League leader" value={leaders.top.team.name} detail={`${leaders.top.points} points · ${leaders.top.playedGames} played`} />
        <StatCard label="Most goals scored" value={leaders.byGoals.team.name} detail={`${leaders.byGoals.goalsFor} goals`} />
        <StatCard label="Best goal difference" value={leaders.byDifference.team.name} detail={`${leaders.byDifference.goalDifference > 0 ? "+" : ""}${leaders.byDifference.goalDifference} goal difference`} />
        <StatCard label="Fewest goals conceded / game" value={leaders.byDefense.team.name} detail={`${leaders.byDefense.playedGames ? (leaders.byDefense.goalsAgainst / leaders.byDefense.playedGames).toFixed(2) : "—"} per match`} />
      </section>

      <section className="panel analysis-panel">
        <div className="team-section-heading"><div><p className="eyebrow">RANKING</p><h2>Points comparison</h2></div><Link className="card-arrow" href="/standings">Full table →</Link></div>
        <div className="analysis-bars">{teams.map((team) => <div className="analysis-bar-row" key={team.team.id}>
          <span className="analysis-team-name">{team.position}. {team.team.name}</span>
          <div className="analysis-bar-track"><div className="analysis-bar-fill" style={{ width: `${(team.points / maxPoints) * 100}%` }} /></div>
          <strong>{team.points}</strong>
        </div>)}</div>
      </section>

      <section className="panel analysis-panel">
        <div className="team-section-heading"><div><p className="eyebrow">ATTACK</p><h2>Goals scored</h2></div><span className="muted">Total league goals by team</span></div>
        <div className="analysis-bars">{[...teams].sort((a, b) => b.goalsFor - a.goalsFor).map((team) => <div className="analysis-bar-row" key={team.team.id}>
          <span className="analysis-team-name">{team.team.name}</span>
          <div className="analysis-bar-track"><div className="analysis-bar-fill analysis-bar-alt" style={{ width: `${(team.goalsFor / maxGoals) * 100}%` }} /></div>
          <strong>{team.goalsFor}</strong>
        </div>)}</div>
      </section>

      <section className="panel analysis-panel">
        <div className="team-section-heading"><div><p className="eyebrow">LATEST DATA</p><h2>Recent results</h2></div><Link className="card-arrow" href="/matches">All matches →</Link></div>
        {recentResults.length ? <div className="analysis-results">{recentResults.slice(0, 10).map((match) => <div className="analysis-result-row" key={match.id}>
          <span className="muted">{new Date(match.utcDate).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
          <span>{match.homeTeam.name}</span>
          <strong>{match.score.fullTime.home ?? "—"} : {match.score.fullTime.away ?? "—"}</strong>
          <span>{match.awayTeam.name}</span>
        </div>)}</div> : <p className="muted">No completed matches are included in the current feed.</p>}
      </section>
      <p className="analysis-footnote">All comparisons use provider-supplied standings and match scores. The current feed is limited to the matches returned by the free provider; it does not include xG, shot data, possession or pressing metrics.</p>
    </>}
  </main>;
}
