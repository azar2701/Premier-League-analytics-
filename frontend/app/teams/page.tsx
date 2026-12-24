"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
type Team={position:number;team:{id:number;name:string};playedGames:number;won:number;draw:number;lost:number;points:number;goalDifference:number;goalsFor:number;goalsAgainst:number};
export default function TeamsPage(){
 const [teams,setTeams]=useState<Team[]>([]);const [error,setError]=useState("");const [loading,setLoading]=useState(true);
 useEffect(()=>{fetch("/api/football-data").then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Data unavailable");setTeams(d.standings||[])}).catch(e=>setError(e.message)).finally(()=>setLoading(false))},[]);
 return <main className="shell page-shell"><div className="page-heading"><p className="eyebrow">CLUB DIRECTORY</p><h1>Premier League teams</h1><p className="muted">Select a club to open its profile and league performance.</p></div>
 {loading?<p className="muted">Loading clubs…</p>:error?<div className="notice">{error}</div>:<div className="team-grid">{teams.map(t=><Link href={`/teams/${t.team.id}`} className="panel team-card team-card-link" key={t.team.id}><span className="team-rank">#{t.position}</span><h2>{t.team.name}</h2><p className="muted">{t.playedGames} matches played</p><div className="team-stats"><span><b>{t.points}</b> points</span><span><b>{t.goalDifference>0?"+":""}{t.goalDifference}</b> goal difference</span></div><span className="card-arrow">Open club profile →</span></Link>)}</div>}</main>
}