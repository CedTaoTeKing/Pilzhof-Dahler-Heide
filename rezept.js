/* =========================================================
   Rezept-Seiten (/rezepte/…) · Vanilla JS, keine Abhängigkeiten
   1) Menge umschalten: alle .rz-q[data-q] rechnen mit (Faktor aus name="rz-size")
      data-q2 = obere Grenze einer Spanne (10–12), data-pre = Vorsilbe ("ca. ")
      data-u: g (ab 1000 → kg) | ml | EL (unter 1 → TL) | beliebiges Wort | leer
      data-q-juice: Menge, wenn Rote-Bete-Saft statt Pulver gewählt ist
   2) Rote Bete als Pulver oder Saft: blendet [data-beet] passend ein
   3) Zutaten abhaken: streicht die Zeile durch
   4) Übersicht /rezepte: Kategorie-Filter [data-rk-filter] blendet .rk[data-cat] ein/aus
   Ohne JS bleibt alles lesbar (Standardmenge, alle Rezepte sichtbar).
   ========================================================= */
(function () {
  'use strict';

  var root = document.querySelector('[data-rz]');
  if (!root) return;
  var size = 1, beet = 'powder';

  /* 0.5 → ½, 1.5 → 1½, 2 → 2, 2.3 → 2,3 */
  function frac(v) {
    var whole = Math.floor(v + 1e-9), rest = v - whole;
    var f = Math.abs(rest - 0.5) < 0.01 ? '½' : Math.abs(rest - 0.25) < 0.01 ? '¼' : Math.abs(rest - 0.75) < 0.01 ? '¾' : '';
    if (!f && rest > 0.01) return String(Math.round(v * 10) / 10).replace('.', ',');
    return (whole || !f ? String(whole) : '') + f;
  }
  function round5(v) { return v >= 20 ? Math.round(v / 5) * 5 : Math.round(v); }
  function amount(a, b, u) {
    var top = b || a, unit = u || '', f = frac;
    if (u === 'g' && top >= 1000) { unit = 'kg'; f = function (v) { return String(Math.round(v / 10) / 100).replace('.', ','); }; }
    else if (u === 'g' || u === 'ml') f = function (v) { return String(round5(v)); };
    else if (u === 'EL' && top < 1) { unit = 'TL'; f = function (v) { return frac(v * 3); }; }
    return (b ? f(a) + '–' + f(b) : f(a)) + (unit ? ' ' + unit : '');
  }

  function render() {
    root.querySelectorAll('.rz-q[data-q]').forEach(function (el) {
      var d = el.dataset, base = beet === 'juice' && d.qJuice ? d.qJuice : d.q;
      el.textContent = (d.pre || '') + amount(+base * size, d.q2 ? +d.q2 * size : 0, d.u);
    });
    root.querySelectorAll('[data-glas]').forEach(function (el) {
      var n = +el.dataset.glas * size;
      el.textContent = frac(n) + (n === 1 ? ' Schnapsglas' : ' Schnapsgläser');
    });
    root.querySelectorAll('[data-beet]').forEach(function (li) { li.hidden = li.dataset.beet !== beet; });
  }

  root.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'rz-size') size = +t.value;
    else if (t.name === 'rz-beet') beet = t.value;
    else if (t.type === 'checkbox') { t.closest('li').classList.toggle('done', t.checked); return; }
    render();
  });
  render();

  /* Beim Drucken alle Zutatengruppen aufklappen */
  window.addEventListener('beforeprint', function () {
    root.querySelectorAll('.rz-fold').forEach(function (d) { d.open = true; });
  });
})();

(function () {
  'use strict';

  var bar = document.querySelector('[data-rk-filter]');
  if (!bar) return;
  var cards = document.querySelectorAll('.rk[data-cat]');
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-f]');
    if (!b) return;
    bar.querySelectorAll('button[data-f]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    cards.forEach(function (c) { c.hidden = b.dataset.f !== 'alle' && c.dataset.cat !== b.dataset.f; });
  });
})();
