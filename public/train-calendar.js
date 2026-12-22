// A timetable row covers the following server day's 00:00 and 06:00.
// Server midnight is 02:00 UTC year-round. Keep scoring dates separate.
const hour=3600000;
export const trainDate=(now=new Date())=>new Date(+now-26*hour).toISOString().slice(0,10);
export const trainStart=week=>Date.parse(week+'T00:00Z')+26*hour;
