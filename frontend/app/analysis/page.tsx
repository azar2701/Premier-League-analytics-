"use client";

import { useEffect, useMemo, useState } from "react";

type Leader = {
  rank: number; player_id: string; name: string; position?: string;
  team?: string; games?: number; minutes?: number; value?: number; per90?: number;
};
type TeamStat = {
  team_id: string; abbrev: string; display_name: string; games: number;
  goals_for?: number | null; goals_against?: number | null;
  xg_for?: number | null; xg_against?: number | null;
  shots_for?: number | null; shots_against?: number | null;
  shots_on_target_for?: number | null; shots_on_target_against?: number | null;
  possession_pct?: number | null; pass_accuracy_pct?: number | null;
  passes?: number | null; corners?: number | null; fouls?: number | null;
  yellow_cards?: number | null; red_cards_total?: number | null;
  tackles?: number | null; interceptions?: number | null;
  clean_sheets?: number | null; failed_to_score?: number | null;
};
type Player = {
  player_id: string; name: string; position?: string; jersey?: string;
  age?: number; citizenship?: string; team?: string; appearances?: number;
};
type Data = {
  provider: string; competition: string; season: string; fetchedAt: string;
  sourceUpdatedAt?: { standings?: string | null; squad?: string | null };
  standings: Array<{rank:number;display_name:string;abbrev:string;played:number;points:number;goal_diff:number;form?:string}>;
  leaders: {goals:Leader[];assists:Leader[];xg:Leader[]};
  teams: TeamStat[]; squad: Player[];
  counts: Record<string,number>;
  cacheHours: number;
  notes: {xg:string;teamStats:string;squad:string};
};

function number(value:number|null|undefined,digits=1){return value==null?"—":value.toFixed(digits)}
function LeaderTable({title,rows,unit}:{title:string;rows:Leader[];unit:string}){
  return <section className="panel striker-panel">
    <div className="team-section-heading"><div><p className="eyebrow">PLAYER LEADERS</p><h2>{title}</h2></div><span className="muted">Top {rows.length}</span></div>
    {rows.length?<div className="table-wrap"><table className="table striker-table"><thead><tr><th>#</th><th>Player</th><th>Club</th><th>Apps</th><th>{unit}</th><th>Per 90</th></tr></thead><tbody>{rows.map(p=><tr key={p.player_id}><td>{p.rank}</td><td><b>{p.name}</b><small className="striker-sub">{p.position||"—"}</small></td><td>{p.team||"—"}</td><td>{p.games??"—"}</td><td><b>{number(p.value,2)}</b></td><td>{number(p.per90,2)}</td></tr>)}</tbody></table></div>:<p className="muted">No rows returned for this season.</p>}
  </section>
}

export default function AnalysisPage(){
  const [data,setData]=useState<Data|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [query,setQuery]=useState("");
  const [teamSort,setTeamSort]=useState<"xg_for"|"goals_for"|"possession_pct"|"shots_for">("xg_for");

  useEffect(()=>{
    fetch("/api/striker")
      .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"StrikerAPI data unavailable");setData(d)})
      .catch(e=>setError(e instanceof Error?e.message:"Unable to load analytics"))
      .finally(()=>setLoading(false));
  },[]);

  const filteredPlayers=useMemo(()=>data?.squad.filter(p=>[p.name,p.team,p.position].join(" ").toLowerCase().includes(query.trim().toLowerCase()))??[],[data,query]);

    return <main className="shell page-shell">
    {loading?<div className="panel striker-status">Loading verified season data from StrikerAPI…</div>:error?<div className="notice"><b>StrikerAPI data could not be loaded.</b><p>{error}</p><p className="muted">The API key is kept server-side. Check its value and Production environment in Vercel; do not paste it into this page.</p></div>:!data?<div className="notice">No analytics data returned.</div>:<>
      <section className="analysis-section">
        <div className="page-heading"><p className="eyebrow">PLAYER ANALYTICS</p><h2>Players</h2><p className="muted">Player rankings and full Premier League player directory.</p></div>
        <div className="striker-leader-grid">
          <LeaderTable title="Top scorers" rows={data.leaders.goals} unit="Goals"/>
          <LeaderTable title="Top assists" rows={data.leaders.assists} unit="Assists"/>
          <LeaderTable title="Expected goals (xG)" rows={data.leaders.xg} unit="xG"/>
        </div>
        <div className="player-directory-block">
          <div className="page-heading"><p className="eyebrow">PLAYER DATABASE</p><h2>All players</h2><p className="muted">Search by player, club or position.</p></div>
        <section className="panel striker-panel">
          <div className="team-section-heading"><div><p className="eyebrow">PLAYER DATABASE</p><h2>All players</h2></div><span className="muted">{filteredPlayers.length} shown</span></div>
          <input className="striker-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search player, club or position…"/>
          <div className="table-wrap"><table className="table striker-table"><thead><tr><th>Player</th><th>Club</th><th>Position</th><th>No.</th><th>Age</th><th>Apps</th></tr></thead><tbody>
            {filteredPlayers.slice(0,100).map(p=><tr key={p.player_id}><td><b>{p.name}</b></td><td>{p.team||"—"}</td><td>{p.position||"—"}</td><td>{p.jersey||"—"}</td><td>{p.age??"—"}</td><td>{p.appearances??"—"}</td></tr>)}
          </tbody></table></div>
          {filteredPlayers.length>100&&<p className="striker-note">Showing the first 100 players. Refine your search to find a specific player.</p>}
          <p className="striker-note">{data.notes.squad}</p>
        </section>

        </div>
      </section>

      <section className="analysis-section">
        <div className="page-heading"><p className="eyebrow">CLUB PERFORMANCE</p><h2>Team statistics</h2><p className="muted">Compare all Premier League clubs using performance metrics.</p></div>
        <section className="panel striker-pan">
        <div className="page-heading"><p className="eyebrow">SQUAD DIRECTORY</p><h2>Premier League players</h2><p className="muted">Browse and search the player list independently from team statistics.</p></div>
        <section className="panel striker-panel">
          <div className="team-section-heading"><div><p className="eyebrow">PLAYER DATABASE</p><h2>All players</h2></div><span className="muted">{filteredPlayers.length} shown</span></div>
          <input className="striker-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search player, club or position…"/>
          <div className="table-wrap"><table className="table striker-table"><thead><tr><th>Player</th><th>Club</th><th>Position</th><th>No.</th><th>Age</th><th>Apps</th></tr></thead><tbody>
            {filteredPlayers.slice(0,100).map(p=><tr key={p.player_id}><td><b>{p.name}</b></td><td>{p.team||"—"}</td><td>{p.position||"—"}</td><td>{p.jersey||"—"}</td><td>{p.age??"—"}</td><td>{p.appearances??"—"}</td></tr>)}
          </tbody></table></div>
          {filteredPlayers.length>100&&<p className="striker-note">Showing the first 100 players. Refine your search to find a specific player.</p>}
          <p className="striker-note">{data.notes.squad}</p>
        </section>
      </section>

      <p className="analysis-footnote">xG is StrikerAPI's own expected-goals model based on located shots, not an official Premier League statistic. Null values mean the provider has no value for that field; they are not zero. Source: StrikerAPI, season {data.season}.</p>
    </>}
  </main>;
}
