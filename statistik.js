/* Klick-Auswertung für Umami (cookielos). Das Umami-Skript selbst steht im <head> jeder Seite
   und zählt nur auf pilzhof-dahlerheide.de, nicht lokal. Hier wird festgelegt, welche Klicks
   zusätzlich gezählt werden. Ohne Umami (blockiert, abgeschaltet) passiert nichts. */
(function () {
  "use strict";

  function zaehle(name, daten) {
    try { if (window.umami && window.umami.track) window.umami.track(name, daten); } catch (e) {}
  }
  function text(el) { return (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60); }
  function bereich(el) {
    var s = el.closest("section[id]");
    if (s) return s.id;
    return el.closest("footer") ? "footer" : el.closest("header,nav") ? "menü" : "seite";
  }

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest("a[href],[data-tab]");
    if (!el) return;
    if (el.hasAttribute("data-tab")) return zaehle("Pilz angesehen", { pilz: el.getAttribute("data-tab") });
    if (el.hasAttribute("data-goto")) return zaehle("Pilz angesehen", { pilz: el.getAttribute("data-goto") });

    var h = el.href, ort = { bereich: bereich(el) };
    if (/^https:\/\/wa\.me\//.test(h)) zaehle("WhatsApp", ort);
    else if (/^tel:/.test(h)) zaehle("Anruf", ort);
    else if (/^mailto:/.test(h)) zaehle("E-Mail", ort);
    else if (/google\.[a-z]+\/maps/.test(h)) {
      var ziel = "";
      try { ziel = new URL(h).searchParams.get("destination") || ""; } catch (x) {}
      zaehle("Route", { ziel: ziel });
    }
    else if (/instagram\.com/.test(h)) zaehle("Instagram", ort);
    else if (/babashrooms\.de/.test(h)) zaehle("Baba Shrooms", ort);
    else if (/\/rezepte\/[a-z]/.test(h) && el.pathname !== location.pathname) zaehle("Rezept geöffnet", { rezept: el.pathname.replace(/^\/rezepte\/|\.html$/g, "") });
  }, true);

  /* Wie weit wird gescrollt? Jede Sektion der Startseite zählt höchstens einmal pro Aufruf */
  var sektionen = document.querySelectorAll("main section[id]");
  if (sektionen.length > 3 && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        io.unobserve(x.target);
        zaehle("Sektion gesehen", { sektion: x.target.id });
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    window.addEventListener("load", function () { sektionen.forEach(function (s) { io.observe(s); }); });
  }

  /* Datenschutzseite: Zählung in diesem Browser aus- und einschalten (Umami liest "umami.disabled") */
  var knopf = document.querySelector("[data-statistik-schalter]");
  if (knopf) {
    var status = document.querySelector("[data-statistik-status]");
    var aus = function () { try { return !!localStorage.getItem("umami.disabled"); } catch (e) { return false; } };
    var zeige = function () {
      knopf.textContent = aus() ? "Zählung wieder erlauben" : "Meine Besuche nicht zählen";
      status.textContent = aus() ? "Deine Besuche werden in diesem Browser nicht gezählt." : "Deine Besuche werden derzeit anonym gezählt.";
    };
    knopf.hidden = false;
    knopf.addEventListener("click", function () {
      try { if (aus()) localStorage.removeItem("umami.disabled"); else localStorage.setItem("umami.disabled", "1"); } catch (e) {}
      zeige();
    });
    zeige();
  }
})();
