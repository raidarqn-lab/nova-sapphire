import {el,button,format,icon} from './member-ui.js';
import {eventLabels} from './member-events-copy.js';
import {activityNames} from './member-sections.js';
import {copy} from './performance-copy.js';
import {homeCopy} from './passport-home-copy.js?v=1';
import {briefCopy} from './passport-briefing.js?v=dashboard-1';
import {bossLabels} from './member-bosses-copy.js';
import {bossSeries} from './member-bosses-model.js';
import {trainDataset} from './member-trains-model.js';
import {eventArchive,ownAlliance} from './member-events-model.js';
import {t} from './intake-i18n.js?v=stacked-2';
import {insightCopy} from './passport-insights-copy.js';
import {peers,recorded,savedSquads,squadChange,stormRecord,privateBests,verifiedDuel} from './passport-progress-model.js';
import {posterRange} from './night-express.mjs?v=swaps-1';
import {weekDate} from './member-week-model.js';

function line(label,value,run,note){
 const row=run?button('',run,'nv-line'):el('div','nv-line');
 const text=el('span','',label);
 if(note)text.append(el('small','',note));
 row.append(text,el('bdi','',value));
 if(run)row.append(icon('arrow'));
 return row;
}
const memory=new WeakMap();
export function drawInsights(panel,data,record,lang,open,navigate){
 const d=insightCopy(lang),p=copy(lang),e=eventLabels(lang),b=bossLabels(lang),brief=briefCopy(lang);
 const num=n=>format(n,lang),date=s=>weekDate(s,lang);
 const progress=data.progress||{},mine=panel.id==='journey';
 const heading=el('h1','',d[panel.id]),grid=el('div','nv-sheets');
 const old=memory.get(panel)||new Set();memory.set(panel,old);
 function section(label,id){
  const block=el('section','nv-sheet');
  block.dataset.topic=id;block.append(el('h2','',label));grid.append(block);return block;
 }
 function fold(key,label){
  const details=el('details','nv-foldout');
  details.open=old.has(key);
  details.ontoggle=()=>{if(details.isConnected)details.open?old.add(key):old.delete(key)};
  details.append(el('summary','',label));return details;
 }
 const jump=(kind,scope,day,time)=>()=>open(kind,scope,undefined,{day,time,...(['boss','rampage'].includes(kind)?{bossDate:day}:{})});
 if(mine){
  const squads=savedSquads(record),peer=peers(progress);
  if(squads.length){
   const block=section(homeCopy(lang)[2],'squads');
   if(record.current?.updatedAt)block.append(el('small','',new Date(record.current.updatedAt).toLocaleDateString(lang)));
   const scale=Math.max(...squads.map(x=>x.power),peer?.median||0,1);
   function bar(label,value){
    const row=line(label,num(value)),meter=el('div','nv-meter');
    const ink=el('i');ink.style.width=(value/scale*100)+'%';meter.append(ink);
    row.append(meter);block.append(row);return row;
   }
   for(const s of squads){
    bar(t('squad',{n:s.slot})+' · '+t(s.type),s.power);
    if(s.slot===1&&peer&&s.power===peer.score&&peer.hq===record.current.hqLevel)
     bar('HQ '+peer.hq+' · '+d.comparison+' ('+num(peer.count)+')',peer.median).classList.add('nv-peers');
   }
   const delta=squadChange(record);
   if(delta)block.append(line(t('squad',{n:1})+' · '+p[12],(delta.change>0?'+':'')+num(delta.change),null,
    [delta.from,delta.to].map(s=>new Date(s).toLocaleDateString(lang)).join(' – ')));
   if(squads[0].slot===1)block.append(line(d.next+' · '+t('squad',{n:1}),num((Math.floor(squads[0].power/1e6)+1)*1e6)));
   block.append(line(t('allUpdates'),' ',()=>navigate('journal')));
  }
  const cards=privateBests(data),labels={...activityNames(lang),...e};
  for(const kind of ['boss','rampage'])for(const group of bossSeries(data.reports,kind)){
   if(!group.rows.length)continue;
   const best=group.rows.reduce((a,x)=>x.score>a.score?x:a);
   cards.push({...best,kind,scope:group.key,title:(kind==='boss'?b.boss:b.rampage)+' '+group.label});
  }
  if(cards.length){
   const block=section(d.records,'records');
   for(const r of cards.sort((a,b)=>b.day.localeCompare(a.day))){
    const title=r.title||[labels[r.kind],e[r.scope]||({week:p[6],day:p[5],server:'1616'})[r.scope]].filter(Boolean).join(' · ');
    block.append(line(title,num(r.score)+(r.kind==='street'?' m':''),jump(r.kind,r.scope,r.day,r.time),date(r.day)));
   }
  }
  const seasons=(data.season||[]).filter(r=>r?.season&&r.scores&&r.date&&r.date<=data.today);
  if(seasons.length){
   const block=section(d.season,'seasons');
   for(const [i,r] of seasons.entries()){
    const entry=fold('season'+r.season,d.season+' '+num(r.season)+' · '+date(r.date));
    if(!i&&!old.has('seasonSeen')){entry.open=true;old.add('seasonSeen');old.add('season'+r.season)}
    for(const k of ['mutualAssistance','cleanUp','conquest','defeat'])if(Number.isFinite(r.scores[k]))entry.append(line(d[k],num(r.scores[k])));
    block.append(entry);
   }
  }
  const {mine:rides,counts,next}=trainDataset(data);
  if(rides.length||next){
   const block=section(p[2],'trains');
   if(next)block.append(line(p[22],date(next.date)+' · '+next.time,()=>open('trains'),p[23]));
   if(rides.length)for(const [role,label] of [['conductor',p[19]],['vip','VIP'],['passenger',p[20]]])
    block.append(line(label,num(counts[role]),()=>open('trains','mine',undefined,{trains:{scope:'mine',role}})));
  }
 }else{
  const duels=(progress.weeks||[]).map(w=>[w.week,verifiedDuel(w)]).filter(([,m])=>m);
  if(duels.length){
   const block=section(d.result,'duels');
   block.append(el('small','',d.days+' · NvSP / '+e.opponent));
   for(const [day,m] of duels){
    const detail=fold('duel'+day,posterRange(day,lang)+' · '+m.tag+' #'+m.server+' · '+num(m.won)+' – '+num(m.lost));
    detail.append(line('NvSP',m.tag+' #'+m.server));
    for(const r of m.days)detail.append(line(date(r.day),num(r.alliance)+' / '+num(r.opponent)));
    block.append(detail);
   }
  }
  const history=recorded(progress);
  if(history.length){
   const block=section(d.counted,'totals');
   for(const w of history){
    const detail=fold('total'+w.week,posterRange(w.week,lang));
    for(const [kind,key] of [['vs',6],['donations',7]]){
     const x=w[kind];if(x?.count>=3&&Number.isFinite(x.total))detail.append(
      line(brief[key]+' · '+num(x.count)+' '+e.players,num(x.total),()=>open(kind,'week',w.week)));
    }
    block.append(detail);
   }
  }
  const g=progress.growth;
  if(g?.count>=5&&g.days===30&&g.before>0&&g.after>0){
   const block=section(d.firstPower,'collective');
   block.append(el('small','',num(g.count)+' '+e.players+' · '+num(g.days)+' '+p[18]));
   block.append(line(p[35],num(g.before)),line(p[9],num(g.after)),line(p[12],(g.after>g.before?'+':'')+num(g.after-g.before)));
  }
  const archive=eventArchive(data,'meteorite');
  const rounds=['round1','round2'].flatMap(key=>archive[key].flatMap(report=>{
   const scores=report.alliances?.filter(ownAlliance);
   return scores?.length===1&&scores[0].score!=null?[{...report,score:scores[0].score}]:[];
  }));
  if(rounds.length){
   const block=section(e.meteorite,'meteorite');
   for(const r of rounds.sort((a,b)=>b.day.localeCompare(a.day)).slice(0,6))block.append(
    line(date(r.day)+' · '+e[r.scope],typeof r.score==='string'?r.score:num(r.score),jump('meteorite',r.scope,r.day)));
  }
 }
 for(const kind of ['desert','canyon']){
  const {teams,assignments}=stormRecord(data,kind);
  const outcomes=teams.filter(r=>r.wins+r.losses);
  const own=teams[0].played.filter(r=>r.rows?.filter(x=>x.mine===true).length===1);
  if(mine&&!assignments.length&&!own.length||!mine&&!outcomes.length)continue;
  const block=section(e[kind],kind);
  if(mine){
   if(assignments.length)for(const key of ['starter','sub'])block.append(
    line(e[key],num(assignments.filter(k=>k===key).length),jump(kind,'lineup')));
   if(own.length){
    const row=own[0].rows.find(r=>r.mine===true);
    block.append(line(date(own[0].day),num(row.score),jump(kind,'alliance',own[0].day,own[0].time),d.recent));
    for(const key of ['battle','tactics','cooperation'])if(Number.isFinite(row[key]))block.append(line(e[key],num(row[key])));
   }
  }else for(const r of outcomes){
   const title=r.team?e.team+' '+r.team:e.teams;
   block.append(line(title,num(r.wins)+' / '+num(r.losses),null,e.win+' / '+e.loss));
   const detail=fold('match'+kind+r.team,d.recent+' · '+title);
   for(const m of r.played.filter(m=>typeof m.won==='boolean').slice(0,12))
    detail.append(line(date(m.day),m.won?e.win:e.loss,jump(kind,'alliance',m.day,m.time)));
   block.append(detail);
  }
 }
 if(!grid.childElementCount){
  const block=section(mine?d.records:d.recent,'empty');
  block.append(el('p','',p[16]),line(mine?homeCopy(lang)[1]:p[0],'',()=>navigate(mine?'details':'performance')));
 }
 panel.replaceChildren(heading,grid);
}
