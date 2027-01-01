const categories=['canyon','desert','rotation','awards','warning'];
const reasons=new Map([['no-show',16],['late-withdrawal',17],['missed-signup',18],['vs-strategy',19],
 ['attendance',20],['leadership',21],['repeated-withdrawal',27],['vs-over',19],['vs-under',19],
 ['donations',30],['donations-under',30],['performance',31]]);
const date=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s);

// Never pass a raw response through to the DOM or send identity fields with a request.
export function restrictions(result){
 if(result?.allowed!==true||!date(result.today)||!Array.isArray(result.entries))throw Error('Unavailable');
 const seen=new Set();
 return result.entries.map(raw=>{const {id,version,category,reason,award,incidentOn,eligibleOn,position,startsOn=null,reviewStatus}=raw;
  const warning=category==='warning';
  if(warning&&(award!=null||![19,30,31].includes(reasons.get(reason))))throw Error('Invalid warning');
  const openRotation=category==='rotation'&&eligibleOn===null;
  if(!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)||seen.has(id)||
     !Number.isSafeInteger(version)||version<1||!categories.includes(category)||!reasons.has(reason)||
     !openRotation&&(!date(eligibleOn)||eligibleOn<=result.today)||
     incidentOn!=null&&(!date(incidentOn)||incidentOn>result.today)||
     category==='awards'&&!['top-vs','all'].includes(award)||
     position!=null&&(!Number.isSafeInteger(position)||position<1||category!=='rotation')||
     startsOn!=null&&(!date(startsOn)||category!=='awards'||startsOn>=eligibleOn)||
     ![null,'pending','upheld'].includes(reviewStatus))throw Error('Invalid restriction');
  seen.add(id);
  return {id,version,category,reasonIndex:reasons.get(reason),topVS:category==='awards'&&award==='top-vs',
   incidentOn:['no-show','late-withdrawal','missed-signup','attendance','repeated-withdrawal'].includes(reason)
    &&['desert','canyon'].includes(category)?incidentOn:null,eligibleOn,position,startsOn,upcoming:startsOn!=null&&startsOn>result.today,reviewStatus,...(raw.reviewRequired===true&&category==='awards'?{reviewRequired:true}:{}),...details(raw,result.today,category,incidentOn)};
 });
}

function details(raw,today,category,incidentOn){
 const out={};
 if(['rotation','awards','warning'].includes(category)&&Array.isArray(raw.evidence)){
  const seen=new Set(),items=[];
  for(const item of raw.evidence.slice(0,category==='warning'?1:28)){
   const {date:d,week,reason,strategy,score,limit}=item||{};
   const donation=reason==='donations-under',over=reason==='vs-over';
   if(!date(d)||!date(week)||d>=today||new Date(week).getUTCDay()!==1||
      !Number.isSafeInteger(score)||score<0||!Number.isSafeInteger(limit)||limit<=0||
      (over?score<=limit:score>=limit))continue;
   const day=(Date.parse(d)-Date.parse(week))/86400000;
   if(donation?day!==6||strategy!=null:
     (!over&&reason!=='vs-under')||day<0||day>(over?3:5)||!['hold','conserve','win'].includes(strategy)||over&&strategy==='win')continue;
   if(seen.has(d))continue;
   seen.add(d);items.push({date:d,week,reason,strategy:donation?null:strategy,score,limit});
  }
  if(items.length)out.evidence=items.sort((a,b)=>a.date.localeCompare(b.date));
 }
 const s=raw.storm;
 if(incidentOn&&['canyon','desert'].includes(category)&&s?.mode===category)
  out.storm={team:['A','B'].includes(s.team)?s.team:null,role:['start','sub'].includes(s.role)?s.role:null};
 return out;
}
