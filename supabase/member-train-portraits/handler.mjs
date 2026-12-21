// The shared handler already verified the session and the member access gate.
// Only accept a week from the caller. Neither an occupant nor a path is input.
export async function trainPortraitReply(week,actor,api,origin,sign,reply){
 const day=typeof week==='string'&&/^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$/.test(week)?new Date(week+'T00:00Z'):null;
 if(day?.getUTCDay()!==1||day.toISOString().slice(0,10)!==week)return reply(400,{error:'Invalid week.'});
 const identity=actor.leaderEmail?{staffEmail:actor.leaderEmail}:{accountId:actor.accountId};
 let schedule;
 try{
  schedule=await api('/rest/v1/rpc/nova_train_store','POST',{action:'member-train-portraits',args:{...identity,week}});
 }catch(error){
  if(error?.memberSafe&&error.message==='Access denied')return reply(403,{error:'Access denied.'});
  return reply(503,{error:'Portraits unavailable.'});
 }
 if(schedule?.week!==week||!Array.isArray(schedule.rows)||schedule.rows.length>14)return reply(503,{error:'Portraits unavailable.'});

 // Reuse the authenticated chat signer. It deduplicates archived Nova IDs,
 // signs one batch for 15 minutes and leaves missing or failed copies null.
 const posts=schedule.rows.flatMap(row=>[
  {portraitAsset:row.portraitAsset},{portraitAsset:row.vipPortraitAsset}
 ]);
 const signed=await sign({allowed:true,posts},api,origin);
 const rows=schedule.rows.map(({day,slot,departureIndex,playerKey,vipPlayerKey},i)=>({
  day,slot,departureIndex,playerKey,vipPlayerKey,
  portrait:signed.posts[2*i].portrait,vipPortrait:signed.posts[2*i+1].portrait
 }));
 return reply(200,{week,rows});
}
