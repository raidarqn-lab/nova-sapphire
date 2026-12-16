// Plausibility check against observed game values (LWServers, NOVA Tracker), kept by the hub
// in powerReference. Only a warning: the member can always save after checking.
export const SQUAD_LIMIT=3500000;
export const THP_LIMIT=5000000;
export const STALE_DAYS=30;

// The strongest squad is the one LWServers estimates ("1st squad").
export function squadWarning(powers,reference){
 const expected=reference?.firstSquad,entered=Math.max(0,...powers.filter(Number.isFinite));
 if(!Number.isSafeInteger(expected)||expected<=0||!entered)return null;
 const off=entered-expected;
 return Math.abs(off)>SQUAD_LIMIT?{direction:off>0?'high':'low',expected,entered}:null;
}
export function thpWarning(entered,reference){
 const expected=reference?.thp;
 if(!Number.isSafeInteger(expected)||expected<=0||!Number.isSafeInteger(entered)||entered<=0)return null;
 const off=entered-expected;
 return Math.abs(off)>THP_LIMIT?{direction:off>0?'high':'low',expected,entered}:null;
}

// Own data: the last save by the member or leadership. Automatic updates from the player record do not count.
export function staleDetails(record,now=Date.now()){
 if(!record?.current)return false;
 const at=Date.parse(record.ownSavedAt||record.current.updatedAt);
 return Number.isFinite(at)&&now-at>STALE_DAYS*86400000;
}

// Whole numbers with the language's grouping (1.234.567 in German, 1,234,567 in English).
export function formatWhole(value,locale='en'){
 return Number.isSafeInteger(value)&&value>=0?value.toLocaleString(locale,{maximumFractionDigits:0}):'';
}
// Typed or formatted whole numbers back to a number. Accepts the grouping of every Passport language.
export function parseWhole(value,{min=0,max=999999999999}={}){
 if(typeof value!=='string'||value.length>64)return null;
 const text=value.normalize('NFKC').trim()
  .replace(/[؜‎‏]/g,'')
  .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x660))
  .replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-0x6f0))
  .replace(/٬/g,',').replace(/[   ]/g,' ').replace(/ +/g,' ').replace(/’/g,"'");
 let digits=/^\d+$/.test(text)?text:null;
 if(digits===null){const match=text.match(/^(\d{1,3})([., '])(\d{3}(?:\2\d{3})*)$/);if(match)digits=text.replace(/[., ']/g,'');}
 if(digits===null)return null;
 const number=Number(digits);
 return Number.isSafeInteger(number)&&number>=min&&number<=max?number:null;
}
// Squad power in millions with at most two decimals, for display after editing.
export function twoDecimals(value){
 const number=Number(value);
 return Number.isFinite(number)&&number>0?String(Math.round(number*100)/100):value;
}
