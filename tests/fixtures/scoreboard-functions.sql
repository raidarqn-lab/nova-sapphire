-- Synthetic test dependencies from the Hub train rotation and membership migrations.
create or replace function nova_evidence_private.train_previous_scores(w date)
returns table(player_key text,vs numeric,donations numeric,vs_days jsonb)
language sql stable set search_path='' as $$
 with readings as (
  select distinct on(s.player_key,s.metric,s.period_type,s.period_start) s.player_key,s.metric,s.period_type,s.period_start,s.score
  from nova_evidence_private.published_scores s join nova_evidence_private.batches b on b.id=s.batch_id
  where s.metric in ('vs','donations') and s.alliance='NvSP' and s.server='1616'
   and s.period_start between w-7 and w-1
   and (b.state='approved' or (b.state='pending_review' and b.notes->>'autoScoreSync'='1'))
  order by s.player_key,s.metric,s.period_type,s.period_start,s.published_at desc,s.id desc
 ) select r.player_key,
 coalesce(max(score) filter(where metric='vs' and period_type='week' and period_start=w-7),case when count(*) filter(where metric='vs' and period_type='day' and period_start<=w-2)=6 then sum(score) filter(where metric='vs' and period_type='day' and period_start<=w-2) end),
 coalesce(max(score) filter(where metric='donations' and period_type='week' and period_start=w-7),case when count(*) filter(where metric='donations' and period_type='day')=7 then sum(score) filter(where metric='donations' and period_type='day') end),
 coalesce(jsonb_object_agg(period_start::text,score) filter(where metric='vs' and period_type='day' and period_start<=w-2),'{}'::jsonb)
 from readings r group by r.player_key
$$;
create or replace function nova_evidence_private.score_in_service(k text,d date,metric text,points numeric)
returns boolean language sql stable set search_path='' as $$
 select not exists(select from nova_evidence_private.avr_service where player_key=k)
 or exists(
  select from nova_evidence_private.avr_service s where s.player_key=k
   and (s.started=date '2026-12-12' or s.started<=d)
   and (s.ended is null or s.ended>d+case when metric='donations' then 6 else 0 end)
   and not (metric='vs' and points=0 and s.started=d and d>date '2026-12-12' and extract(isodow from d)>1)
 )
$$;
