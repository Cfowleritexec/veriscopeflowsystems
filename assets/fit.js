// Some phones and foldables load the "desktop site": they lay the page out about 980px wide
// and shrink it to fit, which makes the text tiny. When that happens, enlarge the page to its
// normal size and use the phone layout. Does nothing on ordinary phones and computers.
(function () {
  var root = document.documentElement;
  var queries = [];

  function shrink() {
    var device = Math.min(screen.width, window.outerWidth || screen.width);
    if (!navigator.maxTouchPoints || !device) return 1;
    // Some browsers also report a desktop-sized screen. A tall, narrow page this wide on a
    // touch device is still a phone, so treat it as a typical 400px phone.
    var shape = window.innerHeight / window.innerWidth;
    if (device > 900 && root.clientWidth > 900 && shape > 1.75) return root.clientWidth / 400;
    if (screen.width > 1000) return 1;
    var visible = window.visualViewport ? window.visualViewport.scale : 1;
    var ratio = Math.max(root.clientWidth / device, visible < 1 ? 1 / visible : 1);
    return ratio > 1.1 ? ratio : 1;
  }

  // Media queries keep seeing the wide page, so answer the width ones here.
  function collect() {
    queries = [];
    Array.prototype.forEach.call(document.styleSheets, function (sheet) {
      var rules;
      try { rules = sheet.cssRules; } catch (e) { return; }
      Array.prototype.forEach.call(rules, function (rule) {
        var match = rule.media && /^\(max-width:\s*(\d+)px\)$/.exec(rule.media.mediaText);
        if (match) queries.push({ media: rule.media, text: rule.media.mediaText, max: +match[1] });
      });
    });
  }

  var current = 1;
  function fit() {
    var ratio = shrink();
    if (Math.abs(ratio - current) < 0.02) return;
    current = ratio;
    root.style.setProperty('--page-zoom', ratio);
    var width = root.clientWidth / ratio;
    root.style.zoom = ratio === 1 ? '' : ratio;
    if (ratio === 1) root.style.removeProperty('--vw');
    else root.style.setProperty('--vw', width / 100 + 'px');
    queries.forEach(function (q) {
      q.media.mediaText = ratio === 1 ? q.text : (width <= q.max ? 'all' : 'not all');
    });
  }

  collect();
  fit();
  document.addEventListener('DOMContentLoaded', fit);
  window.addEventListener('load', fit);
  window.addEventListener('pageshow', fit);
  window.addEventListener('resize', fit);
})();
