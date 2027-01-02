// Share page: writes an invitation and opens it in the visitor's own text or email app.
// Nothing typed here is sent to or stored by the website.
(function () {
  var form = document.getElementById('share');
  var message = form.message, name = form.person, reset = document.getElementById('reset');
  var status = form.querySelector('[role=status]');
  var edited = false;
  var when = window.workshopWhen();

  var items = {
    workshop: {
      subject: 'A free 30-minute AI workshop for beginners',
      url: 'https://veriscopeflowsystems.com/workshop/',
      text: 'I’m hosting a free 30-minute online workshop for people who are new to AI. I’ll show how to set it up on a phone and use it for everyday things, in plain language. ' +
        (when ? 'It’s ' + when.day + ', at ' + when.startsAt + ' on Zoom.' : 'Save a spot and I’ll email you the date.') +
        ' Would you like to join?'
    },
    class: {
      subject: 'AI for Beginners, a small live class',
      url: 'https://veriscopeflowsystems.com/education/#price',
      text: 'I’m teaching AI for Beginners, a live 90-minute Zoom class for people who have never used AI. Registration is open. It’s Wednesday, January 20, 2027, at 6:30 p.m. Pacific, with 10 seats at $98.70 each. Please come to my free 30-minute workshop on January 13 first. You can see the details and refund policy here, and there’s no obligation. Would you like to join?'
    }
  };
  function item() { return items[form.what.value]; }

  function write() {
    if (edited) return;
    var first = name.value.trim();
    message.value = 'Hi' + (first ? ' ' + first : '') + ', it’s Christopher Fowler. ' + item().text + '\n\n' + item().url;
  }
  function say(text) { status.className = text ? 'ok' : ''; status.textContent = text; }

  form.addEventListener('submit', function (e) { e.preventDefault(); });
  name.addEventListener('input', write);
  form.querySelectorAll('[name=what]').forEach(function (el) {
    el.addEventListener('change', function () { edited = false; reset.hidden = true; say(''); write(); });
  });
  message.addEventListener('input', function () { edited = true; reset.hidden = false; });
  reset.addEventListener('click', function () { edited = false; reset.hidden = true; write(); message.focus(); });

  document.getElementById('text').addEventListener('click', function () {
    var number = form.mobile.value.replace(/(?!^\+)\D/g, '');
    // "?&body=" is understood by both iPhone and Android.
    location.href = 'sms:' + number + '?&body=' + encodeURIComponent(message.value);
    say('Your text app should open with the message ready. If it doesn’t, use Copy message.');
  });
  document.getElementById('email').addEventListener('click', function () {
    location.href = 'mailto:' + encodeURIComponent(form.address.value.trim()).replace('%40', '@') +
      '?subject=' + encodeURIComponent(item().subject) +
      '&body=' + encodeURIComponent(message.value.replace(/\n/g, '\r\n'));
    say('Your email app should open with the message ready. If it doesn’t, use Copy message.');
  });
  document.getElementById('copy').addEventListener('click', async function () {
    try { await navigator.clipboard.writeText(message.value); }
    catch (err) { message.select(); document.execCommand('copy'); }
    say('Copied. Paste it into any message.');
  });
  var more = document.getElementById('more');
  if (navigator.share) {
    more.hidden = false;
    more.addEventListener('click', function () { navigator.share({ text: message.value }).catch(function () {}); });
  }
  write();
})();
