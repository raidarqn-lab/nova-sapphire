// Published assignments use the fixed UTC−2 game clock. Weekly editorial
// rollovers follow the Pacific clock and do not change the departure time.
const dayMs = 86400000;
const roles = ['conductor', 'vip', 'passenger'];
const types = ['awards', 'rotation'];
const list = value => Array.isArray(value) ? value : [];
const nameOf = value => typeof value === 'string' ? value.trim() : '';
const dateOf = ms => new Date(ms).toISOString().slice(0, 10);
const clock = row => row.date + 'T' + row.time;
const byTime = (a, b) => clock(a).localeCompare(clock(b));

function validTime(row) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(row?.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(row.time)) return false;
  const day = Date.parse(row.date);
  return Number.isFinite(day) && dateOf(day) === row.date;
}

// Older deployments return two separate lists. Keep personal data separate
// from published names. A coincident name or departure never proves identity.
function publishedSeats(schedules, now) {
  const seats = [];
  for (const week of list(schedules)) {
    if (!validTime({date: week?.week, time: '00:00'}) || new Date(week.week).getUTCDay() !== 1 ||
        week.published === false || week.draft === true) continue;
    for (const row of list(week.rows)) {
      if (!row || row.published === false || row.draft === true || row.trainType === 'purchased' ||
          row.attendanceSource === 'week-end assumption' ||
          !['scheduled', 'completed', 'recorded'].includes(row.status ?? 'scheduled')) continue;
      const slot = Number(row.slot ?? 1);
      const position = row.departureIndex ?? (row.day * 2 + slot - 1);
      if (![1, 2].includes(slot) || !Number.isInteger(position) || position < 0 || position > 13) continue;
      const date = dateOf(Date.parse(week.week) + Math.floor(position / 2) * dayMs);
      const time = position % 2 ? '06:00' : '00:00';
      const upcoming = (row.status ?? 'scheduled') === 'scheduled';
      // A scheduled trip in the past isn't proof of a completed trip.
      if (upcoming !== (Date.parse(date + 'T' + time + ':00-02:00') > now)) continue;
      const base = {date, time, upcoming, trainType: slot === 1 ? 'awards' : 'rotation', mine: false};
      const name = nameOf(row.giftPlayerKey ? row.giftName : row.currentName || row.name);
      if (name && (row.giftPlayerKey || row.playerKey)) seats.push({...base, role: 'conductor', name});
      if (row.vipPlayerKey && nameOf(row.vipName)) seats.push({...base, role: 'vip', name: nameOf(row.vipName)});
    }
  }
  return seats;
}

function projectSeats(source, now, personal = false) {
  const seats = [];
  for (const row of list(source)) {
    if (!validTime(row) || !roles.includes(row.role) || typeof row.upcoming !== 'boolean' ||
        row.published === false || row.draft === true) continue;
    const {date, time, role, upcoming} = row;
    const mine = personal || row.mine === true;
    if (row.status != null && (upcoming ? row.status !== 'scheduled' : !['recorded', 'completed'].includes(row.status))) continue;
    if (row.attendanceSource === 'week-end assumption' || row.trainType === 'purchased' ||
        upcoming !== (Date.parse(clock(row) + ':00-02:00') > now)) continue;
    if (role === 'passenger') {
      if (!mine || upcoming) continue;
      const carriage = Number.isInteger(row.carriage) && row.carriage > 0 ? row.carriage : null;
      seats.push({date, time, role, upcoming, mine, carriage});
    } else {
      const name = nameOf(row.name);
      if (!name && !mine) continue;
      const trainType = types.includes(row.trainType) ? row.trainType : '';
      seats.push({date, time, role, upcoming, mine, name, trainType});
    }
  }
  return seats;
}

// Only regular slots have a unique departure per date and time. Purchased
// trains and passenger manifests must never be joined by proximity.
function departures(seats) {
  const grouped = new Map(), result = [];
  for (const seat of seats) {
    const {date, time, trainType, role} = seat;
    const key = clock(seat) + '/' + trainType;
    let trip = grouped.get(key);
    if (!trip || trip[role]) {
      trip = {date, time, trainType, mine: false};
      if (types.includes(trainType)) grouped.set(key, trip);
      result.push(trip);
    }
    trip[role] = seat;
    trip.mine ||= seat.mine;
  }
  return result.sort(byTime);
}

export function trainDataset(data, now = Date.now()) {
  const expanded = Array.isArray(data.trainLog);
  const log = expanded ? projectSeats(data.trainLog, now) : publishedSeats(data.schedules, now);
  const own = expanded ? log.filter(row => row.mine) : projectSeats(data.trains, now, true);
  const mine = own.filter(row => !row.upcoming);
  const alliance = log.filter(row => !row.upcoming && row.role !== 'passenger');
  // A passenger may see their own carriage. Alliance history gets totals
  // from separate trip records, without any rider identifiers or names.
  for (const row of list(data.trainRides)) {
    if (!validTime(row) || Date.parse(clock(row) + ':00-02:00') > now ||
        !Number.isInteger(row.passengerCount) || row.passengerCount < 0) continue;
    alliance.push({date: row.date, time: row.time, role: 'passenger', passengerCount: row.passengerCount, mine: false});
  }
  const next = own.filter(row => row.upcoming).sort(byTime)[0];
  const upcoming = log.filter(row => row.upcoming);
  const rotations = departures(!expanded && !upcoming.length ? own.filter(row => row.upcoming) : upcoming);
  const counts = Object.fromEntries(roles.map(role => [role, mine.filter(row => row.role === role).length]));
  return {rotations, mine, alliance, next, counts, hasManifest: Array.isArray(data.trainRides), today: dateOf(now - 7200000)};
}

const fold = value => String(value ?? '').trim().normalize('NFKC').toLocaleLowerCase();
const sortName = row => row.name || row.conductor?.name || row.vip?.name || '';

export function filterTrains(dataset, state, labels) {
  const {scope, query, days, role, type, sort} = state;
  const future = scope === 'rotations', needle = fold(query);
  const since = !future && days ? dateOf(Date.parse(dataset.today) - (days - 1) * dayMs) : '';
  const matches = dataset[scope].filter(row => {
    if (row.date < since || (future ? type && row.trainType !== type : role && row.role !== role)) return false;
    if (!needle) return true;
    return [row.date, labels.date(row.date), row.time, labels.type[row.trainType], labels.role[row.role],
      row.name, row.conductor?.name, row.vip?.name, row.mine && labels.you,
      row.carriage && labels.carriage + ' ' + row.carriage].some(value => value && fold(value).includes(needle));
  });
  const collator = new Intl.Collator(labels.lang, {numeric: true, sensitivity: 'base'});
  return matches.sort((a, b) => {
    if (sort === 'name') {
      const left = sortName(a), right = sortName(b);
      if (left && right) return collator.compare(left, right) || byTime(b, a);
      if (left || right) return left ? -1 : 1;
    }
    return sort === 'oldest' ? byTime(a, b) : byTime(b, a);
  });
}

// Shape the visible rows only. Preserve numeric carriage and rider counts.
export function trainTable(matches, scope, labels) {
  const {type, role} = labels;
  const columns = [labels.day, labels.serverTime];
  const name = seat => seat?.mine ? [seat.name, labels.you].filter(Boolean).join(' · ') : seat?.name || '—';
  if (scope === 'rotations') columns.push(labels.train, role.conductor, role.vip);
  if (scope === 'mine') columns.push(labels.roleLabel, labels.train, labels.carriage);
  if (scope === 'alliance') columns.push(labels.roleLabel, labels.name, labels.train, labels.passengers);
  const mine = [];
  const rows = matches.map((row, index) => {
    if (row.mine) mine.push(index);
    const values = [row.date, row.time], kind = type[row.trainType] || '—';
    if (scope === 'rotations') values.push(kind, name(row.conductor), name(row.vip));
    if (scope === 'mine') values.push(role[row.role], kind, row.carriage ?? '—');
    if (scope === 'alliance') values.push(row.role === 'passenger' ? labels.passengers : role[row.role],
      name(row), kind, row.passengerCount ?? '—');
    return values;
  });
  return {title: labels.scopes[scope], subtitle: labels.serverTime, columns, rows, mine};
}
