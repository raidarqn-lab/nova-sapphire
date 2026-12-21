// Offline synthetic schema shared by the privacy and load-budget suites.
export async function setupProgress(db,a,b,prior){
 await db.exec(`
 create role anon;create role authenticated;create role service_role;
 create schema nova_evidence_private;
 create schema transfer_private;
 set search_path=nova_evidence_private,public;
 create table transfer_private.portal_records(key text,kind text,payload jsonb,primary key(kind,key));
 insert into transfer_private.portal_records values
  ('p','players','{"name":"Oak","sourceUid":"100","alliance":"NvSP","server":"1616"}'),
  ('q','players','{"name":"Oak","sourceUid":"200","alliance":"NvSP","server":"1616"}');
 create table portal_reminders(singleton boolean,settings jsonb);
 insert into portal_reminders values(true,'{"topVS":true,"topDonations":true,"hold":true}');
 create table member_links(account_id uuid,player_key text,active boolean);
 insert into member_links values ('${a}','p',true),('${b}','q',true);
 create table admin_identities(email text,player_key text);
 insert into admin_identities values('lead@test.invalid','p');
 create table hub_staff(email text,role text,status text,alliances jsonb);
 create table manual_accounts(account_id uuid primary key,player_key text,leader_email text,account_type text,active boolean);
 create table roster_leadership_access(account_id uuid,player_key text,email text,eligible boolean);
 create table roster_eligible_fixture(account_id uuid primary key);
 create function roster_leader_eligible(account uuid) returns boolean language sql stable set search_path='' as $$
  select exists(select from nova_evidence_private.roster_eligible_fixture where account_id=account)$$;
 create table member_intake_history(player_key text,actor text,saved_at timestamptz,revision bigint,data jsonb);
 create index member_intake_history_player on member_intake_history(player_key,saved_at);
 create table passport_reviews(player_key text,reviewed_at timestamptz);
 create table batches(id text primary key,state text,notes jsonb);
 insert into batches values ('a','approved','{}'),('b','pending_review','{}'),
  ('c','pending_review','{"autoScoreSync":"1"}'),('d','rejected','{"autoScoreSync":"1"}');
 create table published_scores(id int generated always as identity,batch_id text,player_key text,player_name text,
  metric text,period_type text,period_start date,score bigint,alliance text,server text,published_at timestamptz);
 create index published_scores_period on published_scores(metric,period_type,period_start desc,score desc);
 create index published_scores_player_period on published_scores(player_key,metric,period_type,period_start);
 create view submissions as select batch_id,player_key,metric,period_type,period_start,score,alliance,server,published_at from published_scores;
 create table duel_week_strategy(week date primary key,mode text,limits jsonb,note text default 'staff-only',
  revision bigint default 1,updated_by text default 'lead@test.invalid',updated_at timestamptz default now());
 create function valid_duel_limits(v jsonb) returns boolean language sql immutable as $$
  select jsonb_array_length(v->'hold')=6 and jsonb_array_length(v->'win')=6$$;
 create table vs_opponents(week date primary key,server int,tag text,roster jsonb);
 create table vs_daily_finals(game_date date,server text,alliance text,score bigint,primary key(game_date,server,alliance));
 create function is_current_nvsp(p jsonb) returns boolean language sql immutable as $$
  select p->>'server'='1616' and p->>'alliance'='NvSP' and coalesce(p->>'deleted','false')<>'true'
   and nullif(p->>'mergedInto','') is null and coalesce(p->>'status','')<>'deleted'$$;
 create index portal_current_nvsp_name on transfer_private.portal_records(lower(payload->>'name'),key)
  where kind='players' and is_current_nvsp(payload);
 create index portal_player_uid on transfer_private.portal_records((payload->>'sourceUid')) where kind='players';
 create function passport_my_trains(text,text,date,boolean) returns jsonb language sql as $$select '[]'::jsonb$$;
 create function passport_signups(text) returns jsonb language sql as $$select '[]'::jsonb$$;
 create function passport_event_boards(text,text,date) returns jsonb language sql as $$select '[]'::jsonb$$;
 create function passport_dashboard_profile(text,text) returns jsonb language sql as $$select '{}'::jsonb$$;
 create function passport_dashboard_storms(text,date,boolean) returns jsonb language sql as $$select '[]'::jsonb$$;
 create function passport_dashboard_trains(text,text,date) returns jsonb language sql as $$select '{}'::jsonb$$;
 create function passport_dashboard_meteorite(text,date) returns jsonb language sql as $$select '[]'::jsonb$$;
 create function passport_weekly(date) returns jsonb language sql as $$
  select '{"week":"2026-12-14","vs":[],"donations":[],"storms":[]}'::jsonb$$;
 create function train_previous_scores(date) returns table(player_key text,vs numeric,donations numeric)
  language sql as $$select 'p'::text,80::numeric,0::numeric$$;
 ${prior.slice(prior.indexOf('create or replace function nova_evidence_private.passport_scoreboards'),prior.indexOf('-- Award copy'))}
 revoke all on function passport_performance(uuid,text,boolean) from public,anon,authenticated,service_role;
 `);
}
