"use client";

import {useEffect,useMemo,useState} from "react";

type Team={
 id:number;name:string;code:string;played:number;homePlayed:number;awayPlayed:number;
 goalsFor:number|null;goalsAgainst:number|null;homeGoalsFor:number|null;homeGoalsAgainst:number|null;
 awayGoalsFor:number|null;awayGoalsAgainst:number|null;
 homeFirstHalfGoalsFor:number|null;homeFirstHalfGoalsAgainst:number|null;
 homeSecondHalfGoalsFor:number|null;homeSecondHalfGoalsAgainst:number|null;
 awayFirstHalfGoalsFor:number|null;awayFirstHalfGoalsAgainst:number|null;
 awaySecondHalfGoalsFor:number|null;awaySecondHalfGoalsAgainst:number|null;
 homeHalfMatches:number;awayHalfMatches:number;
};
type Data={season:string;fetchedAt:string;matchesReturned:number;completedMatches:number;halfTimeCoverage:number;teams:Team[]};
type SortKey="goalsFor"|"goalsAgainst"|"homeGoalsFor"|"awayGoalsFor"|"homeFirstHalfGoalsFor"|"homeSecondHalfGoalsFor"|"awayFirstHalfGoalsFor"|"awaySecondHalfGoalsFor";

const avg=(v:number|null)=>v==null?"—":v.toFixed(2);
const columns:{label:string;key:keyof Team}[]=[
 {label:"Avg GF",key:"goalsFor"},{label:"Avg GA",key:"goalsAgainst"},
 {label:"Home GF",key:"homeGoalsFor"},{label:"Home GA",key:"homeGoalsAgainst"},
 {label:"Away GF",key:"awayGoalsFor"},{label:"Away GA",key:"awayGoalsAgainst"},
 {label:"Home 1H GF",key:"homeFirstHalfGoalsFor"},{label:"Home 1H GA",key:"homeFirstHalfGoalsAgainst"},
 {label:"Home 2H GF",key:"homeSecondHalfGoalsFor"},{label:"Home 2H GA",key:"homeSecondHalfGoalsAgainst"},
 {label:"Away 1H GF",key:"awayFirstHalfGoalsFor"},{label:"Away 1H GA",key:"awayFirstHalfGoalsAgainst"},
 {label:"Away 2H GF",key:"awaySecondHalfGoalsFor"},{label:"Away 2H GA",key:"awaySecondHalfGoalsAgainst"}
];

export default function TeamGoalsPage(){
 const[data,setData]=useState<Data|null>(null);const[loading,setLoading]=useState(true);const[error,setError]=useState("");
 const[sort,setSort]=useState<SortKey>("goalsFor");const[query,setQuery]=useState("");
 useEffect(()=>{fetch("/api/team-goals").then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Goal trends unavailable");setData(d)}).catch(e=>setError(e instanceof Error?e.message:"Unable to load goal trends")).finally(()=>setLoading(false))},[]);
 const teams=useMemo(()=>data?.teams.filter(t=>[t.name,t.code].join(" ").toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>(b[sort]??-1)-(a[sort]??-1))??[],[data,query,sort]);
 return <main className="shell page-shell">
  <div className="page-heading"><p className="eyebrow">TEAM PERFORMANCE · GOAL PATTERNS</p><h1>Team Goal Trends</h1><p className="muted">Average goals scored and conceded per match, split by home and away fixtures and by first and second half.</p></div>
  {loading?<div className="panel striker-status">Calculating team goal trends…</div>:error?<div className="notice"><b>Goal data could not be loaded.</b><p>{error}</p></div>:!data?<div className="panel empty-panel">No goal data available.</div>:<>
   <div className="goal-summary"><div className="panel"><span className="eyebrow">SEASON</span><strong>{data.season}</strong></div><div className="panel"><span className="eyebrow">COMPLETED MATCHES</span><strong>{data.completedMatches}</strong></div><div className="panel"><span className="eyebrow">HALF-TIME DATA</span><strong>{data.halfTimeCoverage}/{data.completedMatches}</strong></div></div>
   <section className="panel striker-panel goal-panel">
    <div className="team-section-heading"><div><p className="eyebrow">LEAGUE-WIDE COMPARISON</p><h2>Average goals per match</h2></div><span className="muted">{teams.length} clubs</span></div>
    <div className="goal-controls"><input className="striker-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search club…"/><label>Sort by <select value={sort} onChange={e=>setSort(e.target.value as SortKey)}><option value="goalsFor">Overall goals scored</option><option value="goalsAgainst">Overall goals conceded</option><option value="homeGoalsFor">Home goals scored</option><option value="awayGoalsFor">Away goals scored</option><option value="homeFirstHalfGoalsFor">Home 1st-half goals</option><option value="homeSecondHalfGoalsFor">Home 2nd-half goals</option><option value="awayFirstHalfGoalsFor">Away 1st-half goals</option><option value="awaySecondHalfGoalsFor">Away 2nd-half goals</option></select></label></div>
    <div className="goal-table-wrap"><table className="goal-table"><thead><tr><th className="goal-team">Team</th><th>MP</th>{columns.map(c=><th key={c.key}>{c.label}</th>)}</tr></thead><tbody>{teams.map(t=><tr key={t.id}><td className="goal-team"><b>{t.name}</b><small>{t.code}</small></td><td>{t.played}</td>{columns.map(c=><td key={c.key}>{avg(t[c.key] as number|null)}</td>)}</tr>)}</tbody></table></div>
    <p className="striker-note">GF = goals scored · GA = goals conceded · 1H = first half · 2H = second half. Each value is an average per match at that venue. Half-specific averages use matches with available half-time scores.</p>
   </section>
   <p className="analysis-footnote">Source: football-data.org · Season {data.season} · Updated {new Date(data.fetchedAt).toLocaleString()}.</p>
  </>}
 </main>;
}
