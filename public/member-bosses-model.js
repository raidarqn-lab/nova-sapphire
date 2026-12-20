// Use the member-specific report rows only. A missing entry is not damage of
// zero, and a personal report never establishes first place on its own.
export const codes = ['39','64','87'];
const recent = (a,b) => b.timestamp - a.timestamp;
const dateTime = r => Date.parse(r.day+'T'+(r.time || '00:00')+'-02:00');

export function bossSeries(reports,kind) {
  const groups = new Map();
  const rampage = kind === 'rampage';
  if (!rampage) {
    for (const code of codes) groups.set(code,{key:code,label:code,rows:[]});
  }
  for (const r of reports || []) {
    if (r.kind !== kind || !Array.isArray(r.rows)) continue;
    const mine = r.rows.filter(row => row.mine === true);
    if (mine.length !== 1 || !Number.isFinite(mine[0].score) || mine[0].score < 0) continue;
    const {score,rank} = mine[0];
    const key = rampage ? r.series : String(r.scope);
    if (!Number.isFinite(dateTime(r))) continue;
    if (rampage) {
      // The event board, explicit boss #0 and opaque per-boss series are
      // independent. Never identify a boss by the display suffix.
      if (!Number.isFinite(r.observed) || !key) continue;
      if (r.scope === 'event' && key !== 'event') continue;
      if (r.scope === 'boss' && (key === 'event' || !/^\d{1,6}$/.test(r.bossLabel))) continue;
      if (!['event','boss'].includes(r.scope)) continue;
      if (!groups.has(key)) groups.set(key,{key,label:r.scope === 'event' ? '' : String(r.bossLabel),rows:[]});
    }
    const group = groups.get(key);
    if (!group) continue;
    const timestamp = rampage ? r.observed*1000 : dateTime(r);
    group.rows.push({
      day:r.day,time:r.time,timestamp,score,rank:Number.isInteger(rank) && rank > 0 ? rank : null,
      source:!rampage && ['mail','tool'].includes(r.source) ? r.source : null
    });
  }
  const list = [...groups.values()];
  for (const group of list) group.rows.sort(recent);
  if (rampage) {
    // Give identical suffixes distinct short labels without exporting internal
    // IDs. Their order is stable when a newer snapshot changes the timestamps.
    list.sort((a,b) => a.label.localeCompare(b.label) || a.key.localeCompare(b.key));
    const counts = new Map();
    for (const item of list) counts.set(item.label,(counts.get(item.label) || 0)+1);
    const seen = new Map();
    for (const item of list) {
      if (counts.get(item.label) > 1) {
        const index = (seen.get(item.label) || 0)+1;
        seen.set(item.label,index);
        item.label += ' ('+index+')';
      }
    }
  }
  return list;
}

export function selectBoss(groups,preferred) {
  const available = groups.filter(g => g.rows.length);
  return available.find(g => g.key === preferred) || available.find(g => g.key === 'event')
    || available.sort((a,b) => recent(a.rows[0],b.rows[0]))[0];
}

export function bossHistory(rows,{order='newest',query='',date='',lang='en'}={}) {
  const normalize = text => text.normalize('NFKC').toLocaleLowerCase(lang);
  const match = normalize(query.trim());
  const calendar = new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'});
  const visible = rows.filter(r => (!date || r.day === date) && (!match ||
    normalize([r.day,calendar.format(new Date(r.day+'T00:00Z')),r.time,r.rank && '#'+r.rank,
      r.score,r.score.toLocaleString(lang)].join(' ')).includes(match)));
  return visible.sort((a,b) => {
    if (order === 'rank') return (a.rank ?? Infinity) - (b.rank ?? Infinity) || recent(a,b);
    if (order === 'score') return b.score - a.score || recent(a,b);
    return order === 'oldest' ? -recent(a,b) : recent(a,b);
  });
}

export function personalBests(rows) {
  let latest, best;
  for (const row of rows) {
    if (!latest || row.timestamp > latest.timestamp) latest = row;
    if (!best || row.score > best.score || (row.score === best.score && row.timestamp > best.timestamp)) best = row;
  }
  return {latest,best};
}
