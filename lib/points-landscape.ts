export type PointsRow={team:string;played:number;points:number;gf:number;ga:number};
export type PointsMetric='points'|'ppg';

export function pointValue(row:PointsRow,metric:PointsMetric){
 return metric==='points'?row.points:row.played>0?row.points/row.played:null;
}

export function landscapeRows(rows:PointsRow[],metric:PointsMetric){
 return rows.flatMap(row=>{
  const value=pointValue(row,metric);
  return value===null||!Number.isFinite(value)?[]:[{...row,value}];
 }).sort((a,b)=>b.value-a.value||b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.team.localeCompare(b.team,'sv'));
}

export function landscapeCuts(rows:ReturnType<typeof landscapeRows>){
 // SHL has 14 teams. Do not infer playoff boundaries from incomplete league membership.
 return rows.length===14?[5,9,11].map(i=>({value:(rows[i].value+rows[i+1].value)/2,tied:rows[i].value===rows[i+1].value})):[];
}

export function landscapeScale(values:number[],metric:PointsMetric){
 const high=Math.max(0,...values),low=Math.min(high,...values);
 const span=Math.max(high-low,metric==='points'?4:0.2);
 const choices=metric==='points'?[1,2,5,10,20,25,50,100]:[0.05,0.1,0.2,0.25,0.5,1];
 const step=choices.find(n=>n>=span/6)??choices.at(-1)!;
 const min=Math.max(0,Math.floor((low-step*0.25)/step)*step);
 const max=Math.max(min+step,Math.ceil((high+step*0.25)/step)*step);
 const ticks=Array.from({length:Math.round((max-min)/step)+1},(_,i)=>Number((min+i*step).toFixed(4))).reverse();
 return {min,max,ticks};
}

export function spaceLabels(anchors:number[],top:number,bottom:number,gap:number){
 // Anchors retain exact proportional positions. Only labels move to avoid collisions.
 const labels:number[]=[];
 anchors.forEach((v,i)=>labels.push(Math.max(v,i?labels[i-1]+gap:top)));
 if(labels.length&&labels.at(-1)!>bottom){
  labels[labels.length-1]=bottom;
  for(let i=labels.length-2;i>=0;i--)labels[i]=Math.min(labels[i],labels[i+1]-gap);
 }
 return labels;
}
