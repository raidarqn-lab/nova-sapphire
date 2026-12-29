// A swap changes the destination. The destination determines the default
// time, while a published override supplies the exact server hour and minute.
export const slotTime = position => position % 2 ? '06:00' : '00:00';
export const trainTime = (time, position) =>
  typeof time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : slotTime(position);

export function departureTimes(rows = []) {
  const times = Array.from({length:14}, (_, i) => slotTime(i));
  for (const row of rows) {
    if (!row || row.trainType === 'purchased' || row.draft === true || row.published === false) continue;
    const position = row.departureIndex ?? (row.day * 2 + Number(row.slot ?? 1) - 1);
    if (Number.isInteger(position) && position >= 0 && position < 14)
      times[position] = trainTime(row.departureTime, position);
  }
  return times;
}
