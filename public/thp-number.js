// THP is always an integer number of power points, never an implicit M value.
function integerDigits(value){
 if(/^\d+$/.test(value))return value;
 const match=value.match(/^(\d{1,3})([., '])(\d{3}(?:\2\d{3})*)$/);
 return match?value.replace(/[., ']/g,''):null;
}
export function parseTotalHeroPower(value){
 if(typeof value!=='string'||value.length>64)return null;
 const text=value.normalize('NFKC').trim()
  .replace(/[\u061c\u200e\u200f]/g,'')
  .replace(/[\u0660-\u0669]/g,c=>String(c.charCodeAt(0)-0x660))
  .replace(/[\u06f0-\u06f9]/g,c=>String(c.charCodeAt(0)-0x6f0))
  .replace(/\u066c/g,',').replace(/\u066b/g,'.')
  .replace(/[\u00a0\u202f\u2009]/g,' ').replace(/ +/g,' ').replace(/’/g,"'");
 let digits=integerDigits(text);
 // Permit pasted whole-number amounts with a zero decimal part (e.g. 1.234.567,00).
 if(digits===null){const amount=text.match(/^(.+)[.,](0+)$/);if(amount)digits=integerDigits(amount[1]);}
 if(digits===null)return null;
 const power=Number(digits);
 return Number.isSafeInteger(power)&&power>0&&power<=999999999999?power:null;
}
export function formatTotalHeroPower(power,locale='en'){
 return Number.isSafeInteger(power)&&power>0?power.toLocaleString(locale,{maximumFractionDigits:0}):'';
}
