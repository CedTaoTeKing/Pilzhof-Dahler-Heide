/* =====================================================================
   Pilzhof Dahler Heide – Sektion „Unsere Philosophie“ (Glas)
   ---------------------------------------------------------------------
   • Licht folgt Maus/Finger (Glas-Dynamik), Lichtpunkt auf den Karten
   • Handy (bis 640 px): Akkordeon – immer ein Punkt offen.
     Ein goldener Faden wächst am offenen Punkt (10 s) und öffnet dann
     den nächsten. Er läuft nur, solange die Liste im Bild ist.
     Sobald jemand selbst tippt, öffnet sich nichts mehr von allein.
   • „Bewegung reduzieren“ im System: keine Automatik, kein Licht.
   Optionen am <section class="ph-sec">:
     data-auto="false"      → Faden/Automatik aus (Akkordeon bleibt)
     data-dauer="12000"     → Zeit pro Punkt in ms (Standard 10000)
   Keine Abhängigkeiten, läuft ohne Build-Schritt.
   ===================================================================== */
(function () {
  "use strict";

  var now = function () {
    return window.performance && performance.now ? performance.now() : Date.now();
  };
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  var caf = window.cancelAnimationFrame || clearTimeout;

  function init(root) {
    if (root.__phInit) return;
    root.__phInit = true;

    var list = root.querySelector(".ph-list");
    var orb = root.querySelector(".ph-orb");
    var items = Array.prototype.slice.call(root.querySelectorAll(".ph-item"));
    if (!list || !items.length) return;
    var rows = items.map(function (it) { return it.querySelector(".ph-row"); });
    var panels = items.map(function (it) { return it.querySelector(".ph-panel"); });
    var threads = items.map(function (it) { return it.querySelector(".ph-th"); });

    var mqPhone = window.matchMedia("(max-width: 640px)");
    var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    var DUR = parseInt(root.getAttribute("data-dauer"), 10) || 10000;
    var autoAllowed = root.getAttribute("data-auto") !== "false";

    var acc = false;          // Handy-Akkordeon aktiv?
    var open = 0;             // offener Punkt (-1 = keiner)
    var auto = true;          // Automatik noch an (bis zum ersten Tippen)
    var spent = 0, t0 = now(), vis = true, dirty = false, loopId = 0;

    function autoOn() {
      return acc && auto && open >= 0 && autoAllowed && !mqReduce.matches;
    }
    function restart() { spent = 0; t0 = now(); }

    function clearFills() {
      threads.forEach(function (th) {
        if (!th) return;
        var fl = th.querySelector(".ph-fl"), tw = th.querySelector(".ph-tw");
        if (fl) fl.style.transform = "";
        if (tw) tw.style.transform = "";
      });
      dirty = false;
    }

    function render() {
      var run = autoOn();
      items.forEach(function (it, k) {
        var on = acc && k === open;
        it.classList.toggle("is-open", on);
        if (acc) {
          rows[k].disabled = false;
          rows[k].setAttribute("aria-expanded", on ? "true" : "false");
          panels[k].setAttribute("aria-hidden", on ? "false" : "true");
        } else {
          // Desktop/Tablet: alle Karten offen, Titel sind keine Schalter
          rows[k].disabled = true;
          rows[k].removeAttribute("aria-expanded");
          panels[k].removeAttribute("aria-hidden");
        }
        if (threads[k]) threads[k].classList.toggle("is-run", on && run);
      });
    }

    function setMode() {
      acc = mqPhone.matches;
      root.classList.toggle("is-acc", acc);
      if (wake) wake();
      clearFills();
      restart();
      render();
    }

    rows.forEach(function (row, k) {
      row.addEventListener("click", function () {
        if (!acc) return;
        auto = false;                 // wer tippt, übernimmt
        clearFills();
        open = open === k ? -1 : k;
        render();
      });
    });

    // Liste im Bild? (Faden bleibt stehen, wenn weggescrollt oder Tab im Hintergrund)
    function inView() {
      if (document.hidden) return false;
      var r = list.getBoundingClientRect(), h = window.innerHeight || document.documentElement.clientHeight;
      if (!h) return true;
      return r.top < h * 0.85 && r.bottom > h * 0.15;
    }
    function setVis(v) {
      if (v === vis) return;
      if (!v) spent += now() - t0;
      vis = v;
      if (v) t0 = now();
    }

    function frame() {
      if (!autoOn()) { if (dirty) clearFills(); return; }
      setVis(inView());
      var t = spent + (vis ? now() - t0 : 0);
      var p = Math.min(1, t / DUR);
      var th = threads[open];
      if (th) {
        var fl = th.querySelector(".ph-fl"), tw = th.querySelector(".ph-tw");
        if (fl) fl.style.transform = "scaleY(" + p.toFixed(4) + ")";
        if (tw) tw.style.transform = "translateY(" + (p * 100).toFixed(2) + "%)";
        dirty = true;
      }
      if (vis && t >= DUR + 150) {
        clearFills();
        restart();
        open = (open + 1) % items.length;
        render();
      }
    }
    /* Einbau: Schleife läuft nur, wenn der Faden wächst und die Sektion im Bild ist */
    var near = true;
    function loop() {
      frame();
      loopId = near && autoOn() ? raf(loop) : 0;
    }
    function wake() { if (!loopId) loopId = raf(loop); }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) {
        near = e[e.length - 1].isIntersecting;
        root.classList.toggle("is-off", !near);
        if (near) wake();
      }).observe(root);
    }

    // ---------- Licht folgt Maus / Finger ----------
    var pt = null, pending = 0;
    function local(el, x, y) {
      var r = el.getBoundingClientRect();
      var k = (r.width / (el.offsetWidth || r.width || 1)) || 1;
      return { x: Math.round((x - r.left) / k), y: Math.round((y - r.top) / k) };
    }
    function paint() {
      pending = 0;
      if (!pt || !orb) return;
      var p = local(root, pt.x, pt.y);
      orb.style.left = p.x + "px";
      orb.style.top = Math.max(p.y, orb.offsetHeight * 0.58) + "px";   // nie über die Kante zum Hero
    }
    root.addEventListener("pointermove", function (e) {
      if (mqReduce.matches) return;
      pt = { x: e.clientX, y: e.clientY };
      var g = e.target && e.target.closest ? e.target.closest(acc ? ".ph-list" : ".ph-item") : null;
      if (g) {
        var p = local(g, e.clientX, e.clientY);
        g.style.setProperty("--mx", p.x + "px");
        g.style.setProperty("--my", p.y + "px");
      }
      if (!pending) pending = raf(paint);
    });
    root.addEventListener("pointerleave", function () {
      pt = null;
      if (orb) { orb.style.left = ""; orb.style.top = ""; }
    });

    // ---------- Start ----------
    var onChange = function (mq, fn) {
      if (mq.addEventListener) mq.addEventListener("change", fn); else if (mq.addListener) mq.addListener(fn);
    };
    onChange(mqPhone, setMode);
    onChange(mqReduce, function () { clearFills(); restart(); render(); wake(); });
    setMode();
    loop();
    setInterval(frame, 250);   // Rückfall, falls der Browser Frames drosselt
  }

  /* Beide Sonnenhälften (Hero + Philosophie) auf denselben Drehwinkel setzen */
  function syncSun() {
    Array.prototype.forEach.call(document.querySelectorAll(".ph-sonne .ph-gills"), function (g) {
      if (g.getAnimations) g.getAnimations().forEach(function (a) { a.startTime = 0; });
    });
  }

  function boot() {
    syncSun();
    Array.prototype.forEach.call(document.querySelectorAll(".ph-sec"), init);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
