// Synthetic PostgreSQL fixture. No production records or network required.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {PGlite}=await import(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const db=new PGlite();
const migration=name=>readFileSync(new URL('../supabase/migrations/'+name+'.sql',import.meta.url),'utf8');
const sql=migration('20261221200231_member_train_portraits');
const projection=migration('20261221103701_passport_weekly_contributions')
 .match(/create or replace function nova_evidence_private\.train_member_rows[\s\S]+?\$\$;/)[0];
const account='00000000-0000-0000-0000-000000000001';
const week='2026-12-21';
const member={accountId:account};
const request=async(action,args=member)=>(await db.query('select public.nova_train_store($1,$2) response',[action,args])).rows[0].response;
const photos=(w=week,auth=member)=>request('member-train-portraits',{...auth,week:w});
const archive=i=>'00000000-0000-0000-0000-00000000000'+i;
try{
 await db.exec(`
 create role anon;create role authenticated;create role service_role;
 create schema nova_evidence_private;create schema transfer_private;create schema nova_photos_private;
 set search_path=nova_evidence_private,public;
 create table member_links(account_id uuid,active boolean);
 insert into member_links values('${account}',true);
 create table hub_staff(email text,status text,role text,alliances jsonb);
 insert into hub_staff values('leader@test.invalid','active','officer','["NvSP"]');
 create table train_weeks(week date primary key,published jsonb,draft jsonb);
 create table transfer_private.portal_records(kind text,key text,payload jsonb,primary key(kind,key));
 create table nova_photos_private.timeline(player_key text,uid text,asset uuid,slot int,current_photo boolean);
 create table nova_photos_private.assets(uid text,id uuid primary key,archived_at timestamptz,url text);
 create function nova_photos_private.game_url(jsonb) returns text language sql as $$select $1->>'avatarUrl'$$;
 create function is_current_nvsp(jsonb) returns boolean language sql as $$select $1->>'alliance'='NvSP'$$;
 create function train_effective(jsonb,date,date) returns jsonb language sql as $$select $1$$;
 ${projection}
 create function public.nova_train_store(action text,args jsonb) returns jsonb
 language plpgsql security definer set search_path='' as $$
 declare today date:='${week}'; can_edit boolean; result jsonb;
 begin
 can_edit:=exists(select 1 from nova_evidence_private.hub_staff where email=lower(args->>'staffEmail') and status='active' and (role='master' or alliances ? 'NvSP'));
 if action='member-trains' then
  if not can_edit and not exists(select 1 from nova_evidence_private.member_links where account_id=(args->>'accountId')::uuid and active) then raise exception 'Access denied';end if;
  select coalesce(jsonb_agg(jsonb_build_object('week',week,'rows',nova_evidence_private.train_member_rows(nova_evidence_private.train_effective(published,week,today)->'rows')) order by week),'[]') into result from nova_evidence_private.train_weeks where published is not null;
  return result;
 end if;
 if can_edit then return '"leadership"';end if;
 raise exception 'Access denied';
 end $$;
 revoke all on function public.nova_train_store(text,jsonb) from public,anon,authenticated;
 grant execute on function public.nova_train_store(text,jsonb) to service_role;
 insert into transfer_private.portal_records
 select 'players','p'||n,jsonb_build_object('alliance',case when n=4 then 'Other' else 'NvSP' end,
  'sourceUid',n::text,'name','Repeated name','avatarUrl','fixture-'||n) from generate_series(1,9) n;
 insert into nova_photos_private.assets select n::text,('00000000-0000-0000-0000-00000000000'||n)::uuid,
  case when n<>5 then now() end,'fixture-'||n from generate_series(1,9) n;
 insert into nova_photos_private.timeline select 'p'||uid,uid,id,case when uid='6' then 2 else 1 end,uid<>'7' from nova_photos_private.assets;
 update transfer_private.portal_records set payload=payload||'{"sourceUid":"999"}' where key='p8';
 update transfer_private.portal_records set payload=payload||'{"avatarUrl":"changed"}' where key='p9';
 `);
 const published={rows:[
  {day:0,slot:1,departureIndex:7,playerKey:'p1',name:'Owner',giftPlayerKey:'p2',giftName:'Recipient',vipPlayerKey:'p3',vipName:'VIP',
   award:'Top VS Score',reason:'private',backupKey:'p1',portraitAsset:archive(1),vipPortraitAsset:archive(1)},
  {day:3,slot:2,departureIndex:0,playerKey:'p3',vipPlayerKey:'p2'},
  {day:1,slot:1,playerKey:'p4',vipPlayerKey:'p5'},
  {day:1,slot:2,playerKey:'p6',vipPlayerKey:'p7'},
  {day:2,slot:1,playerKey:'p8',vipPlayerKey:'p9'},
  {day:2,slot:2,playerKey:'p1',trainType:'purchased'},
  {day:3,slot:1,playerKey:'p1',draft:true},
  {day:4,slot:1,playerKey:'p1',published:false},
  {day:4,slot:2,playerKey:'p1',status:'cancelled'},
  {day:5,slot:1,playerKey:'p1'},{day:5,slot:1,playerKey:'p2'},
  {day:6,vipPlayerKey:'p3'}
 ]};
 const draft={rows:[{day:0,slot:1,playerKey:'p1'}]};
 await db.query("insert into train_weeks values($1,$2,$3),('2026-12-28',null,$3),('2026-12-14',$3,null)",[week,published,draft]);
 const before=await request('member-trains');
 await db.exec(sql);await db.exec(sql);
 await db.exec('set role service_role');
 assert.deepEqual(await request('member-trains'),before);
 assert.equal(await request('train-load',{staffEmail:'leader@test.invalid'}),'leadership');
 const result=await photos();
 assert.equal(result.week,week);
 assert.equal(result.rows.length,6);
 assert.deepEqual(result.rows[0],{day:0,slot:1,departureIndex:7,playerKey:'p2',vipPlayerKey:'p3',portraitAsset:archive(2),vipPortraitAsset:archive(3)});
 assert.deepEqual(result.rows[4],{day:3,slot:2,departureIndex:0,playerKey:'p3',vipPlayerKey:'p2',portraitAsset:archive(3),vipPortraitAsset:archive(2)});
 for(const row of result.rows.slice(1,4))assert.equal(row.portraitAsset||row.vipPortraitAsset,null);
 assert.equal(result.rows[5].vipPortraitAsset,archive(3));assert.equal(result.rows[5].portraitAsset,null);
 assert.doesNotMatch(JSON.stringify(result),/p1"|private|fixture-|Owner|Repeated name|sourceUid|backup|reason|award/);
 for(const w of ['2026-12-28','2026-12-22','2026-12-07'])assert.deepEqual(await photos(w),{week:w,rows:[]});
 assert.deepEqual(await photos(week,{staffEmail:'LEADER@test.invalid'}),result);
 for(const actor of [{},{staffEmail:'unknown@test.invalid'},{accountId:archive(9)}])await assert.rejects(photos(week,actor),/Access denied/);
 for(const role of ['anon','authenticated']){
  await db.exec('set role '+role);
  await assert.rejects(photos(),/permission denied/);
 }
 await db.exec("reset role;update member_links set active=false;update hub_staff set status='inactive';set role service_role");
 await assert.rejects(photos(),/Access denied/);
 await assert.rejects(photos(week,{staffEmail:'leader@test.invalid'}),/Access denied/);
 console.log('Published train portraits passed with gifts, swaps, missing copies, identity changes, permission loss and unchanged Home data.');
}finally{await db.close()}
