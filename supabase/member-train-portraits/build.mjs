// Apply to the reviewed, private nova-bounty bundle. Do not vendor the
// unrelated auth, evidence, admin and roster handlers into the member site.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

const reviewed='84917dc3eb9521b9c5c7e8cd334a587cbbb99c63dd703bda77cf237568c40e0f';
const handler=readFileSync(new URL('./handler.mjs',import.meta.url),'utf8');
const insertion="   if(body.action==='extract-page')";
const branch=`   if(!staff&&body.action==='member-trains'&&Object.hasOwn(body,'portraitWeek')){
    return await trainPortraitReply(body.portraitWeek,actor,api,liveUrl,memberPortraits,reply);
   }
`;

export function withTrainPortraits(source){
 if(createHash('sha256').update(source).digest('hex')!==reviewed||source.split(insertion).length!==2){
  throw Error('Review the current nova-bounty source before changing its authenticated train handler.');
 }
 return handler+'\n'+source.replace(insertion,branch+insertion);
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [, ,input,output]=process.argv;
 if(!input||!output)throw Error('Supply the current nova-bounty source and a new private output path.');
 writeFileSync(output,withTrainPortraits(readFileSync(input,'utf8')),{flag:'wx',mode:0o600});
}
