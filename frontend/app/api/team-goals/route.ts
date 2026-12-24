import { NextResponse } from "next/server";

export const revalidate = 3600;

const API = "https://api.football-data.org/v4";
const SEASON = 2026;

type Match = {
  id:number; status:string;
  homeTeam:{id:number;name:string;shortName?:string;tla?:string};
  awayTeam:{id:number;name:string;shortName?:string;tla?:string};
  score:{halfTime:{home:number|null;away:number|null};fullTime:{home:number|null;away:number|null}};
};

type Totals = {
  id:number; name:string; code:string; played:number; homePlayed:number; awayPlayed:number;
  gf:number; ga:number; homeGf:number; homeGa:number; awayGf:number; awayGa:number;
  homeH1For:number; homeH1Against:number; homeH2For:number; homeH2Against:number;
  awayH1For:number; awayH1Against:number; awayH2For:number; awayH2Against:number;
  halfPlayed:number; homeHalfPlayed:number; awayHalfPlayed:number;
};

export async function GET() {
  const token=process.env.FOOTBALL_DATA_TOKEN;
  if(!token) return NextResponse.json({error:"FOOTBALL_DATA_TOKEN is not configured"},{status:503});
  try {
    const response=await fetch(`${API}/competitions/PL/matches?season=${SEASON}&limit=500`,{
      headers:{"X-Auth-Token":token},next:{revalidate}
    });
    if(!response.ok) return NextResponse.json({error:"Football data provider request failed",status:response.status},{status:response.status===429?429:502});
    const payload=await response.json();
    const matches:Match[]=payload.matches??[];
    const finished=matches.filter(m=>["FINISHED","AWARDED"].includes(m.status)&&
      Number.isFinite(m.score?.fullTime?.home)&&Number.isFinite(m.score?.fullTime?.away));
    const totals=new Map<number,Totals>();
    const get=(team:{id:number;name:string;shortName?:string;tla?:string})=>{
      if(!totals.has(team.id)) totals.set(team.id,{
        id:team.id,name:team.name,code:team.tla||team.shortName||team.name,played:0,homePlayed:0,awayPlayed:0,
        gf:0,ga:0,homeGf:0,homeGa:0,awayGf:0,awayGa:0,
        homeH1For:0,homeH1Against:0,homeH2For:0,homeH2Against:0,
        awayH1For:0,awayH1Against:0,awayH2For:0,awayH2Against:0,
        halfPlayed:0,homeHalfPlayed:0,awayHalfPlayed:0
      });
      return totals.get(team.id)!;
    };
    for(const m of finished){
      const h=get(m.homeTeam),a=get(m.awayTeam);
      const hg=m.score.fullTime.home!,ag=m.score.fullTime.away!;
      h.played++;a.played++;h.homePlayed++;a.awayPlayed++;
      h.gf+=hg;h.ga+=ag;h.homeGf+=hg;h.homeGa+=ag;
      a.gf+=ag;a.ga+=hg;a.awayGf+=ag;a.awayGa+=hg;
      const ht=m.score.halfTime?.home,at=m.score.halfTime?.away;
      if(Number.isFinite(ht)&&Number.isFinite(at)){
        const h2=hg-ht!,a2=ag-at!;
        h.halfPlayed++;a.halfPlayed++;h.homeHalfPlayed++;a.awayHalfPlayed++;
        h.homeH1For+=ht!;h.homeH1Against+=at!;h.homeH2For+=h2;h.homeH2Against+=a2;
        a.awayH1For+=at!;a.awayH1Against+=ht!;a.awayH2For+=a2;a.awayH2Against+=h2;
      }
    }
    const avg=(v:number,n:number)=>n?Number((v/n).toFixed(2)):null;
    const teams=[...totals.values()].map(t=>({
      id:t.id,name:t.name,code:t.code,played:t.played,
      goalsFor:avg(t.gf,t.played),goalsAgainst:avg(t.ga,t.played),
      homePlayed:t.homePlayed,awayPlayed:t.awayPlayed,
      homeGoalsFor:avg(t.homeGf,t.homePlayed),homeGoalsAgainst:avg(t.homeGa,t.homePlayed),
      awayGoalsFor:avg(t.awayGf,t.awayPlayed),awayGoalsAgainst:avg(t.awayGa,t.awayPlayed),
      homeFirstHalfGoalsFor:avg(t.homeH1For,t.homeHalfPlayed),homeFirstHalfGoalsAgainst:avg(t.homeH1Against,t.homeHalfPlayed),
      homeSecondHalfGoalsFor:avg(t.homeH2For,t.homeHalfPlayed),homeSecondHalfGoalsAgainst:avg(t.homeH2Against,t.homeHalfPlayed),
      awayFirstHalfGoalsFor:avg(t.awayH1For,t.awayHalfPlayed),awayFirstHalfGoalsAgainst:avg(t.awayH1Against,t.awayHalfPlayed),
      awaySecondHalfGoalsFor:avg(t.awayH2For,t.awayHalfPlayed),awaySecondHalfGoalsAgainst:avg(t.awayH2Against,t.awayHalfPlayed),
      homeHalfMatches:t.homeHalfPlayed,awayHalfMatches:t.awayHalfPlayed
    })).sort((a,b)=>(b.goalsFor??-1)-(a.goalsFor??-1));
    return NextResponse.json({
      provider:"football-data.org",competition:"Premier League",season:`${SEASON}/${String(SEASON+1).slice(-2)}`,
      fetchedAt:new Date().toISOString(),matchesReturned:matches.length,completedMatches:finished.length,
      halfTimeCoverage:finished.filter(m=>Number.isFinite(m.score?.halfTime?.home)&&Number.isFinite(m.score?.halfTime?.away)).length,
      teams
    });
  } catch {
    return NextResponse.json({error:"Unable to calculate team goal trends from football data"},{status:502});
  }
}
