"use client";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const teams = [
["ars","Arsenal","ARS"],["avl","Aston Villa","AVL"],["bou","Bournemouth","BOU"],["bre","Brentford","BRE"],["bha","Brighton","BHA"],["bur","Burnley","BUR"],["che","Chelsea","CHE"],["cry","Crystal Palace","CRY"],["eve","Everton","EVE"],["ful","Fulham","FUL"],["lee","Leeds United","LEE"],["liv","Liverpool","LIV"],["mci","Manchester City","MCI"],["mun","Manchester United","MUN"],["new","Newcastle United","NEW"],["nfo","Nottingham Forest","NFO"],["sun","Sunderland","SUN"],["tot","Tottenham Hotspur","TOT"],["whu","West Ham United","WHU"],["wol","Wolverhampton Wanderers","WOL"]
] as const;
const metrics = [
 {key:"goals_for",label:"Goals scored",unit:"goals",value:39},
 {key:"goals_against",label:"Goals conceded",unit:"goals",value:21},
 {key:"xg",label:"Expected goals (xG)",unit:"xG",value:36.8},
 {key:"xga",label:"Expected goals against",unit:"xGA",value:22.4},
 {key:"possession",label:"Possession",unit:"%",value:56.2},
 {key:"shots_per_match",label:"Shots per match",unit:"shots",value:14.1},
 {key:"shots_on_target_per_match",label:"Shots on target / match",unit:"shots",value:5.2},
 {key:"passes_per_match",label:"Passes / match",unit:"passes",value:510},
 {key:"pass_accuracy",label:"Pass accuracy",unit:"%",value:85.4},
 {key:"ppda",label:"PPDA",unit:"PPDA",value:10.8},
 {key:"corners_per_match",label:"Corners / match",unit:"corners",value:6.1},
 {key:"clean_sheets",label:"Clean sheets",unit:"matches",value:7},
 {key:"yellow_cards",label:"Yellow cards",unit:"cards",value:39},
 {key:"red_cards",label:"Red cards",unit:"cards",value:1},
 {key:"big_chances_created",label:"Big chances created",unit:"chances",value:42},
 {key:"big_chances_missed",label:"Big chances missed",unit:"chances",value:19}
];
function demoValue(teamIndex:number, metricIndex:number){const m=metrics[metricIndex];let v=m.value + ((teamIndex*7+metricIndex*3)%11-5)*(metricIndex===4||metricIndex===8?1.1:metricIndex===2||metricIndex===3?0.8:1);return m.unit==="%"?Number(v.toFixed(1)):m.unit==="xG"||m.unit==="xGA"||m.unit==="PPDA"?Number(v.toFixed(1)):Math.max(0,Math.round(v*10)/10)}
export default function Home(){
 const [team,setTeam]=useState("ars"),[opponent,setOpponent]=useState("liv"),[season,setSeason]=useState("2026/27"),[split,setSplit]=useState("overall"),[metric,setMetric]=useState("goals_for");
 const idx=teams.findIndex(t=>t[0]===team),oppIdx=teams.findIndex(t=>t[0]===opponent);
 const selected=metrics.find(m=>m.key===metric)!;
 const value=demoValue(idx,metrics.indexOf(selected));
 const compData=useMemo(()=>metrics.slice(0,8).map((m,i)=>({name:m.label,teamA:demoValue(idx,i),teamB:demoValue(oppIdx,i)})),[idx,oppIdx]);
 const topStats=metrics.slice(0,4).map((m,i)=>({ ...m, v:demoValue(idx,i)}));
 return <main className="shell">
  <header className="top"><div><div className="brand">PL<span> / </span>ANALYTICS</div><div className="sub">Premier League intelligence workspace · Team / Player / Match data</div></div><div className="pill">MVP · DEMO DATA</div></header>
  <div className="warning">DEMO MODE — All displayed figures are illustrative placeholders, not actual Premier League statistics. Connect a licensed data provider before analytical use.</div>
  <div className="filters">
   <select className="control" value={season} onChange={e=>setSeason(e.target.value)}><option>2026/27</option><option>2025/26</option><option>2024/25</option></select>
   <select className="control" value={team} onChange={e=>setTeam(e.target.value)}>{teams.map(t=><option key={t[0]} value={t[0]}>{t[1]}</option>)}</select>
   <select className="control" value={split} onChange={e=>setSplit(e.target.value)}><option value="overall">Overall</option><option value="home">Home</option><option value="away">Away</option></select>
   <select className="control" value={metric} onChange={e=>setMetric(e.target.value)}>{metrics.map(m=><option key={m.key} value={m.key}>{m.label}</option>)}</select>
  </div>
  <section className="grid">
   {topStats.map((s,i)=><div className="metric" key={s.key}><div className="label">{s.label}</div><div className="value">{s.v}</div><div className="hint">{s.unit} · {split} · {season}</div></div>)}
  </section>
  <section className="panel section">
   <h2>Metric explorer</h2><div className="muted" style={{fontSize:12,marginBottom:8}}>{teams[idx][1]} · {selected.label}</div>
   <div style={{display:"flex",alignItems:"baseline",gap:10}}><div style={{fontSize:38,fontFamily:"Space Grotesk",fontWeight:700}}>{value}</div><span className="tag">{selected.unit}</span></div>
   <div className="muted" style={{fontSize:11,marginTop:8}}>This value changes with the selected club and metric in demo mode.</div>
  </section>
  <div className="two">
   <section className="panel section"><h2>Team comparison</h2><div className="filters"><select className="control" value={team} onChange={e=>setTeam(e.target.value)}>{teams.map(t=><option key={t[0]} value={t[0]}>{t[1]}</option>)}</select><select className="control" value={opponent} onChange={e=>setOpponent(e.target.value)}>{teams.map(t=><option key={t[0]} value={t[0]}>{t[1]}</option>)}</select></div>
    <div style={{height:270}}><ResponsiveContainer width="100%" height="100%"><BarChart data={compData} layout="vertical" margin={{left:10,right:10}}><CartesianGrid stroke="#26334d" strokeDasharray="3 3"/><XAxis type="number" tick={{fill:"#8f9ab5",fontSize:10}}/><YAxis type="category" dataKey="name" width={125} tick={{fill:"#aeb9d0",fontSize:10}}/><Tooltip contentStyle={{background:"#101a2e",border:"1px solid #33415e",borderRadius:8}}/><Bar dataKey="teamA" name={teams[idx][1]} fill="#65e6b4" radius={[0,4,4,0]}/><Bar dataKey="teamB" name={teams[oppIdx][1]} fill="#7e8cf5" radius={[0,4,4,0]}/></BarChart></ResponsiveContainer></div>
   </section>
   <section className="panel section"><h2>Performance indicators</h2>{metrics.slice(0,6).map((m,i)=>{const v=demoValue(idx,i);return <div className="barrow" key={m.key}><span>{m.label}</span><div className="bar"><i style={{width:`${Math.min(100,Math.max(5,v/(m.unit==="%"?100:m.unit==="goals"?60:Math.max(1,m.value*1.5))*100)}%`}}/></div><b>{v}</b></div>})}<div className="footer">Bars are normalized for visual display only; they are not league rankings.</div></section>
  </div>
  <section className="panel section"><h2>Data modules planned</h2><table className="table"><thead><tr><th>Module</th><th>Coverage</th><th>Status</th></tr></thead><tbody>{[["League table & fixtures","All 20 clubs · all rounds","Provider integration pending"],["Team season statistics","Attack · defence · possession","Demo only"],["Player statistics","Minutes · goals · assists · per-90","Schema planned"],["Match centre","Events · lineups · formations · stats","Schema planned"],["Advanced metrics","xG · xGA · xPts · PPDA","Provider coverage required"],["Data provenance","Provider · timestamp · missing fields","Schema planned"]].map(r=><tr key={r[0]}><td>{r[0]}</td><td className="muted">{r[1]}</td><td><span className="tag" style={{background:"#332b18",color:"#f6d78a"}}>{r[2]}</span></td></tr>)}</tbody></table></section>
  <div className="footer">Premier League Analytics · Architecture prototype · No live data connected</div>
 </main>
}
