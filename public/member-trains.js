import {trainDataset, filterTrains, trainTable} from './member-trains-model.js';
import {trainLabels} from './member-trains-copy.js';
import {el as element, button, viewSwitch, dataTable} from './member-ui.js';

const pageSize = 12;
function select(label, options, current, change) {
  const input = element('select');
  input.setAttribute('aria-label', label);
  for (const [value, text] of options) input.add(new Option(text, value));
  input.value = current;
  input.onchange = () => change(input.value);
  return input;
}
function person(seat, labels) {
  const wrapper = element('span', 'mt-person');
  wrapper.append(element('bdi', '', seat?.name || (seat?.mine ? labels.you : '—')));
  if (seat?.mine && seat.name) wrapper.append(element('span', 'mt-you', labels.you));
  return wrapper;
}

function header(data, labels, openSchedule, showRole) {
  const {next, counts} = data;
  const top = element('div', 'mt-head'), ticket = element('div', 'mt-ticket');
  ticket.append(element('span', 'mt-kicker', labels.next));
  const title = next ? [labels.role[next.role], labels.type[next.trainType]].filter(Boolean).join(' · ') : labels.noNext;
  ticket.append(element('strong', '', title));
  if (next) {
    const time = element('span', '', labels.date(next.date) + ' · ');
    time.append(element('bdi', '', next.time), ' · ' + labels.serverTime);
    ticket.append(time);
  }
  const links = element('div', 'mt-links');
  if (openSchedule) links.append(button(labels.schedule, () => openSchedule()));
  const guide = element('a', '', labels.rules);
  guide.href = '#rules-train';
  links.append(guide);
  ticket.append(links);
  const history = element('div', 'mt-history');
  history.append(element('span', 'mt-kicker', labels.trips));
  const stats = element('div', 'mt-stats');
  for (const [role, value] of Object.entries(counts)) {
    const stat = button(null, () => showRole(role));
    const bar = element('span', 'mt-bar'), fill = element('span');
    fill.style.width = (100 * value / Math.max(data.mine.length, 1)) + '%';
    bar.append(fill);
    stat.append(element('span', '', labels.role[role]), element('strong', '', value.toLocaleString(labels.lang)), bar);
    stat.setAttribute('aria-label', [labels.scopes.mine, labels.role[role], value.toLocaleString(labels.lang)].join(' · '));
    stat.dataset.role = role;
    stats.append(stat);
  }
  history.append(stats);
  top.append(ticket, history);
  return top;
}

function visualRows(rows, scope, labels) {
  const upcoming = scope === 'rotations', own = scope === 'mine';
  const grid = element('ul', 'mt-cards');
  for (const row of rows) {
    const card = element('li', 'mt-card');
    if (row.mine && !own) card.classList.add('mt-mine');
    card.dataset.train = row.trainType || row.role;
    const time = element('div', 'mt-time');
    time.append(element('bdi', '', row.time), element('span', '', labels.date(row.date)));
    card.append(time);
    const info = element('div', 'mt-detail');
    if (upcoming) {
      if (row.trainType) info.append(element('span', 'mt-kicker', labels.type[row.trainType]));
      for (const key of ['conductor', 'vip']) {
        const line = element('div', 'mt-seat');
        line.append(element('span', '', labels.role[key]), person(row[key], labels));
        info.append(line);
      }
    } else {
      const count = row.passengerCount;
      info.append(element('span', 'mt-kicker', count == null ? labels.role[row.role] : labels.passengers));
      if (!own) info.append(count == null ? person(row, labels) : element('strong', '', count.toLocaleString(labels.lang)));
      if (row.trainType) info.append(element('span', '', labels.type[row.trainType]));
      if (row.carriage) info.append(element('strong', '', labels.carriage + ' ' + row.carriage.toLocaleString(labels.lang)));
    }
    card.append(info);
    grid.append(card);
  }
  return grid;
}

function tableRows(rows, scope, labels) {
  const report = trainTable(rows, scope, labels);
  // On a phone, combine the server time with the date and the train type
  // with the role so both assigned people stay visible without scrolling.
  const compact = text => element('bdi', 'mt-compact', text);
  const values = rows.map((row, i) => {
    const cells = report.rows[i].slice();
    cells[0] = element('span', '', labels.date(row.date));
    cells[0].append(compact(row.time));
    cells[1] = element('bdi', '', row.time);
    if (scope === 'rotations') {
      if (row.trainType) cells[0].append(compact(labels.type[row.trainType]));
      cells[3] = person(row.conductor, labels);
      cells[4] = person(row.vip, labels);
    } else {
      cells[2] = element('span', '', cells[2]);
      if (row.trainType) cells[2].append(compact(labels.type[row.trainType]));
      if (scope === 'alliance') {
        cells[3] = person(row, labels);
        if (row.passengerCount != null) {
          cells[3].classList.add('mt-total');
          cells[3].append(compact(row.passengerCount.toLocaleString(labels.lang)));
        }
      }
    }
    return cells;
  });
  const scroll = dataTable(report.columns, values, labels.lang);
  scroll.dataset.timetable = scope;
  scroll.setAttribute('role', 'region');
  scroll.setAttribute('aria-label', report.title);
  scroll.querySelector('table').setAttribute('aria-label', report.title);
  const headers = scroll.querySelectorAll('th');
  headers[0].append(compact('UTC−2'));
  if (scope === 'alliance') headers[3].append(compact(labels.passengers));
  for (const [i, line] of scroll.querySelectorAll('tbody tr').entries()) {
    if (rows[i].mine && scope !== 'mine') line.classList.add('mt-mine');
  }
  return scroll;
}

export function drawMemberTrains(host, data, lang, shared = {}, {openSchedule} = {}) {
  const state = shared.trains ??= {};
  const labels = trainLabels(lang), dataset = trainDataset(data);
  const root = element('section', 'mt');
  const controls = element('div', 'mt-controls'), filters = element('div', 'mt-filters');
  const results = element('div', 'mt-results'), meta = element('div', 'mt-meta');
  const output = element('span');
  output.setAttribute('role', 'status');
  const clear = button(labels.clear, () => changeScope(state.scope), 'mt-clear');
  meta.append(output, clear);
  const privacy = element('p', 'mt-privacy', labels.privacy);
  const summary = header(dataset, labels, openSchedule, role => changeScope('mine', role));
  root.append(summary, controls, privacy, results);
  host.replaceChildren(root);
  if (!Object.hasOwn(labels.scopes, state.scope)) {
    state.scope = dataset.rotations.length ? 'rotations' : dataset.mine.length ? 'mine' :
      dataset.alliance.length ? 'alliance' : 'rotations';
  }
  if (shared.view !== 'table') shared.view = 'visual';
  const defaultSort = () => state.scope === 'rotations' ? 'oldest' : 'latest';
  state.sort ||= defaultSort();
  const navigation = element('div', 'mt-nav'), views = viewSwitch(lang, shared, render);
  views.firstElementChild.title = labels.cards;
  views.firstElementChild.setAttribute('aria-label', labels.cards);
  controls.append(navigation, filters, meta, views);
  for (const [scope, text] of Object.entries(labels.scopes)) {
    const tab = button(text, () => changeScope(scope));
    tab.dataset.scope = scope;
    navigation.append(tab);
  }
  function changeScope(scope, role = '') {
    Object.assign(state, {scope, role, type: '', days: 0, query: '', limit: pageSize});
    state.sort = defaultSort();
    buildFilters();
    render();
    navigation.querySelector('[aria-pressed="true"]').focus({preventScroll: true});
  }
  function buildFilters() {
    const future = state.scope === 'rotations';
    function filter(key, value) {
      state[key] = value;
      state.limit = pageSize;
      render();
    }
    const query = element('input');
    query.type = 'search';
    query.placeholder = state.scope === 'mine' ? labels.day : labels.search;
    query.setAttribute('aria-label', query.placeholder);
    query.value = state.query || '';
    query.oninput = () => filter('query', query.value);
    filters.replaceChildren(query);
    if (future) {
      filters.append(select(labels.train, [['', labels.allTypes], ...Object.entries(labels.type)],
        state.type || '', value => filter('type', value)));
    } else {
      const periods = [7, 30, 90, 365].map(days => [days, days.toLocaleString(labels.lang) + ' ' + labels.days]);
      const roles = Object.entries(labels.role).filter(([key]) =>
        key !== 'passenger' || state.scope === 'mine' || dataset.hasManifest);
      filters.append(select(labels.roleLabel, [['', labels.allRoles], ...roles],
        state.role || '', value => filter('role', value)));
      filters.append(select(labels.allDates, [[0, labels.allDates], ...periods],
        state.days || 0, value => filter('days', Number(value))));
    }
    const order = [['oldest', labels.oldest], ['latest', labels.latest]];
    if (state.scope !== 'mine') order.push(['name', labels.name]);
    filters.append(select(labels.sort, order, state.sort, value => filter('sort', value)));
  }
  function render() {
    const {scope} = state;
    for (const item of navigation.children) item.setAttribute('aria-pressed', String(scope === item.dataset.scope));
    for (const item of summary.querySelectorAll('[data-role]')) {
      item.setAttribute('aria-pressed', String(scope === 'mine' && state.role === item.dataset.role));
    }
    const matches = filterTrains(dataset, state, labels), visible = matches.slice(0, state.limit || pageSize);
    const counts = [visible.length, matches.length].map(n => n.toLocaleString(lang));
    output.replaceChildren(labels.shown + ' ', element('bdi', '', visible.length === matches.length ? counts[0] : counts.join(' / ')),
      ' · ', element('bdi', '', labels.serverTime));
    clear.hidden = !(state.query || state.days || state.role || state.type || state.sort !== defaultSort());
    privacy.hidden = scope !== 'alliance' || !dataset.hasManifest;
    if (!matches.length) {
      const empty = scope === 'rotations' && !dataset.rotations.length ? labels.noDepartures : labels.empty;
      results.replaceChildren(element('p', 'mt-empty', empty));
      return;
    }
    const body = shared.view === 'table' ? tableRows(visible, scope, labels) : visualRows(visible, scope, labels);
    results.replaceChildren(body);
    if (visible.length < matches.length) {
      const more = button(labels.more, () => {
        state.limit = visible.length + pageSize;
        render();
        const firstNew = results.querySelectorAll('.mt-card,tbody tr')[visible.length];
        if (firstNew) {
          firstNew.tabIndex = -1;
          firstNew.focus({preventScroll: true});
        }
      }, 'mt-more');
      results.append(more);
    }
  }
  buildFilters();
  render();
}
