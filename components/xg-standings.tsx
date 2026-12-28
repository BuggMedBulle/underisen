import type {ReactNode} from 'react';
import {Table,TableHeader,TableBody,TableHead,TableRow,TableCell} from './ui/table';
import {Tabs,TabsList,TabsTrigger,TabsContent} from './ui/tabs';
import {ClubLogo} from './club-logo';
import {PointsLandscape} from './points-landscape';
import {shlStandingsRows,standingsPosition,type LeagueView,type StandingRow} from '@/lib/league-view';
import type {Game} from '@/lib/hockey';
import './league-views.css';

export function LeagueTabs({value,onChange,children}:{value:LeagueView;onChange:(value:LeagueView)=>void;children:ReactNode}){
 return <Tabs className="league-main-tabs" value={value} onValueChange={v=>onChange(v as LeagueView)}>
  <TabsList aria-label="Ligavy">
   <TabsTrigger value="actual">Tabell</TabsTrigger>
   <TabsTrigger value="landscape">Poänglandskap</TabsTrigger>
   <TabsTrigger value="performance">Lagprestation</TabsTrigger>
  </TabsList>
  <TabsContent value={value} className="league-tab-content">{children}</TabsContent>
 </Tabs>;
}

export function StandingsTable({rows,team,onSelect,matchCount}:{rows:StandingRow[];team:string;onSelect:(team:string)=>void;matchCount:number}){
 return <section className="panel league-actual-table" aria-label="Faktisk tabell">
  <div className="panel-heading"><p>Hela säsongen · {matchCount} matcher med slutresultat</p></div>
  {rows.length?<Table className="xg-table"><TableHeader><TableRow>{['#','Lag','M','V','F','Mål','+/−','P'].map(h=><TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader><TableBody>{rows.map(r=><TableRow key={r.team} className={r.team===team?'selected-row':''}><TableCell>{standingsPosition(rows,r)}</TableCell><TableCell><button className="league-team" onClick={()=>onSelect(r.team)}><ClubLogo team={r.team} size={29} decorative/><strong>{r.team}</strong></button></TableCell><TableCell>{r.played}</TableCell><TableCell>{r.wins}</TableCell><TableCell>{r.losses}</TableCell><TableCell>{r.gf}–{r.ga}</TableCell><TableCell>{r.gf-r.ga>0?'+':''}{r.gf-r.ga}</TableCell><TableCell className="xg-points">{r.points}</TableCell></TableRow>)}</TableBody></Table>:<p className="chart-note">Inga slutresultat i underlaget.</p>}
  <p className="chart-note">Ordning: poäng, målskillnad, gjorda mål. Vid helt lika värden delas placeringen. Ordinarie vinst ger 3 poäng, övertids-/straffvinst 2 och övertids-/strafförlust 1. V och F avser slutresultat.</p>
 </section>;
}

export function ShlStandings({games,team,onSelect,view}:{games:Game[];team:string;onSelect:(team:string)=>void;view:'actual'|'landscape'}){
 const rows=shlStandingsRows(games);
 return view==='landscape'?<PointsLandscape rows={rows} team={team} onSelect={onSelect}/>:<StandingsTable rows={rows} team={team} onSelect={onSelect} matchCount={games.length}/>;
}
