import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreSeries,curvePath} from '../public/performance-series.js';
import {rankingCopy} from '../public/performance-controls-copy.js';
import {languages} from '../public/passport-language.js';

const week=(offset,score)=>({day:new Date(Date.parse('2026-12-14')+offset*7*86400000).toISOString().slice(0,10),score});

test('scores use real dates and preserve order in the source list',()=>{
 const records=[week(4,10),week(0,8),week(3,0),week(1,null)];
 const copy=structuredClone(records);
 const {runs,peak,start,end}=scoreSeries(records,7);
 assert.deepEqual(records,copy);
 assert.equal(peak,10);
 assert.equal(start,Date.parse(records[1].day));
 assert.equal(end,Date.parse(records[0].day));
 assert.deepEqual(runs.map(run=>run.map(p=>[p.index,p.x,p.y])),[[[1,0,20]],[[2,75,100],[0,100,0]]]);
});

test('a gap or omitted day splits daily trends and zero is measurable',()=>{
 const dates=[10,11,12,13,15,16].map((day,i)=>({day:'2026-12-'+day,score:[10,null,0,0,12,8][i]}));
 const {runs,floor}=scoreSeries(dates,1,{detail:true});
 assert.deepEqual(runs.map(run=>run.map(p=>p.score)),[[10],[0,0],[12,8]]);
 assert.equal(floor,0);
 const single=scoreSeries([week(0,0)],7,{detail:true}).runs[0];
 assert.equal(curvePath(single),'M50 100');
 assert.deepEqual(scoreSeries([week(0,null),week(1,NaN)],7).runs,[]);
});

test('the detail scale includes every point and does not change the Home baseline',()=>{
 const records=[81924412,85994283,87724274,83220452].map((score,i)=>week(i,score));
 const detail=scoreSeries(records,7,{detail:true}),home=scoreSeries(records,7);
 assert.equal(home.floor,0);
 assert.ok(detail.floor>0&&detail.floor<Math.min(...records.map(r=>r.score)));
 assert.equal(detail.peak,home.peak);
 assert.equal(detail.peak,records[2].score);
 assert.equal(detail.runs[0][2].y,0);
 assert.equal(scoreSeries([week(0,14),week(1,14)],7,{detail:true}).floor,0);
});

test('curve segments stay between measured scores at steep edges, peaks and plateaus',()=>{
 const values=[0,710,720,60,20,20,0,16,195,0];
 const run=scoreSeries(values.map((score,i)=>week(i,score)),7).runs[0];
 const [start,...segments]=curvePath(run).split(' C');
 assert.equal(start,'M0 100');
 assert.equal(segments.length,run.length-1);
 for(const [i,segment] of segments.entries()){
  const [x1,y1,x2,y2,x,y]=segment.split(' ').map(Number),a=run[i],b=run[i+1];
  assert.equal(x,b.x);assert.equal(y,b.y);
  assert.ok(a.x<x1&&x1<x2&&x2<b.x);
  for(const value of [y1,y2])assert.ok(value>=Math.min(a.y,y)&&value<=Math.max(a.y,y));
 }
});

test('all supported languages name the filters and daily comparison',()=>{
 for(const lang of Object.keys(languages)){
  const {filters,sameDay}=rankingCopy(lang);
  assert.ok(filters&&sameDay);
  if(lang!=='en'){
   assert.notEqual(filters,rankingCopy('en').filters);
   assert.notEqual(sameDay,rankingCopy('en').sameDay);
  }
 }
});
