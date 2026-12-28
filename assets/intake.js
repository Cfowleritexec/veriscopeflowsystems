// Sizes the intake form to the screen: large by default, larger or smaller with the A buttons,
// and never so large that the form's answers no longer fit. The choice is kept on this device.
(function () {
  var frame = document.querySelector('.form-frame');
  var smaller = document.getElementById('text-smaller');
  var larger = document.getElementById('text-larger');
  var STEP = 0.15;
  var SMALLEST = 0.85;
  var extra = 0;
  var width = 0;
  var most = 1;
  try { extra = parseFloat(localStorage.getItem('intake-text-extra')) || 0; } catch (e) { /* Storage can be off. */ }

  function size() {
    var standard = width > 1100 ? 1.2 : 1.3;
    return Math.max(SMALLEST, Math.min(most, standard + extra));
  }
  function show() {
    var now = size();
    frame.style.setProperty('--size', now);
    smaller.disabled = now <= SMALLEST;
    larger.disabled = now >= most;
  }
  // Only a new width counts, so the form does not jump when the keyboard opens.
  function measure() {
    if (frame.clientWidth === width) return;
    width = frame.clientWidth;
    // The form needs about 250 by 430 pixels to show its answers.
    most = Math.max(1, Math.min(2, width / 250, frame.clientHeight / 430));
    show();
  }
  function change(by) {
    var standard = width > 1100 ? 1.2 : 1.3;
    extra = Math.max(SMALLEST, Math.min(most, size() + by)) - standard;
    try { localStorage.setItem('intake-text-extra', extra); } catch (e) { /* As above. */ }
    show();
  }
  smaller.addEventListener('click', function () { change(-STEP); });
  larger.addEventListener('click', function () { change(STEP); });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  measure();

  // Typeform is not contacted until the visitor presses the button.
  var start = document.getElementById('start-form');
  start.hidden = false;
  start.addEventListener('click', function () {
    var form = document.createElement('iframe');
    form.src = 'https://form.typeform.com/to/XWWmt9W0';
    form.title = 'Discovery intake form';
    form.allow = 'fullscreen';
    document.getElementById('form-start').remove();
    frame.querySelector('.form-fallback').hidden = false;
    document.querySelector('.text-size').hidden = false;
    frame.appendChild(form);
    form.focus();
  });
})();
