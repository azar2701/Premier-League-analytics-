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
  const [expandedTeams,setExpandedTeams]=useState<string[]>([]);

  useEffect(()=>{
    fetch("/api/striker")
      .then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"StrikerAPI data unavailable");setData(d)})
      .catch(e=>setError(e instanceof Error?e.message:"Unable to load analytics"))
      .finally(()=>setLoading(false));
  },[]);

  const clubs=useMemo(()=>{
    if(!data)return [];
    const search=query.trim().toLowerCase();
    return [...data.teams].sort((a,b)=>(b[teamSort]??-Infinity)-(a[teamSort]??-Infinity))
      .map(team=>({...team,players:data.squad.filter(p=>
        (p.team||"").toLowerCase()===team.abbrev.toLowerCase() ||
        (p.team||"").toLowerCase()===team.display_name.toLowerCase()
      )}))
      .filter(team=>!search || [team.display_name,team.abbrev,...team.players.map(p=>[p.name,p.position].join(" "))].join(" ").toLowerCase().includes(search));
  },[data,query,teamSort]);

  const toggleTeam=(id:string)=>setExpandedTeams(current=>current.includes(id)?current.filter(x=>x!==id):[...current,id]);

  return <main className="shell page-shell">
    <div className="page-heading"><p className="eyebrow">PREMIER LEAGUE · PERFORMANCE DATA</p><h1>Analysis & metrics</h1><p className="muted">Player leaders and club-by-club squad and performance data for the 2026/27 season.</p></div>
    {loading?<div className="panel striker-status">Loading verified season data from StrikerAPI…</div>:error?<div className="notice"><b>StrikerAPI data could not be loaded.</b><p>{error}</p><p className="muted">The API key is kept server-side. Check its value and Production environment in Vercel; do not paste it into this page.</p></div>:!data?<div className="notice">No analytics data returned.</div>:<>
      <section className="striker-meta panel">
        <div><span className="eyebrow">DATA SOURCE</span><strong>{data.provider}</strong><small>{data.competition} · Season {data.season}</small></div>
        <div><span className="eyebrow">DATASET SIZE</span><strong>{data.counts.players??0} players</strong><small>{data.counts.teams??0} team records · {data.counts.standings??0} table rows</small></div>
        <div><span className="eyebrow">CACHE</span><strong>{data.cacheHours} hours</strong><small>Refresh is cached to protect free credits</small></div>
        <div><span className="eyebrow">FETCHED</span><strong>{new Date(data.fetchedAt).toLocaleDateString()}</strong><small>{new Date(data.fetchedAt).toLocaleTimeString()}</small></div>
      </section>

      <section className="analysis-section">
        <div className="page-heading"><p className="eyebrow">PLAYER ANALYTICS</p><h2>Player leaders</h2><p className="muted">League rankings by goals, assists and expected goals.</p></div>
        <div className="striker-leader-grid">
          <LeaderTable title="Top scorers" rows={data.leaders.goals} unit="Goals"/>
          <LeaderTable title="Top assists" rows={data.leaders.assists} unit="Assists"/>
          <LeaderTable title="Expected goals (xG)" rows={data.leaders.xg} unit="xG"/>
        </div>
      </section>

      <section className="analysis-section">
        <div className="page-heading"><p className="eyebrow">CLUB & SQUAD DIRECTORY</p><h2>Teams and their players</h2><p className="muted">Each club is shown once, with its performance metrics and its own player list grouped underneath.</p></div>
        <section className="panel striker-panel">
          <div className="striker-controls"><label htmlFor="club-sort">Sort clubs by</label><select id="club-sort" value={teamSort} onChange={e=>setTeamSort(e.target.value as typeof teamSort)}><option value="xg_for">xG created</option><option value="goals_for">Goals scored</option><option value="possession_pct">Possession</option><option value="shots_for">Shots</option></select></div>
          <input className="striker-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search club, player or position…"/>
          <div className="club-directory">
            {clubs.map(team=><article className="club-directory-card" key={team.team_id}>
              <button type="button" className="club-directory-toggle" onClick={()=>toggleTeam(team.team_id)} aria-expanded={expandedTeams.includes(team.team_id)}>
                <span className="club-title"><strong>{team.display_name}</strong><small>{team.abbrev} · {team.players.length} players</small></span>
                <span className="club-metrics"><span><small>Played</small><b>{team.games}</b></span><span><small>Goals</small><b>{number(team.goals_for)}</b></span><span><small>xG</small><b>{number(team.xg_for)}</b></span><span><small>Poss.</small><b>{team.possession_pct==null?"—":number(team.possession_pct)+"%"}</b></span></span>
                <span className="club-expand">{expandedTeams.includes(team.team_id)?"−":"+"}</span>
              </button>
              {expandedTeams.includes(team.team_id)&&<div className="club-roster">
                <div className="club-detail-stats"><span>Goals conceded <b>{number(team.goals_against)}</b></span><span>xG conceded <b>{number(team.xg_against)}</b></span><span>Shots <b>{number(team.shots_for)}</b></span><span>Pass accuracy <b>{team.pass_accuracy_pct==null?"—":number(team.pass_accuracy_pct)+"%"}</b></span></div>
                <div className="table-wrap"><table className="table striker-table"><thead><tr><th>Player</th><th>Position</th><th>No.</th><th>Age</th><th>Apps</th></tr></thead><tbody>
                  {team.players.map(p=><tr key={p.player_id}><td><b>{p.name}</b></td><td>{p.position||"—"}</td><td>{p.jersey||"—"}</td><td>{p.age??"—"}</td><td>{p.appearances??"—"}</td></tr>)}
                </tbody></table></div>
                {!team.players.length&&<p className="muted">No squad records returned for this club.</p>}
              </div>}
            </article>)}
            {!clubs.length&&<p className="muted">No clubs or players match this search.</p>}
          </div>
          <p className="striker-note">{data.notes.teamStats} {data.notes.squad}</p>
        </section>
      </section>

      <p className="analysis-footnote">xG is StrikerAPI's own expected-goals model based on located shots, not an official Premier League statistic. Null values mean the provider has no value for that field; they are not zero. Source: StrikerAPI, season {data.season}.</p>
    </>}
  </main>;
}
