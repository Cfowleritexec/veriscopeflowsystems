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
  var pieces = document.querySelectorAll('main section:not(.hero) :is(h2,.lead,.card,.path,.price,.photo,.pull,.cost,.pain li,.sheets li,.answers li,.call li,.steps li,.check-list,.signup,.notice,.talks li,.faq), .fork svg');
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
  var planes = document.querySelector('.planes');
  var queued = false;
  function drift() {
    queued = false;
    if (window.scrollY < 1400) planes.style.setProperty('--scroll', window.scrollY);
  }
  if (planes) window.addEventListener('scroll', function () {
    if (!queued) { queued = true; requestAnimationFrame(drift); }
  }, { passive: true });
})();
