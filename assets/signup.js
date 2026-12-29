// Sign-up forms (free workshop and paid class list). Each form posts to the command center,
// which adds one row to the matching list. No payment is taken on these pages.
(function () {
  var form = document.querySelector('form.signup');
  if (!form) return;
  var button = form.querySelector('button[type=submit]');
  var status = form.querySelector('[role=status]');
  var label = button.textContent;

  function say(kind, text) { status.className = kind; status.textContent = text; }
  function lock(on) {
    form.querySelectorAll('input,select,button').forEach(function (el) { el.disabled = on; });
  }

  // Workshop page only: show the date once it is set in workshop-date.js.
  var box = document.getElementById('when');
  var when = box && window.workshopWhen && window.workshopWhen();
  if (when) {
    box.querySelector('strong').textContent = when.day;
    box.querySelector('p').textContent = when.pacific + ' (' + when.eastern + '), live on Zoom. Sign-up closes 2 hours before we start.';
    // The calendar leaf and how far away it is, counted in Pacific days.
    var part = function (date, options) {
      options.timeZone = 'America/Los_Angeles';
      return new Intl.DateTimeFormat('en-US', options).format(date);
    };
    var midnight = function (date) { return Date.parse(part(date, { year: 'numeric', month: 'numeric', day: 'numeric' }) + ' UTC'); };
    var leaf = box.querySelector('.leaf');
    if (leaf) {
      leaf.querySelector('[data-month]').textContent = part(when.start, { month: 'long' });
      leaf.querySelector('b').textContent = part(when.start, { day: 'numeric' });
      var days = Math.round((midnight(when.start) - midnight(new Date())) / 864e5);
      leaf.querySelector('[data-days]').textContent = days > 1 ? 'in ' + days + ' days' : days === 1 ? 'tomorrow' : days === 0 ? 'today' : '';
    }
    form.querySelector('.intro').textContent = 'We’ll email your Zoom link before the workshop.';
    if (Date.now() >= when.closes) {
      lock(true);
      say('err', 'Sign-up for this workshop is closed. Email Christopher to hear about the next one.');
    }
  }

  // After sign-up, let people put the workshop on their own calendar.
  function offerCalendar(place) {
    function stamp(date) { return date.toISOString().replace(/[-:]|\.\d+/g, ''); }
    var from = stamp(when.start), to = stamp(when.end);
    var title = 'Free AI workshop with Christopher Fowler (Zoom)';
    var details = 'Christopher will email your Zoom link before the workshop. https://veriscopeflowsystems.com/workshop/';
    var file = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Veriscope Flow Systems//Workshop//EN', 'BEGIN:VEVENT',
      'UID:workshop-' + from + '@veriscopeflowsystems.com', 'DTSTAMP:' + stamp(new Date()), 'DTSTART:' + from, 'DTEND:' + to,
      'SUMMARY:' + title, 'DESCRIPTION:' + details, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    var row = document.createElement('div');
    row.className = 'share-buttons';
    [['Add to Google Calendar', 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) +
      '&dates=' + from + '/' + to + '&details=' + encodeURIComponent(details)],
     ['Add to Apple or Outlook', URL.createObjectURL(new Blob([file], { type: 'text/calendar' }))]
    ].forEach(function (choice, i) {
      var link = document.createElement('a');
      link.className = 'btn ghost';
      link.textContent = choice[0];
      link.href = choice[1];
      if (i) link.download = 'ai-workshop.ics'; else { link.target = '_blank'; link.rel = 'noopener'; }
      row.appendChild(link);
    });
    place.appendChild(row);
  }

  // Swap the form for its thank-you panel, which says what happens next.
  function thank() {
    var done = form.querySelector('.done');
    Array.prototype.forEach.call(form.children, function (el) { el.hidden = el !== done; });
    done.hidden = false;
    if (when) offerCalendar(done);
    var title = done.querySelector('h2');
    title.focus({ preventScroll: true });
    form.scrollIntoView({ block: 'start' });
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (button.disabled) return;
    say('', '');
    var bad = null;
    form.querySelectorAll('[required]').forEach(function (el) {
      var filled = el.value.trim() !== '';
      var ok = filled && el.checkValidity();
      if (ok) el.removeAttribute('aria-invalid'); else el.setAttribute('aria-invalid', 'true');
      if (!ok && !bad) bad = el;
    });
    if (bad) { say('err', bad.dataset.error); bad.focus(); return; }

    var data = new URLSearchParams(new FormData(form));
    lock(true);
    button.textContent = 'Sending…';
    var problem = 'We could not save that. Please try again, or email Christopher.';
    try {
      var reply = await fetch(form.action, { method: 'POST', body: data });
      if (reply.ok) {
        thank();
        return;
      }
      if (reply.status === 400 || reply.status === 429) problem = await reply.text();
    } catch (err) { /* offline or blocked: keep the message above */ }
    lock(false);
    button.textContent = label;
    say('err', problem);
  });
})();
