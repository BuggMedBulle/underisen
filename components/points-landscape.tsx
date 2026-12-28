import {useState} from 'react';
import {ClubLogo} from './club-logo';
import {landscapeRows,landscapeCuts,landscapeScale,spaceLabels,type PointsMetric,type PointsRow} from '@/lib/points-landscape';
import './points-landscape.css';

const zones=[
 {label:'Topp 6',range:'1–6',color:'#55b78c'},
 {label:'Play-in',range:'7–10',color:'#6da9e8'},
 {label:'Ingenmansland',range:'11–12',color:'#969ca7'},
 {label:'Kval',range:'13–14',color:'#e27676'},
];
const names:Record<string,string>={'Djurgårdens IF':'Djurgården','Färjestad BK':'Färjestad','Frölunda HC':'Frölunda','Skellefteå AIK':'Skellefteå','Örebro Hockey':'Örebro','Brynäs IF':'Brynäs','Malmö Redhawks':'Malmö','Luleå Hockey':'Luleå','Rögle BK':'Rögle','Växjö Lakers':'Växjö','Timrå IK':'Timrå','Linköping HC':'Linköping'};
const zoneOf=(i:number)=>i<6?0:i<10?1:i<12?2:3;
const fmt=(n:number,metric:PointsMetric)=>n.toLocaleString('sv-SE',{minimumFractionDigits:metric==='ppg'?2:0,maximumFractionDigits:metric==='ppg'?2:0});
const HEIGHT=610,TOP=22,BOTTOM=588;

export function PointsLandscape({rows,team,onSelect}:{rows:PointsRow[];team:string;onSelect:(team:string)=>void}){
 const [metric,setMetric]=useState<PointsMetric>('points');
 const ordered=landscapeRows(rows,metric);
 if(!ordered.length)return null;
 const cuts=landscapeCuts(ordered);
 const scale=landscapeScale(ordered.map(r=>r.value),metric);
 const y=(value:number)=>TOP+(scale.max-value)/(scale.max-scale.min)*(BOTTOM-TOP);
 const anchors=ordered.map(r=>y(r.value));
 const labels=spaceLabels(anchors,TOP,BOTTOM,31);
 const boundaries=[TOP,...cuts.map(c=>y(c.value)),BOTTOM];
 const own=ordered.find(r=>r.team===team);
 const rank=own?ordered.indexOf(own)+1:null;
 return <section className="panel points-landscape" aria-label="Poänglandskap">
  <div className="panel-heading points-landscape-heading">
   <div><h3>Poänglandskap</h3><p>Avståndet mellan lagen motsvarar skillnaden i {metric==='points'?'poäng':'poäng per match'}.</p></div>
   <div className="table-mode" role="group" aria-label="Mått för poänglandskap">
    <button className={metric==='points'?'active':''} aria-pressed={metric==='points'} onClick={()=>setMetric('points')}>Poäng</button>
    <button className={metric==='ppg'?'active':''} aria-pressed={metric==='ppg'} onClick={()=>setMetric('ppg')}>Poängsnitt</button>
   </div>
  </div>
  <div className="points-landscape-content">
   <div className="points-landscape-plot" style={{height:HEIGHT}} aria-label={metric==='points'?'Inspelade poäng':'Poäng per match'}>
    {cuts.length===3&&zones.map((zone,i)=><div key={zone.label} className="points-landscape-band" style={{top:boundaries[i],height:boundaries[i+1]-boundaries[i],backgroundColor:zone.color+'1a',color:zone.color}}>{boundaries[i+1]-boundaries[i]>25&&<span>{zone.label}</span>}</div>)}
    {scale.ticks.map(t=><div key={t} className="points-landscape-tick" style={{top:y(t)}}><span>{fmt(t,metric)}</span></div>)}
    <svg className="points-landscape-lines" viewBox={`0 0 1000 ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
     <line x1="350" x2="350" y1={TOP} y2={BOTTOM} stroke="currentColor" opacity=".3" vectorEffect="non-scaling-stroke"/>
     {cuts.map((cut,i)=><line key={i} x1="125" x2="465" y1={y(cut.value)} y2={y(cut.value)} stroke={zones[i===2?3:i].color} strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke"/>)}
     {ordered.map((r,i)=>{
      const color=r.team===team?'var(--ink-accent)':cuts.length?zones[zoneOf(i)].color:'var(--ink-muted)';
      return <path key={r.team} d={`M350 ${anchors[i]} H380 L445 ${labels[i]} H465`} fill="none" stroke={color} opacity={r.team===team?1:.75} strokeWidth={r.team===team?2:1.2} vectorEffect="non-scaling-stroke"/>;
     })}
    </svg>
    {ordered.map((r,i)=>{
     const color=r.team===team?'var(--ink-accent)':cuts.length?zones[zoneOf(i)].color:'var(--ink-muted)';
     return <div key={r.team} className="points-landscape-entry">
      <span className="points-landscape-dot" aria-hidden="true" style={{top:anchors[i],backgroundColor:color,width:r.team===team?11:8,height:r.team===team?11:8}}/>
      <button className={`points-landscape-team ${r.team===team?'is-own':''}`} style={{top:labels[i]}} onClick={()=>onSelect(r.team)} title={`${r.team}: ${r.points} poäng på ${r.played} matcher`} aria-label={`Visa ${r.team}, ${fmt(r.value,metric)} ${metric==='points'?'poäng':'poäng per match'}, plats ${i+1}`}>
       <ClubLogo team={r.team} size={23} decorative/><span className="points-landscape-name">{names[r.team]||r.team}</span><strong>{fmt(r.value,metric)}</strong>
      </button>
     </div>;
    })}
   </div>
   {cuts.length===3&&<div className="points-landscape-legend">{zones.map(z=><span key={z.label}><i style={{backgroundColor:z.color}}/>{z.label} <small>{z.range}</small></span>)}</div>}
   {own&&<div className="points-landscape-summary"><span><ClubLogo team={team} size={25} decorative/><strong>{team}</strong> · plats {rank}</span>{cuts.length===3&&<><span>Upp till topp 6 <strong>{fmt(Math.max(0,ordered[5].value-own.value),metric)}</strong></span><span>Marginal till kval <strong>{fmt(own.value-ordered[12].value,metric)}</strong></span></>}</div>}
   <p className="chart-note">Slutresultat i Under isens matchunderlag, inte pågående matcher. {metric==='ppg'?'Poängsnitt = poäng / spelade matcher. Zonerna följer den alternativa ordningen. ':''}{cuts.length===3?'Strecken ligger på värdet för lag 6, 10 och 13. ':''}{cuts.some(c=>c.tied)?'Vid lika värde sammanfaller placeringarna på skalan; övriga tabellkriterier avgör ordningen. ':''}{!cuts.length?'Zoner visas när samtliga 14 lag finns i underlaget.':''}</p>
  </div>
 </section>;
}
