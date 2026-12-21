-- The authenticated member handoff forwards the leader's verified email in
-- place of the account ID. Resolve only that principal's own Passport.
begin;
set local lock_timeout='2s';
set local statement_timeout='12s';

create or replace function nova_evidence_private.passport_verified_leader(actor text,player text)
returns boolean language sql stable strict security invoker set search_path='' as $$
 with mappings as materialized (
  -- A direct leadership login and a generated roster login are separate
  -- credentials. Never substitute a different account for a stale mapping.
  select account_id,player_key,false as roster,true as eligible
  from nova_evidence_private.manual_accounts where lower(leader_email)=lower(actor)
  union all
  select account_id,player_key,true,eligible
  from nova_evidence_private.roster_leadership_access where lower(email)=lower(actor)
 )
 select btrim(actor)<>'' and btrim(player)<>''
  and (select count(*)=1 and bool_and((status='active' and (role='master' or alliances ? 'NvSP')) is true)
   from nova_evidence_private.hub_staff where lower(email)=lower(actor))
  and (select count(*)=1 and bool_and(player_key is not distinct from player)
   from nova_evidence_private.admin_identities where lower(email)=lower(actor))
  and case
   -- A personal SSO identity need not have a manual login. Generated roster
   -- principals always require their own current roster mapping.
   when not exists(select from mappings) then lower(actor) not like '%@members.join1616.invalid'
   else (select count(*)=1 and bool_and((
    m.eligible and m.player_key=player and a.player_key=player and a.account_type='standard' and a.active
    and case when m.roster then a.leader_email is null and nova_evidence_private.roster_leader_eligible(m.account_id)
     else lower(actor) not like '%@members.join1616.invalid' end
    and (select count(*)=1 and bool_and(l.player_key is not distinct from player)
     from nova_evidence_private.member_links l where l.account_id=m.account_id and l.active)
   ) is true) from mappings m left join nova_evidence_private.manual_accounts a using(account_id))
  end
$$;
revoke all on function nova_evidence_private.passport_verified_leader(text,text)
 from public,anon,authenticated,service_role;

-- Preserve account-only behaviour and the existing current-player and unique
-- UID checks. Never accept a mixed account/staff identity or a client target.
-- No changes to shared reports, the session dispatcher, or the public API.
do $patch$
declare
 fn regprocedure:='nova_evidence_private.passport_performance(uuid,text,boolean)'::regprocedure;
 src text:=pg_get_functiondef(fn);
 anchor text:=$old$  -- passport-private-progress-v1
  if account is not null and staff is null and uid is not null then$old$;
begin
 if strpos(src,'-- passport-verified-self-v1')>0 then return;end if;
 if (select md5(prosrc) from pg_proc where oid=fn) is distinct from '109a0b31a9700bf78ea6fcea7c33850e'
  or cardinality(string_to_array(src,anchor))<>2 then
  raise exception 'Review Passport self access before enabling the authenticated handoff';
 end if;
 execute replace(src,anchor,$new$  -- passport-private-progress-v1
  -- passport-verified-self-v1
  if uid is not null and (
   (account is not null and staff is null) or
   (account is null and staff is not null and btrim(uid)<>'' and nova_evidence_private.passport_verified_leader(staff,k))
  ) then$new$);
end $patch$;
commit;
