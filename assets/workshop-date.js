// The free workshop's date, in one place. The workshop page and the share page both read it.
// Use the Pacific start time. Leave it empty ('') to show "Date coming soon". Example:
//   window.WORKSHOP_START = '2027-02-03T18:00:00-08:00';
// (-08:00 is winter time. Use -07:00 from mid-March to early November.)
window.WORKSHOP_START = '2027-01-06T18:00:00-08:00';

window.workshopWhen = function () {
  var start = new Date(window.WORKSHOP_START || NaN);
  if (isNaN(start)) return null;
  var end = new Date(start.getTime() + 30 * 60000);
  function time(date, zone) {
    return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: zone }).format(date)
      .replace(/\s/g, ' ').replace(':00', '').replace('AM', 'a.m.').replace('PM', 'p.m.');
  }
  return {
    start: start,
    end: end,
    closes: new Date(start.getTime() - 2 * 3600000),
    day: new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Los_Angeles' }).format(start),
    pacific: time(start, 'America/Los_Angeles') + ' to ' + time(end, 'America/Los_Angeles') + ' Pacific',
    eastern: time(start, 'America/New_York') + ' to ' + time(end, 'America/New_York') + ' Eastern',
    startsAt: time(start, 'America/Los_Angeles') + ' Pacific'
  };
};
