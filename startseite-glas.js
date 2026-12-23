/* Pilzhof Dahler Heide · Startseite „Glas“ – Vanilla JS, kein Framework
   Quelle: Design-Übergabe „startseite-glas.zip“. Für den Einbau angepasst:
   - Klassen mit Präfix sg-; Navigation + Menü liegen außerhalb des Hero (position: fixed)
   - Unterhalb des Hero wird das Glas dunkler (.sg-solid), damit es über hellen Sektionen lesbar bleibt
   - Offenes Menü sperrt das Scrollen der Seite; Menü-Links schließen es vor dem Sprung */
(function () {
  "use strict";
  var hp = document.getElementById("hp");
  var nav = document.querySelector(".sg-nav");
  var menu = document.getElementById("menu");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1 · Parallaxe: Bild folgt leicht der Maus (nur Maus, nicht Touch) */
  if (hp && !reduce && window.matchMedia("(pointer: fine)").matches) {
    hp.addEventListener("pointermove", function (e) {
      var r = hp.getBoundingClientRect();
      hp.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      hp.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    }, { passive: true });
    hp.addEventListener("pointerleave", function () {
      hp.style.setProperty("--px", "0");
      hp.style.setProperty("--py", "0");
    });
  }

  /* 2 · Navigation: Glasfeld gleitet unter den überfahrenen Punkt */
  var links = nav && nav.querySelector(".sg-links");
  var ind = links && links.querySelector(".sg-ind");
  if (links && ind) {
    var show = function (a) {
      ind.style.left = a.offsetLeft + "px";
      ind.style.width = a.offsetWidth + "px";
      ind.style.opacity = "1";
    };
    var hide = function () { ind.style.opacity = "0"; };
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("mouseenter", function () { show(a); });
      a.addEventListener("focus", function () { show(a); });
      a.addEventListener("blur", hide);
    });
    links.addEventListener("mouseleave", hide);
  }

  /* 3 · Glas wird dunkler, sobald der Hero unter der Navigation durch ist */
  if (nav && hp && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      nav.classList.toggle("sg-solid", !entries[0].isIntersecting);
    }, { rootMargin: "-96px 0px 0px 0px" }).observe(hp);
  }

  /* 4 · Menü (unter 1180 px) */
  var btn = nav && nav.querySelector(".sg-menu-btn");
  if (nav && btn && menu) {
    var label = btn.querySelector("span");
    var setMenu = function (open) {
      menu.classList.toggle("sg-open", open);
      nav.classList.toggle("sg-open", open);
      if (hp) hp.classList.toggle("sg-menu-open", open);
      document.documentElement.style.overflow = open ? "hidden" : "";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      if (open) menu.removeAttribute("inert"); else menu.setAttribute("inert", "");
      if (label) label.textContent = open ? "Schließen" : "Menü";
    };
    btn.addEventListener("click", function () { setMenu(!menu.classList.contains("sg-open")); });
    /* capture: erst schließen (Scroll-Sperre weg), dann springt script.js zur Sektion */
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }, true); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("sg-open")) { setMenu(false); btn.focus(); }
    });
    /* Menü schließen, wenn das Fenster breit genug für die Links wird */
    window.matchMedia("(min-width: 1181px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });
  }

  /* 5 · Markttag live (Zeitzone Europe/Berlin): Fr 7–13:30 Bielefeld, Sa 7–13 Paderborn & Detmold */
  var live = hp && hp.querySelector(".sg-live");
  var when = live && live.querySelector("[data-live]");
  var place = live && live.querySelector("[data-live-place]");
  if (live && when && window.Intl) {
    var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false });
    var tick = function () {
      var p = {};
      fmt.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      var dow = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[p.weekday];
      var min = (parseInt(p.hour, 10) % 24) * 60 + parseInt(p.minute, 10);
      var fr = " · Wochenmarkt Bielefeld", sa = " · Wochenmarkt Paderborn & Detmold";
      var text = "Freitag & Samstag", at = " · Wochenmarkt Bielefeld, Paderborn & Detmold", open = false;
      if (dow === 3) { text = "Morgen 7–13:30 Uhr"; at = fr; }
      else if (dow === 4 && min < 420) { text = "Heute ab 7 Uhr"; at = fr; }
      else if (dow === 4 && min < 810) { text = "Jetzt geöffnet"; at = fr; open = true; }
      else if (dow === 4) { text = "Morgen 7–13 Uhr"; at = sa; }
      else if (dow === 5 && min < 420) { text = "Heute ab 7 Uhr"; at = sa; }
      else if (dow === 5 && min < 780) { text = "Jetzt geöffnet"; at = sa; open = true; }
      if (place) place.textContent = at;
      when.textContent = text;
      live.classList.toggle("sg-open-now", open);
    };
    tick();
    setInterval(tick, 30000);
  }
})();
