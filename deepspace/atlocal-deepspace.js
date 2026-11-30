/* atLocal Deep space ground — the stars. The canonical copy.
 *
 * Draws stars floating slowly toward the viewer inside every element with
 * class "al-deepspace". Load after atlocal-deepspace.css. No dependencies.
 * Rules: START_HERE.md, "Deep space ground".
 *
 * Don't change SPEED, the colors or the mix without asking Heath: slow is
 * the point. Visitors who ask for reduced motion get a still starfield.
 */
(function () {
  "use strict";

  var SPEED = 0.00045;                       // depth travelled per frame; a star takes about 35 seconds to arrive
  var WHITE = "#ffffff", CLOUD = "#f4f1fb", CORAL = "#ff7d80";
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function reset(star, far) {
    star.x = Math.random() * 2 - 1;
    star.y = Math.random() * 2 - 1;
    star.z = far ? 1 : Math.random() * 0.9 + 0.1;
    star.pz = star.z;
    star.tone = Math.random();
  }

  function start(el) {
    if (el.querySelector(":scope > canvas.al-deepspace-stars")) return;
    var canvas = document.createElement("canvas");
    canvas.className = "al-deepspace-stars";
    canvas.setAttribute("aria-hidden", "true");
    el.insertBefore(canvas, el.firstChild);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var stars = [];
    var visible = true;
    var running = false;

    function count(w, h) {
      return Math.max(80, Math.min(320, Math.round((w * h) / 3500)));
    }

    function frame() {
      running = false;
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }

      var n = count(w, h);
      while (stars.length < n) { var s0 = {}; reset(s0, false); stars.push(s0); }
      stars.length = n;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      var cx = w / 2, cy = h / 2, f = Math.max(w, h) / 2;

      for (var i = 0; i < n; i++) {
        var s = stars[i];
        s.pz = s.z;
        if (!still) s.z -= SPEED;
        if (s.z <= 0.02) reset(s, true);
        var x = cx + (s.x / s.z) * f, y = cy + (s.y / s.z) * f;
        if (x < -20 || x > w + 20 || y < -20 || y > h + 20) { reset(s, true); continue; }
        var px = cx + (s.x / s.pz) * f, py = cy + (s.y / s.pz) * f;
        var near = 1 - s.z;
        ctx.globalAlpha = Math.min(1, 0.15 + near * 0.85);
        ctx.strokeStyle = s.tone > 0.93 ? CORAL : (s.tone > 0.55 ? CLOUD : WHITE);
        ctx.lineWidth = 0.6 + near * 1.8;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      schedule();
    }

    function schedule() {
      if (still || !visible || running) return;
      running = true;
      requestAnimationFrame(frame);
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        schedule();
      }).observe(el);
    }
    if (still && "ResizeObserver" in window) new ResizeObserver(frame).observe(el);

    frame();
  }

  function init() {
    var els = document.querySelectorAll(".al-deepspace");
    for (var i = 0; i < els.length; i++) start(els[i]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
