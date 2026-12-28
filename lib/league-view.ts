import {result,type Game} from './hockey.ts';
import type {PointsRow} from './points-landscape.ts';

export type LeagueView='actual'|'landscape'|'performance';
export type StandingRow=PointsRow&{wins:number;losses:number};
export function leagueViewFromQuery(tab:string|null,sort:string|null):LeagueView{
 if(tab==='landscape')return 'landscape';
 if(tab==='actual'||tab==='standings')return 'actual';
 if(tab==='performance'||tab==='expected'||tab==='xg'||(!tab&&sort))return 'performance';
 return 'actual';
}
export function compareStandings(a:StandingRow,b:StandingRow){
 return b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf;
}
export function standingsPosition(rows:StandingRow[],row:StandingRow){
 return 1+rows.filter(r=>compareStandings(r,row)<0).length;
}
export function shlStandingsRows(games:Game[]):StandingRow[]{
 const rows=new Map<string,StandingRow>();
 for(const g of games){
  for(const team of [g.home,g.away]){
   const row=rows.get(team)??{team,played:0,wins:0,losses:0,points:0,gf:0,ga:0};
   const r=result(g,team);
   row.played++;row.wins+=Number(r.win);row.losses+=Number(!r.win);
   row.points+=r.points;row.gf+=r.gf;row.ga+=r.ga;
   rows.set(team,row);
  }
 }
 return [...rows.values()].sort((a,b)=>compareStandings(a,b)||a.team.localeCompare(b.team,'sv'));
}
