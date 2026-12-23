/* Pilzhof Dahler Heide · Feiertage (NRW) – an diesen Tagen fällt der Wochenmarkt aus.
   Wird automatisch für jedes Jahr berechnet. Genutzt von startseite-glas.js, wochenmarkt.js, pilze-ab-hof.js.
   Weitere marktfreie Tage (z. B. Urlaub) unten in EXTRA eintragen, Format 'JJJJ-MM-TT'. */
window.Markttage = (function () {
  'use strict';
  var EXTRA = [];
  var FIX = ['01-01', '05-01', '10-03', '11-01', '12-25', '12-26'];
  var DAY = 86400000;
  var fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' });

  function easter(y) { // Gaußsche Osterformel (gregorianisch)
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    var g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1);
  }
  /* Datum in n Tagen (Berliner Kalender), als UTC-Mitternacht */
  function dateIn(n) {
    var p = {};
    fmt.formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return new Date(Date.UTC(p.year, p.month - 1, p.day) + n * DAY);
  }
  function closedIn(n) {
    var d = dateIn(n), iso = d.toISOString().slice(0, 10);
    if (FIX.indexOf(iso.slice(5)) > -1 || EXTRA.indexOf(iso) > -1) return true;
    var off = Math.round((d.getTime() - easter(d.getUTCFullYear())) / DAY);
    return [-2, 1, 39, 50, 60].indexOf(off) > -1; // Karfreitag, Ostermontag, Himmelfahrt, Pfingstmontag, Fronleichnam
  }
  return { dateIn: dateIn, closedIn: closedIn };
})();
