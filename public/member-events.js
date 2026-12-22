import {eventLabels} from './member-events-copy.js';
import {eventArchive,eventSelection,filterEventRows,missingPlaces,myResult,ownAlliance,requestConfirmed,scoreValue} from './member-events-model.js';
import {el as node,button as actionButton,viewSwitch} from './member-ui.js';

function button(label,key,action,pressed) {
  const el = actionButton(label,() => action(key));
  el.dataset.eventKey = key;
  if (pressed != null) el.setAttribute('aria-pressed',String(pressed));
  return el;
}
function select(label,key,options,value,change) {
  const el = node('select');
  el.setAttribute('aria-label',label);
  el.dataset.eventKey = key;
  for (const [id,title] of options) el.add(new Option(title,id));
  el.value = value;
  el.onchange = () => change(el.value,key);
  return el;
}
function toggle(options,value,change) {
  const group = node('div','me-toggle');
  for (const [id,title] of options) group.append(button(title,id,change,value === id));
  return group;
}

function formatters(lang,c) {
  const full = new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'});
  const short = new Intl.DateTimeFormat(lang,{day:'numeric',month:'short',timeZone:'UTC'});
  const num = new Intl.NumberFormat(lang);
  const date = (r,compact=false) => (compact ? short : full).format(new Date(r.day+'T00:00Z')) + (r.time ? ' · '+r.time : '');
  const score = value => {
    if (value == null || value === '') return '—';
    if (typeof value === 'number') return num.format(value);
    if (/^\d+$/.test(value)) return BigInt(value).toLocaleString(lang);
    return value; // e.g. 3.10M from the original Meteorite board.
  };
  const rank = value => value > 0 ? '#'+num.format(value) : '—';
  const result = (row,scope) => {
    if (!row) return '—';
    const place = row.rank && rank(row.rank);
    const position = scope === 'listed' && place && c.inNvSP ? c.inNvSP.replace('{rank}',place) : place;
    return [position,score(row.score),row.mvp === true && 'MVP'].filter(Boolean).join(' · ');
  };
  return {date,score,rank,result,num};
}

function missingSeat(c,report) {
  return report.rows.every(row => row.mine === false) ? c.noSeat : c.seatUnknown;
}

function overview(ctx,choices,choose) {
  const {c,fmt,selected,meteor,today} = ctx;
  const cards = node('div','me-cards');
  let note;
  for (const [scope,report] of Object.entries(choices)) {
    if (meteor && !report) continue;
    const card = button(null,scope,() => choose(report,scope),selected === report && !!report);
    const label = node('span','me-label',c[scope]);
    const dated = report || (scope === 'lineup' ? choices.signup : scope === 'signup' ? choices.lineup : null);
    if (dated) label.append(node('time',null,fmt.date(dated,true)));
    card.append(label);
    if (!report) {
      card.disabled = true;
      const missing = scope === 'lineup' ? (dated?.day < today ? c.noLineup : c.pending)
        : scope === 'signup' ? c.requestUnknown : c.noPoints;
      card.append(node('strong',null,missing));
    } else {
      const mine = myResult(report.rows);
      let message;
      if (scope === 'lineup') message = mine ? c.confirmed : missingSeat(c,report);
      else if (scope === 'signup') message = mine ? c.requested : !choices.lineup && report.day >= today ? c.requestAction : c.noSignup;
      else if (mine) message = c.you+' · '+fmt.result(mine,scope);
      else if (meteor && c.missingResult) {
        message = c.unrecorded;
        note ??= node('p','me-notice',c.missingResult);
        note.id = 'me-missing-result';
        card.setAttribute('aria-describedby',note.id);
      } else message = c.noResult;
      card.append(node('strong',null,message));
      if (scope === 'lineup') card.append(node('small',null,mine
        ? c.team+' '+mine.team+' · '+c[mine.seat]+' · '+(mine.time || c.timePending)
        : c.players+' · '+fmt.num.format(report.rows.length)));
      const team = scope === 'listed' && report.total != null ? {rank:report.rank,score:report.total} : report.alliances?.find(ownAlliance);
      if (team) card.append(node('small',null,'NvSP · '+fmt.result(team)));
    }
    cards.append(card);
  }
  if (!note) return cards;
  const group = document.createDocumentFragment();
  group.append(cards,note);
  return group;
}

function progress(ctx,series,choose) {
  const {c,fmt,selected,alliance} = ctx;
  const history = series.map(report => {
    const row = alliance ? report.alliances?.find(ownAlliance) : myResult(report.rows);
    return {report,row,value:scoreValue(row?.score)};
  }).filter(entry => entry.value != null);
  if (history.length < 2) return;
  const best = history.reduce((a,b) => a.value >= b.value ? a : b);
  const pane = node('section','me-progress'),head = node('div','me-label');
  const title = alliance ? 'NvSP · '+c.points : c.progress;
  head.append(node('strong',null,title));
  if (!alliance) head.append(node('span',null,c.best+' · '+fmt.score(best.row.score)));
  const track = node('div','me-history');
  const max = best.value || 1;
  history.forEach(({report,row,value},i) => {
    const b = button(null,'history'+i,key => choose(report,key),selected === report);
    b.title = fmt.date(report)+' · '+fmt.result(row,report.scope);
    b.setAttribute('aria-label',b.title);
    const fill = node('i');
    fill.style.setProperty('--me-pct',100*value/max+'%');
    b.append(node('bdi',null,fmt.score(row.score)),fill,node('time',null,fmt.date(report,true)));
    track.append(b);
  });
  pane.append(head,track);
  return pane;
}

function matchResult({selected,c,fmt}) {
  const {home,away,won} = selected;
  if (selected.scope === 'listed' && selected.total != null) return 'NvSP · '+fmt.result({rank:selected.rank,score:selected.total});
  if (home == null && away == null) return '';
  return [typeof won === 'boolean' && (won ? c.win : c.loss),'NvSP '+fmt.score(home),c.opponent+' '+fmt.score(away)].filter(Boolean).join(' · ');
}

function dataColumns({c,signup,lineup,alliance,round,selected,personalStatus,rankLabel}) {
  const player = ['name',alliance ? c.club : c.player,r => r.name];
  if (signup) return [player,['status',c.status,row => row.mine === true ? personalStatus : c.requested]];
  if (lineup) return [player,['team',c.team,r => r.team],['time',c.serverTime,r => r.time || '—'],['seat',c.role,r => c[r.seat]]];
  const cols = [['rank',rankLabel,r => r.rank],player];
  if (round) {
    if (!alliance) cols.push(['tag',c.club,teamName]);
    cols.push(['server',c.server,r => r.server]);
  }
  for (const field of ['battle','tactics','cooperation']) {
    if (selected.rows.some(r => r[field] != null)) cols.push([field,c[field],r => r[field]]);
  }
  if (selected.rows.some(r => r.mvp === true)) cols.push(['mvp','MVP',r => r.mvp === true ? 'MVP' : '']);
  cols.push(['score',c.points,r => r.score]);
  return cols;
}
const teamName = row => [row.tag && '['+row.tag+']',row.alliance].filter(Boolean).join(' ');

function standings(ctx,visible,columns,peak) {
  const {c,fmt,visual,alliance,lineup,title} = ctx;
  const table = node('table','me-board');
  table.setAttribute('aria-label',title);
  table.dataset.view = visual ? 'visual' : 'table';
  table.dataset.scope = ctx.selected.scope;
  const head = table.createTHead().insertRow(),body = table.createTBody();
  // In the chart view, combine identity and score details so each bar has
  // room on a phone. The table exposes each field as its own column.
  const shown = visual ? columns.filter(([id]) => ['rank','name','score','seat','status'].includes(id)) : columns;
  for (const [id,label] of shown) {
    const th = node('th','me-'+id,label);
    th.scope = 'col';
    head.append(th);
  }
  for (const row of visible) {
    const tr = body.insertRow();
    const mine = row.mine === true && !alliance;
    if (mine || (alliance && ownAlliance(row))) tr.className = 'me-highlight';
    if (mine) { tr.dataset.me = ''; tr.tabIndex = -1; }
    for (const [id,,get] of shown) {
      const cell = tr.insertCell(),value = get(row);
      cell.className = 'me-'+id;
      if (id === 'name') {
        const name = node('bdi',null,alliance && row.tag ? '['+row.tag+'] '+value : value);
        name.translate = false;
        cell.append(name);
        if (mine) cell.append(node('span','me-you',c.you));
        if (visual) {
          if (row.mvp === true) cell.append(node('span','me-you','MVP'));
          const details = lineup ? [c.team+' '+row.team,row.time || c.timePending]
            : [!alliance && teamName(row),row.server && '#'+row.server];
          const caption = details.filter(Boolean).join(' · ');
          if (caption) cell.append(node('small',null,caption));
          const breakdown = ['battle','tactics','cooperation'].filter(key => row[key] != null);
          if (breakdown.length) cell.append(node('small',null,breakdown.map(key => c[key]+' '+fmt.score(row[key])).join(' · ')));
        }
      } else if (id === 'rank') {
        const badge = node('bdi',null,fmt.rank(value));
        if (value >= 1 && value <= 3) badge.dataset.medal = value;
        cell.append(badge);
      } else if (id === 'score') {
        const box = node('div','me-points'),scaled = scoreValue(value);
        if (visual && scaled != null) {
          const bar = node('i');
          bar.style.setProperty('--me-pct',100*scaled/peak+'%');
          box.append(bar);
        }
        box.append(node('bdi',null,fmt.score(value)));
        cell.append(box);
      } else if (id === 'seat' || id === 'status') {
        cell.append(node('span','me-chip '+(row.seat || ''),value));
      } else cell.append(node('bdi',null,typeof value === 'number' ? fmt.score(value) : value ?? '—'));
    }
  }
  return table;
}

function drawBoard(ctx) {
  const {c,fmt,alliance,round,lineup,signup,selected,title,lang,visual} = ctx;
  const rows = alliance ? selected.alliances : selected.rows;
  const columns = dataColumns(ctx);
  const area = node('div','me-results'),controls = node('div','me-tools');
  const saved = rows.length > 1 ? ctx.filters : {};
  const result = node('div','me-scroll'),status = node('div','me-count');
  status.setAttribute('role','status');
  result.setAttribute('role','region');
  result.setAttribute('aria-label',title);
  result.tabIndex = 0;
  const search = node('input');
  search.type = 'search';
  search.value = saved.query || '';
  search.placeholder = round ? c.searchAll : c.search;
  search.setAttribute('aria-label',search.placeholder);
  controls.append(search);
  const inputs = {},teams = node('div','me-teams');
  function filter(key,label,options) {
    const value = options.some(([id]) => id === saved[key]) ? saved[key] : options[0][0];
    const field = select(label,key,options,value,paint);
    inputs[key] = field;
    controls.append(field);
  }
  if (lineup) {
    const options = [...new Set(rows.map(r => r.team))].sort();
    if (options.length > 1) {
      filter('team',c.team,[['',c.teams],...options.map(t => [t,c.team+' '+t])]);
      if (visual) {
        inputs.team.hidden = true;
        for (const team of options) {
          const roster = rows.filter(r => r.team === team);
          const starters = roster.filter(r => r.seat === 'starter').length;
          const chart = button(null,'team'+team,() => {
            inputs.team.value = inputs.team.value === team ? '' : team;
            paint();
          });
          chart.dataset.team = team;
          const name = node('span','me-label');
          name.append(node('strong',null,c.team+' '+team),node('bdi',null,roster[0].time || c.timePending));
          const bar = node('span','md-track'),fill = node('span');
          fill.style.width = 100*starters/roster.length+'%';
          bar.append(fill);
          chart.append(name,bar,node('small',null,c.starter+' '+fmt.num.format(starters)+' · '+c.sub+' '+fmt.num.format(roster.length-starters)));
          teams.append(chart);
        }
        area.append(teams);
      }
    }
    filter('seat',c.role,[['',c.roles],['starter',c.starter],['sub',c.sub]]);
  } else if (round && rows.some(ownAlliance)) {
    const home = button('NvSP','home',() => {
      home.setAttribute('aria-pressed',String(home.getAttribute('aria-pressed') !== 'true'));
      paint();
    },!!saved.home);
    inputs.home = home;
    controls.append(home);
  }
  const sorts = lineup ? [['published',c.published],['name',c.name]] :
    [['rank',ctx.rankLabel],['score',c.points],['name',c.name],...columns.filter(([id]) => ['battle','tactics','cooperation'].includes(id))];
  if (!signup && rows.length > 1) filter('sort',c.sort,sorts);
  const reset = () => {
    search.value = '';
    for (const [key,el] of Object.entries(inputs)) {
      if (key === 'home') el.setAttribute('aria-pressed','false');
      else if (key !== 'sort') el.selectedIndex = 0;
    }
    paint();
  };
  if (!alliance && myResult(rows)) controls.append(button(c.jump,'jump',() => {
    reset();
    const row = result.querySelector('[data-me]');
    row.focus({preventScroll:true});
    row.scrollIntoView({block:'center',inline:'nearest'});
  }));
  const clear = button(c.clear,'clear',() => {reset();search.focus();});
  const line = node('div','me-label');
  line.append(status,clear);
  if (rows.length > 1) area.append(controls,line);
  if (round) {
    const gaps = missingPlaces(rows);
    if (gaps.length) {
      const note = node('p','me-notice',c.gaps+' · '+gaps.map(([a,b]) => a === b ? fmt.rank(a) : fmt.rank(a)+'–'+fmt.rank(b)).join(', '));
      area.append(note);
    }
  }
  const peak = rows.reduce((n,r) => Math.max(n,scoreValue(r.score) || 0),1);
  function paint() {
    const filters = {query:search.value,team:inputs.team?.value,seat:inputs.seat?.value,
      home:inputs.home?.getAttribute('aria-pressed') === 'true',sort:inputs.sort?.value};
    Object.assign(saved,filters);
    for (const team of teams.children) team.setAttribute('aria-pressed',String(team.dataset.team === filters.team));
    const visible = filterEventRows(rows,filters,lang);
    clear.hidden = !filters.home && !filters.query && !filters.seat && !filters.team;
    status.textContent = c.shown+' · '+fmt.num.format(visible.length)+' / '+fmt.num.format(rows.length);
    const empty = rows.length ? c.noMatches : signup ? c.noSignup : c.empty;
    result.replaceChildren(visible.length ? standings(ctx,visible,columns,peak) : node('p','me-notice',empty));
    result.scrollTop = 0;
  }
  search.oninput = paint;
  area.append(result);
  paint();
  return area;
}

export function drawMemberEvents(host,data,lang,state={}) {
  const kind = state.kind || 'meteorite',meteor = kind === 'meteorite';
  const sections = eventArchive(data,kind);
  const c = eventLabels(lang),fmt = formatters(lang,c);
  function render(focus) {
    const {choices,selected,alternate} = eventSelection(sections,state,data.today);
    const root = node('section','me');
    const head = node('div','me-head'),heading = node('h3',null,c[kind]);
    const icon = node('img');
    icon.src = './assets/frontier/events/'+(meteor ? 'meteorite' : kind+'-storm')+'-small.webp';
    icon.alt = '';
    heading.prepend(icon);
    head.append(heading);
    root.append(head);
    const guide = node('a','me-guide',c.guide);
    guide.href = '#rules-pvp';
    if (!selected) {
      if (meteor) root.append(node('p','me-notice',c.empty));
      else root.append(overview({c,fmt,meteor},choices),guide);
      host.replaceChildren(root);
      return;
    }
    const {scope,day,time} = selected;
    Object.assign(state,{scope,day,time,view:state.view === 'table' ? 'table' : 'visual'});
    const series = sections[scope],round = !!selected.alliances;
    const alliance = round && selected.alliances.length > 0 && (state.board === 'alliance' || !selected.rows.length);
    const visual = state.view === 'visual',lineup = scope === 'lineup',signup = scope === 'signup';
    const title = [c[kind],c[scope],round && (alliance ? c.alliances : c.players)].filter(Boolean).join(' · ');
    const filterKey = kind + scope + alliance;
    if (state.eventFilters?.key !== filterKey) state.eventFilters = {key:filterKey};
    const roster = signup && sections.lineup.find(r => r.day === day);
    const personalStatus = !roster ? c.requested : requestConfirmed(sections,selected)
      ? c.confirmed : myResult(roster.rows) ? c.seatUnknown : missingSeat(c,roster);
    const ctx = {lang,c,fmt,meteor,selected,round,alliance,visual,lineup,signup,title,filters:state.eventFilters,
      rankLabel:scope === 'listed' && c.nvspRank ? c.nvspRank : c.rank,
      today:data.today,personalStatus};
    function choose(r,key) {
      Object.assign(state,{scope:r.scope,day:r.day,time:r.time,eventIndex:sections[r.scope].indexOf(r)});
      render(key);
    }
    const dates = series.map((r,i) => {
      const sameMinute = other => other?.day === r.day && other.time === r.time;
      const number = sameMinute(series[i-1]) || sameMinute(series[i+1]) ? ' · '+fmt.rank(i+1) : '';
      return [i,fmt.date(r)+(r.time ? ' · UTC−2' : '')+number];
    });
    head.append(select(c.date,'date',dates,series.indexOf(selected),(n,key) => choose(series[n],key)));
    const views = viewSwitch(lang,state,() => render(state.view));
    views.children[0].dataset.eventKey = 'visual';
    views.children[1].dataset.eventKey = 'table';
    head.append(views);
    root.append(overview(ctx,choices,choose));
    if (!meteor) {
      const info = node('div','me-info');
      if (signup) info.append(node('span',null,c.visibility));
      else if (lineup) info.append(node('span',null,c.serverTime+' · UTC−2'));
      else info.append(node('strong',null,matchResult(ctx)));
      info.append(guide);
      if (alternate) info.append(button(c[alternate.scope]+' · '+fmt.date(alternate),'otherDate',
        () => choose(alternate,alternate.scope)));
      root.append(info);
    }
    if (round && selected.alliances.length && selected.rows.length) {
      root.append(toggle([['player',c.players],['alliance',c.alliances]],alliance ? 'alliance' : 'player',
        key => {state.board=key;render(key);}));
    }
    if (visual && !lineup && !signup) {
      const graph = progress(ctx,series,choose);
      if (graph) root.append(graph);
    }
    root.append(drawBoard(ctx));
    host.replaceChildren(root);
    if (focus) {
      const active = [...root.querySelectorAll('[data-event-key]')].find(el => el.dataset.eventKey === focus);
      active?.focus({preventScroll:true});
      if (focus.startsWith('history')) active?.scrollIntoView({block:'nearest',inline:'nearest'});
    }
  }
  render();
}
