// Phone menu: close after a choice, on Escape, or on a tap outside it.
(function () {
  var menu = document.querySelector('.mobile-nav');
  if (menu) {
    menu.addEventListener('click', function (e) { if (e.target.closest('.menu-panel a')) menu.open = false; });
    document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
    });
  }
  // A link to a collapsed answer opens it.
  function openTarget() {
    var target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    var box = target.closest('details');
    if (box && !box.open) { box.open = true; target.scrollIntoView(); }
  }
  window.addEventListener('hashchange', openTarget);
  openTarget();
})();
