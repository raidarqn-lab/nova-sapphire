import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url),out=new URL('dist/',root);
await mkdir(out,{recursive:true});
await cp(new URL('public/',root),out,{recursive:true});
const indexPath=new URL('index.html',out);
await writeFile(indexPath,(await readFile(indexPath,'utf8')).replaceAll('href="/','href="./').replaceAll('src="/','src="./'));
const appPath=new URL('app.js',out);
let app=(await readFile(appPath,'utf8')).replaceAll('src="/assets/','src="./assets/');
// Password sign-in is provided by the deployed Supabase service.
// Keep auth() navigation intact; only the unused local-server session is disabled.
app=app.replace('async function session(){',"async function session(){return {user:null,csrf:''};");
await writeFile(appPath,app);
await writeFile(new URL('.nojekyll',out),'');
console.log('GitHub Pages site prepared at '+fileURLToPath(out));


// Temporary intake mode. Preserve the unfinished member site in source for its later launch.
await cp(new URL('intake.html',out),new URL('index.html',out));
for(const file of ['events.html','shop.html','desert-storm.html','hall-of-fame.html','bounties.html','members.html'])await writeFile(new URL(file,out),'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>NvSP · Member Details</title><meta http-equiv="refresh" content="0;url=./intake.html"><a href="./intake.html">Open My Details</a>');
await writeFile(new URL('announcements.html',out),'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>NvSP · Announcements</title><meta http-equiv="refresh" content="0;url=./intake.html#announcements"><a href="./intake.html#announcements">Announcements</a>');

// Share only the public game calendar with Planning. No member feed or staff records.
const {withCalendar}=await import('../public/daily-deals.js');
const deals=withCalendar([],0).map(({payload:{aid},title,body,startsAt,endsAt,art})=>
 ({aid,title,body,startsAt,endsAt,art}));
await writeFile(new URL('hot-deals.json',out),JSON.stringify(deals));
