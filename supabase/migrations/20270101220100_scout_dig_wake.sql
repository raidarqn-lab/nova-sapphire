create table nova_evidence_private.scout_dig_wakes(
 ref text primary key, ticket uuid unique default gen_random_uuid(), created_at timestamptz default now()
);
alter table nova_evidence_private.scout_dig_wakes enable row level security;
revoke all on nova_evidence_private.scout_dig_wakes from public,anon,authenticated;
create function nova_evidence_private.wake_scout_dig() returns trigger
language plpgsql security definer set search_path='' as $$
declare wake uuid;
begin
 if new.observed not between floor(extract(epoch from now()))-35 and floor(extract(epoch from now()))+1
 or not exists(select from nova_evidence_private.dig_subscriptions where wanted and not pending)
 or not exists(select from nova_evidence_private.dig_config where client_id='1581889073814044714')
 then return null; end if;
 insert into nova_evidence_private.scout_dig_wakes(ref) values(new.ref)
 on conflict do nothing returning ticket into wake;
 if wake is not null then
  perform net.http_post(url:='https://dycbjythqwumyzseskfh.supabase.co/functions/v1/sapphire-dig',
    body:=jsonb_build_object('wake',wake),timeout_milliseconds:=12000);
 end if;
 return null;
exception when others then
 -- An unavailable notification queue must not roll back Scout uploads.
 raise warning 'Scout dig wake unavailable';
 return null;
end $$;
revoke all on function nova_evidence_private.wake_scout_dig() from public,anon,authenticated;
create trigger scout_dig_ready after insert or update of snapshot on nova_scout_private.reward_lists
 for each row when(new.category='dig' and new.snapshot->>'label' in ('Regular dig','Drone dig')
 and new.snapshot?'digTraces' and coalesce(new.snapshot->'claims','[]')='[]'::jsonb)
 execute function nova_evidence_private.wake_scout_dig();
create function public.sapphire_scout_wake(op text,args jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 update nova_evidence_private.scout_dig_wakes set ticket=null
 where op='wake' and ticket=(args->>'ticket')::uuid and created_at>now()-interval '35 seconds';
 return jsonb_build_object('ok',found);
end $$;
revoke all on function public.sapphire_scout_wake(text,jsonb) from public,anon,authenticated;
grant execute on function public.sapphire_scout_wake(text,jsonb) to service_role;
