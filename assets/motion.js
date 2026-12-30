// Gentle scroll motion for the main pages, the phone action bar, and dated workshop invitations.
// Visitors who ask their device for less motion get a still page.
(function () {
  var root = document.documentElement;

  // Hide workshop invitations once sign-up closes, and show the class link instead.
  var when = window.workshopWhen && window.workshopWhen();
  if (window.workshopWhen) {
    var open = !!when && Date.now() < when.closes;
    document.querySelectorAll('[data-workshop=open]').forEach(function (el) { el.hidden = !open; });
    document.querySelectorAll('[data-workshop=closed]').forEach(function (el) { el.hidden = open; });
    if (open) document.querySelectorAll('[data-workshop-day]').forEach(function (el) {
      el.textContent = when.day + ', ' + when.startsAt;
    });
  }

  // Phone bar: shown between the first and last calls to action, where no button is on screen.
  var bar = document.querySelector('.quickbar');
  var ends = document.querySelectorAll('.hero, .cta, .signup, .site-footer');
  if (bar && 'IntersectionObserver' in window) {
    var showing = new Set();
    var barWatch = new IntersectionObserver(function (list) {
      list.forEach(function (e) { showing[e.isIntersecting ? 'add' : 'delete'](e.target); });
      bar.classList.toggle('on', showing.size === 0);
    });
    ends.forEach(function (el) { barWatch.observe(el); });
  }

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('motion');

  // Pieces below the first screen rise into place once, neighbours one after another.
  var pieces = document.querySelectorAll('main section:not(.hero) :is(h2,.lead,.card,.path,.price,.photo,.pull,.cost,.portrait,.pain li,.sheets li,.answers li,.call li,.steps li,.check-list,.signup,.notice,.talks li,.faq,.phone,.story,.seat,.next-steps li), .fork svg');
  var rise = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      e.target.classList.remove('wait');
      rise.unobserve(e.target);
      // Give hover effects their own timing back once it has arrived.
      setTimeout(function () { e.target.classList.remove('arrive'); }, 1500);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  pieces.forEach(function (el) {
    if (el.parentElement.closest('.wait') || el.getBoundingClientRect().top < window.innerHeight) return;
    var place = Array.prototype.indexOf.call(el.parentElement.children, el) % 3;
    if (/^(LI|A|ARTICLE)$/.test(el.tagName)) el.style.setProperty('--delay', place * 0.1 + 's');
    el.classList.add('wait', 'arrive');
    rise.observe(el);
  });
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('.wait').forEach(function (el) { el.classList.remove('wait'); });
  });

  // The hero's planes drift at different speeds, which gives the depth.
  var planes = document.querySelector('.hero .planes');
  var queued = false;
  function drift() {
    queued = false;
    if (window.scrollY < 1400) planes.style.setProperty('--scroll', window.scrollY);
  }
  // Planes behind photos, the phone and the closing call to action do the same, only while on screen.
  var near = new Set();
  function place() {
    var tall = window.innerHeight;
    near.forEach(function (el) {
      var box = el.getBoundingClientRect();
      if (el.matches('.cta')) {
        // The planes close in and rest once the closing section is in view.
        el.style.setProperty('--gap', Math.min(1, Math.max(0, (box.top - tall * 0.25) / (tall * 0.75))).toFixed(3));
        return;
      }
      var d = 1 - 2 * (box.top + box.height) / (tall + box.height);
      el.style.setProperty('--d', Math.min(1, Math.max(-1, d)).toFixed(3));
    });
  }
  function move() { if (planes) drift(); queued = false; place(); }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(move); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  var layered = new IntersectionObserver(function (list) {
    list.forEach(function (e) { near[e.isIntersecting ? 'add' : 'delete'](e.target); });
    queue();
  }, { rootMargin: '80px' });
  document.querySelectorAll('.photo,.phone,.cost,.cta,.rich').forEach(function (el) { layered.observe(el); });

  // With a mouse, the slanted planes lean a little as the pointer moves over their section.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.querySelectorAll('.planes').forEach(function (set) {
    var aim = 0, lean = 0, leaning = false;
    var ease = function () {
      lean += (aim - lean) * 0.07;
      set.style.setProperty('--lean', lean.toFixed(3));
      leaning = Math.abs(aim - lean) > 0.004;
      if (leaning) requestAnimationFrame(ease);
    };
    set.parentElement.addEventListener('pointermove', function (e) {
      aim = e.clientX / window.innerWidth * 2 - 1;
      if (!leaning) { leaning = true; requestAnimationFrame(ease); }
    }, { passive: true });
  });

  // On the class and workshop pages, a floating piece lifts, grows and tilts toward the mouse.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.querySelectorAll('.lively .float').forEach(function (el) {
    var most = el.matches('.story') ? 4 : 13;
    el.addEventListener('pointermove', function (e) {
      var box = el.getBoundingClientRect();
      var across = Math.min(1, Math.max(-1, (e.clientX - box.left) / box.width * 2 - 1));
      var down = Math.min(1, Math.max(-1, (e.clientY - box.top) / box.height * 2 - 1));
      el.style.setProperty('--turn', (across * most).toFixed(1) + 'deg');
      el.style.setProperty('--tip', (-down * most).toFixed(1) + 'deg');
      el.classList.add('held');
    }, { passive: true });
    el.addEventListener('pointerleave', function () { el.classList.remove('held'); });
  });

  // The lines to proceed, correct course and stop keep moving for as long as they are on screen.
  document.querySelectorAll('.fork').forEach(function (el) {
    new IntersectionObserver(function (list) {
      var seen = list[list.length - 1].isIntersecting, art = el.querySelector('svg');
      el.classList.toggle('live', seen);
      art[seen ? 'unpauseAnimations' : 'pauseAnimations']();
    }).observe(el);
  });
})();
