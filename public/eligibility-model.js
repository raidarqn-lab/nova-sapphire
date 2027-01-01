const categories=['canyon','desert','rotation','awards'];
const reasons=new Map([['no-show',16],['late-withdrawal',17],['missed-signup',18],['vs-strategy',19],
 ['attendance',20],['leadership',21],['repeated-withdrawal',27],['vs-over',19],['vs-under',19],
 ['donations',30],['donations-under',30],['performance',31]]);
const date=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s);

// Never pass a raw response through to the DOM or send identity fields with a request.
export function restrictions(result){
 if(result?.allowed!==true||!date(result.today)||!Array.isArray(result.entries))throw Error('Unavailable');
 const seen=new Set();
 return result.entries.map(({id,version,category,reason,award,incidentOn,eligibleOn,position,startsOn=null,reviewStatus})=>{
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
    &&['desert','canyon'].includes(category)?incidentOn:null,eligibleOn,position,startsOn,upcoming:startsOn!=null&&startsOn>result.today,reviewStatus};
 });
}
