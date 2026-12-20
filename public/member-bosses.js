import {el,button,viewSwitch,dataTable,format} from './member-ui.js';
import {bossLabels} from './member-bosses-copy.js';
import {bossSeries,selectBoss,bossHistory,personalBests} from './member-bosses-model.js';

export {bossLabels};

function select(label,options,current,change) {
  const field = el('select');
  field.setAttribute('aria-label',label);
  for (const [id,text] of options) field.add(new Option(text,id));
  field.value = current;
  field.onchange = () => change(field.value);
  return field;
}

function summary({c,fmt,rank,date},latest,best) {
  const wrap = el('div','mb-stats');
  for (const [name,row] of [[c.latest,latest],[c.best,best]]) {
    const card = el('div','mb-stat'),head = el('div','mb-label');
    const placement = el('bdi','mb-rank',rank(row));
    placement.title = c.rank+' · '+rank(row);
    head.append(el('span',null,name+' · '+c.damage),placement);
    card.append(head,el('bdi','mb-amount',fmt(row.score)),el('time',null,date(row.day)+' · '+(row.time || '—')));
    wrap.append(card);
  }
  return wrap;
}

function chart({c,fmt,rank,date},rows,best) {
  const list = el('ol','mb-chart');
  list.tabIndex = 0;
  list.setAttribute('aria-label',c.history);
  for (const item of rows) {
    const row = el('li');
    const stamp = el('span','mb-stamp');
    stamp.append(el('time',null,date(item.day)),el('small',null,[item.time,item.source && c[item.source]].filter(Boolean).join(' · ')));
    const track = el('span','md-track'),fill = el('span');
    fill.style.width = (best.score > 0 ? 100*item.score/best.score : 0)+'%';
    track.append(fill);
    const value = el('bdi','mb-score',fmt(item.score));
    if (item === best) {
      row.className = 'mb-best';
      value.prepend(el('small',null,c.best));
    }
    const placement = el('bdi','mb-rank',rank(item));
    placement.title = c.rank+' · '+rank(item);
    row.append(placement,stamp,track,value);
    list.append(row);
  }
  return list;
}

export function drawMemberBosses(host,data,lang,state={}) {
  const kind = state.kind === 'rampage' ? 'rampage' : 'boss',rampage = kind === 'rampage';
  const c = bossLabels(lang),fmt = value => format(value,lang);
  const df = new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'});
  const date = day => df.format(new Date(day+'T00:00Z'));
  const rank = row => row.rank ? '#'+fmt(row.rank) : '—';
  const ctx = {c,fmt,rank,date};
  const groups = bossSeries(data.reports,kind);
  const name = group => group.key === 'event' ? c.event : (rampage ? c.target+' #' : c.boss+' ')+group.label;
  const selected = selectBoss(groups,state.bossKey || state.scope);
  const root = el('section','mb'),title = el('h3'),art = el('img');
  art.alt = '';
  art.src = './assets/frontier/events/'+(rampage ? 'rampage.svg' : 'code-boss-small.webp');
  title.append(art,c[kind]);
  const head = el('div','mb-head'),content = el('div','mb-history');
  head.append(title);
  root.append(head);
  function switchSeries(group) {
    state.bossKey = group.key;
    state.bossDate = state.bossQuery = '';
    drawMemberBosses(host,data,lang,state);
    host.querySelector('.mb-series [aria-pressed=true],.mb-head select')?.focus({preventScroll:true});
  }
  if (groups.length > 4) {
    const choices = groups.map((g,i) => [i,name(g)]);
    head.append(select(c.target,choices,groups.indexOf(selected),i => switchSeries(groups[i])));
  } else if (groups.length) {
    const series = el('div','mb-series');
    for (const group of groups) {
      const choose = button(name(group),() => switchSeries(group));
      choose.disabled = !group.rows.length;
      choose.setAttribute('aria-pressed',String(group === selected));
      series.append(choose);
    }
    root.append(series);
  }
  if (!selected) {
    root.append(el('p','md-muted',c.empty));
    host.replaceChildren(root);
    return;
  }
  state.bossKey = selected.key;
  const available = [...new Set(selected.rows.map(r => r.day))];
  if (!available.includes(state.bossDate)) state.bossDate = '';
  const toolbar = el('div','mb-tools'),search = el('input');
  search.type = 'search';
  search.placeholder = c.query;
  search.setAttribute('aria-label',c.query);
  search.value = state.bossQuery || '';
  search.oninput = () => {state.bossQuery=search.value;draw();};
  const calendar = select(c.date,[['',c.all],...available.map(day => [day,date(day)])],state.bossDate,
    day => {state.bossDate=day;draw();});
  const order = select(c.sort,['newest','oldest','score','rank'].map(id => [id,id === 'score' ? c.damage : c[id]]),
    state.bossOrder || 'newest',id => {state.bossOrder=id;draw();});
  toolbar.append(search,calendar,order);
  const controls = el('div','mb-label'),count = el('span');
  count.setAttribute('role','status');
  const clear = button(c.clear,() => {
    calendar.value = state.bossDate = search.value = state.bossQuery = '';
    draw();
    search.focus();
  });
  controls.append(count,clear);
  const {latest,best} = personalBests(selected.rows);
  head.append(viewSwitch(lang,state,draw));
  root.append(summary(ctx,latest,best),toolbar,controls,content,el('p','md-muted',c.notice));
  host.replaceChildren(root);

  function draw() {
    const rows = bossHistory(selected.rows,{lang,order:order.value,date:calendar.value,query:search.value});
    count.textContent = c.history+' · '+fmt(rows.length)+' / '+fmt(selected.rows.length)+' · '+c.time+' UTC−2';
    clear.hidden = !calendar.value && !search.value;
    const source = selected.rows.some(r => r.source);
    const columns = [c.date,c.time,c.rank,c.damage,...(source ? [c.source] : [])];
    const line = r => [r.day,r.time || '—',r.rank,r.score,...(source ? [c[r.source] || '—'] : [])];
    const mine = rows.includes(best) ? [rows.indexOf(best)] : [];
    const subject = rampage ? c.rampage+' · '+name(selected) : name(selected);
    if (!rows.length) {
      content.replaceChildren(el('p','md-muted',c.noMatches));
    } else if (state.view === 'table') {
      const table = dataTable(columns,rows.map(r => [date(r.day),...line(r).slice(1)]),lang);
      table.querySelector('table').setAttribute('aria-label',subject);
      if (mine.length) table.querySelectorAll('tbody tr')[mine[0]].classList.add('mb-best');
      content.replaceChildren(table);
    } else content.replaceChildren(chart(ctx,rows,best));
  }
  draw();
}
