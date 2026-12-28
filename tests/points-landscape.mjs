import assert from 'node:assert/strict';
import {landscapeRows,landscapeCuts,landscapeScale,spaceLabels} from '../lib/points-landscape.ts';
const points=[61,49,48,46,41,39,38,37,37,36,35,31,25,23];
const rows=points.map((points,i)=>({team:`Team ${i}`,points,played:i===1||i===7?27:26,gf:80,ga:70}));
assert.equal(landscapeRows(rows,'ppg')[1].team,'Team 2');
assert.equal(landscapeRows(rows,'ppg')[8].team,'Team 9');
assert.deepEqual(landscapeCuts(landscapeRows(rows,'points')).map(c=>c.value),[39,36,25]);
assert.equal(landscapeCuts(landscapeRows(rows.slice(0,13),'points')).length,0);
assert.equal(landscapeRows([{team:'Zero',points:0,played:0,gf:0,ga:0}],'ppg').length,0);
const tied=rows.map(r=>({...r,points:10}));
assert.ok(landscapeCuts(landscapeRows(tied,'points')).every(c=>c.tied));
for(const metric of ['points','ppg']){
 const ordered=landscapeRows(rows,metric),sc=landscapeScale(ordered.map(r=>r.value),metric);
 assert.deepEqual(landscapeCuts(ordered).map(c=>c.value),[ordered[5].value,ordered[9].value,ordered[12].value]);
 assert.ok(sc.max>=ordered[0].value&&sc.min<=ordered.at(-1).value&&sc.max>sc.min);
 const ys=spaceLabels(Array(14).fill(588),22,588,31);
 assert.ok(ys[0]>=22&&ys.at(-1)<=588&&ys.every((y,i)=>i===0||y-ys[i-1]>=31));
}
console.log('PASS points landscape: points per game, cutoffs, ties, scale, label collision avoidance.');

import {leagueViewFromQuery,shlStandingsRows,standingsPosition} from '../lib/league-view.ts';
assert.equal(leagueViewFromQuery(null,null),'actual');
assert.equal(leagueViewFromQuery('actual','share'),'actual');
assert.equal(leagueViewFromQuery('landscape',null),'landscape');
assert.equal(leagueViewFromQuery('performance',null),'performance');
assert.equal(leagueViewFromQuery('xg',null),'performance');
assert.equal(leagueViewFromQuery('expected',null),'performance');
assert.equal(leagueViewFromQuery(null,'xgfRate'),'performance');
const testGames=[
 {home:'A',away:'B',resultHome:4,resultAway:2,overtime:false},
 {home:'C',away:'A',resultHome:3,resultAway:2,overtime:true},
 {home:'B',away:'C',resultHome:1,resultAway:0,overtime:true},
];
const actual=shlStandingsRows(testGames);
assert.deepEqual(actual.map(r=>[r.team,r.points,r.played,r.wins,r.losses]),[['A',4,2,1,1],['C',3,2,1,1],['B',2,2,1,1]]);
assert.equal(standingsPosition(actual,actual[1]),2);
assert.equal(standingsPosition([actual[0],{...actual[0],team:'D'}],actual[0]),1);
assert.deepEqual(landscapeRows(actual,'ppg').map(r=>r.value),[2,1.5,1]);
console.log('PASS league navigation: default view, legacy links, actual standings, ties, PPG.');
