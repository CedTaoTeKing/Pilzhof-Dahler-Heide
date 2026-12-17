/* =========================================================
   Rezept-Seiten (/rezepte/…) · Vanilla JS, keine Abhängigkeiten
   - Menge umschalten: alle .rz-q[data-q] rechnen mit (Basis = 2 Steaks / 500 g)
     data-u: g | ml | EL (unter 1 EL wird auf TL umgerechnet)
     data-q-juice: Menge, wenn Rote-Bete-Saft statt Pulver gewählt ist
   - Rote Bete als Pulver oder Saft: blendet [data-beet] passend ein
   - Zutaten abhaken: streicht die Zeile durch
   Ohne JS bleibt alles lesbar (Standard: 2 Steaks, Pulver).
   ========================================================= */
(function () {
  'use strict';

  var root = document.querySelector('[data-rz]');
  if (!root) return;
  var size = 1, beet = 'powder';

  /* 0.5 → ½, 1.5 → 1½, 2 → 2 */
  function frac(v) {
    var whole = Math.floor(v + 1e-9), rest = v - whole;
    var f = Math.abs(rest - 0.5) < 0.01 ? '½' : Math.abs(rest - 0.25) < 0.01 ? '¼' : Math.abs(rest - 0.75) < 0.01 ? '¾' : '';
    if (!f && rest > 0.01) return String(Math.round(v * 10) / 10).replace('.', ',');
    return (whole || !f ? String(whole) : '') + f;
  }
  function fmt(q, u) {
    if (u === 'g') return q >= 1000 ? frac(q / 1000) + ' kg' : Math.round(q) + ' g';
    if (u === 'ml') return Math.round(q) + ' ml';
    if (u === 'EL') return q < 1 ? frac(q * 3) + ' TL' : frac(q) + ' EL';
    return frac(q) + ' ' + u;
  }

  function render() {
    root.querySelectorAll('.rz-q[data-q]').forEach(function (el) {
      var base = beet === 'juice' && el.dataset.qJuice ? el.dataset.qJuice : el.dataset.q;
      el.textContent = fmt(+base * size, el.dataset.u);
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
})();
