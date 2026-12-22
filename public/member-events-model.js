// Build a read-only archive from the Passport projections. Keep the listed mail
// results separate from the two screenshot rounds. Their ranks have different scopes.
const byDate = (a,b) => (b.day + (b.time || '')).localeCompare(a.day + (a.time || ''));
const roundScopes = ['round1','round2'];
const matchKey = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[\s#\[\]]/gu,'');
export const ownAlliance = row => row.tag === 'NvSP' && String(row.server) === '1616';
export const myResult = rows => rows.find(row => row.mine === true);

export function scoreValue(value) {
  // Only for comparisons and bar lengths. Keep the source precision on screen.
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const parts = /^(\d+(?:\.\d+)?)([KMB])?$/i.exec(String(value ?? '').trim());
  if (!parts) return null;
  const result = Number(parts[1]) * ({K:1e3,M:1e6,B:1e9}[parts[2]?.toUpperCase()] ?? 1);
  return Number.isFinite(result) ? result : null;
}

function meteorReports(data, reports) {
  const archive = new Map();
  const record = (day, scope) => {
    const key = day + scope;
    if (!archive.has(key)) archive.set(key,{day,scope,rows:[],alliances:[]});
    return archive.get(key);
  };
  for (const row of data.meteoriteStandings || []) {
    if (![1,2].includes(row.round) || !row.date || !['alliance','player'].includes(row.board)) continue;
    const report = record(row.date,'round' + row.round);
    if (row.board === 'alliance') report.alliances.push(row);
    else report.rows.push(row);
  }
  // Older deployments only return full standings for one date, plus player
  // boards in reports. Never merge duplicate uploads or match rows by name.
  for (const board of reports) {
    if (!roundScopes.includes(board.scope)) continue;
    const report = record(board.day,board.scope);
    if (!report.rows.length) report.rows = board.rows;
  }
  return [...archive.values(),...reports.filter(r => r.scope === 'listed')];
}

function stormReports(data,kind,reports) {
  const lineups = new Map();
  for (const slot of data.storms || []) {
    if (slot?.mode !== kind || slot.published !== true || slot.provisional || !slot.date ||
        !['A','B'].includes(slot.team) || !Array.isArray(slot.signups)) continue;
    const rows = slot.signups.filter(p => ['starter','sub'].includes(p?.seat))
      .map(p => ({name:p.name,mine:typeof p.mine === "boolean" ? p.mine : null,seat:p.seat,team:slot.team,time:slot.time}));
    if (!rows.length) continue;
    if (!lineups.has(slot.date)) lineups.set(slot.date,{day:slot.date,scope:'lineup',rows:[]});
    lineups.get(slot.date).rows.push(...rows);
  }
  // As on the Daily brief, conflicting personal matches cannot confirm a place.
  for (const {rows} of lineups.values()) {
    if (rows.filter(row => row.mine).length > 1) {
      for (const row of rows) row.mine = null;
    }
  }
  // Older payloads may include roster details. A request carries no seat or score.
  const requests = reports.filter(r => r.scope === 'signup').map(({day,scope,kind,rows}) => ({
    day,scope,kind,rows:rows.filter(r => r?.name && (r.mine === true || day <= data.today))
      .map(r => ({name:r.name,mine:r.mine === true}))
  }));
  return [...lineups.values(),...requests,...reports.filter(r => r.scope === 'alliance')];
}

export function eventArchive(data,kind) {
  const reports = (data.reports || []).filter(r => r.kind === kind && r.day && Array.isArray(r.rows));
  const meteor = kind === 'meteorite';
  const boards = meteor ? meteorReports(data,reports) : stormReports(data,kind,reports);
  const scopes = meteor ? [...roundScopes,'listed'] : ['signup','lineup','alliance'];
  const sections = Object.fromEntries(scopes.map(scope => [scope,[]]));
  for (const report of boards.sort(byDate)) sections[report.scope].push(report);
  return sections;
}

// A request and its lineup share an event date. Scores can arrive separately.
export function eventSelection(sections,{scope,day,time,eventIndex},today) {
  const choices = {};
  const meteor = !!sections.round1;
  for (const [key,series] of Object.entries(sections)) {
    // Mail time has minute precision. More than one report can share a minute.
    const exact = r => r?.day === day && (r?.time || '') === (time || '');
    const current = (key === scope && exact(series[eventIndex]) && series[eventIndex])
      || series.find(exact) || series.find(r => r.day === day);
    const upcoming = ['lineup','signup'].includes(key) && series.findLast(r => r.day >= today);
    choices[key] = current || upcoming || series[0];
  }
  let selected = choices[scope];
  if (!meteor && day && ['signup','lineup'].includes(scope) && selected?.day !== day) {
    // A withdrawn lineup can leave the request in place, and vice versa.
    const sameDay = [choices.signup,choices.lineup].find(r => r?.day === day);
    if (sameDay) selected = sameDay;
  }
  if (!selected && meteor) {
    const rounds = roundScopes.map(key => choices[key]).filter(Boolean).sort(byDate);
    const date = rounds[0]?.day;
    selected = rounds.find(r => r.day === date && myResult(r.rows)) || rounds[0] || choices.listed;
  } else if (!selected && !meteor) {
    selected = [choices.lineup,choices.signup].find(r => r && r.day >= today)
      || [choices.alliance,choices.lineup,choices.signup].filter(Boolean).sort(byDate)[0];
  }
  const {signup,lineup} = choices;
  if (signup && lineup && signup.day !== lineup.day) {
    // Keep the selected date's matching pair. Give an unmatched archive its own link.
    const anchor = lineup.day === selected.day ? lineup : signup;
    const other = anchor === lineup ? signup : lineup;
    choices[other.scope] = sections[other.scope].find(r => r.day === anchor.day);
    if (!choices[other.scope]) return {selected,choices,alternate:other};
  }
  return {selected,choices};
}

export function requestConfirmed(sections,request) {
  // A date alone can't identify which of several request reports was accepted.
  const day = request.day;
  if (sections.signup.filter(r => r.day === day).length !== 1 ||
      request.rows.filter(row => row.mine === true).length !== 1) return false;
  const published = sections.lineup.find(r => r.day === day);
  return !!published && !!myResult(published.rows);
}

export function filterEventRows(rows,filters,lang) {
  const {query,team,seat,home,sort} = filters;
  const search = matchKey(query);
  const result = rows.filter(row => (!team || row.team === team) && (!seat || row.seat === seat)
    && (!home || ownAlliance(row)) && (!search || [row.name,row.tag,row.alliance,row.server]
      .some(v => matchKey(v).includes(search))));
  if (!sort || sort === 'published') return result;
  const names = new Intl.Collator(lang,{numeric:true,sensitivity:'base'});
  if (sort === 'name') return result.sort((a,b) => names.compare(a.name,b.name));
  const value = row => sort === 'rank' ? row.rank : scoreValue(row[sort]);
  const order = sort === 'rank' ? 1 : -1;
  return result.sort((a,b) => {
    const left = value(a), right = value(b);
    if (left == null) return right == null ? 0 : 1;
    return right == null ? -1 : order * (left - right);
  });
}

// Identify missing ranges on the whole board. Avoid an array proportional to
// the last rank, which can be very high when only part of the list was imported.
export function missingPlaces(rows) {
  const ranks = [...new Set(rows.map(r => r.rank).filter(n => Number.isInteger(n) && n > 0))].sort((a,b) => a-b);
  const gaps = [];
  let next = 1;
  for (const n of ranks) {
    if (next < n) gaps.push([next,n-1]);
    next = n + 1;
  }
  return gaps;
}
