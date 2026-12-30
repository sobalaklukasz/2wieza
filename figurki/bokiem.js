'use strict';
/* Telefon trzymany bokiem: cała gra stoi, a ekran zasłania szop śpiący na leżącym telefonie. Na komputerze i tablecie nic się nie dzieje.
   Gra stoi tak samo jak w schowanej karcie: przeglądarka nie dostaje wtedy żadnej klatki animacji, więc zatrzymują się walka, stół i gry u kupców. Drugi gracz widzi, że na mnie czeka.
   Ładuje się przed resztą gry, bo podmienia requestAnimationFrame i jako pierwszy słyszy dotknięcia. */
const Bokiem = (() => {
  const mq = matchMedia('(orientation:landscape) and (pointer:coarse)'), maly = Math.min(screen.width, screen.height) < 500 /* najmniejszy tablet ma 600 */, prosba = window.requestAnimationFrame.bind(window), odwolaj = window.cancelAnimationFrame.bind(window);
  const so = screen.orientation; // na starszych Androidach strona jest „pozioma” także wtedy, gdy klawiatura zabiera pół ekranu; położenie samego telefonu wie screen.orientation
  const stoja = new Map(), ruszyly = new Map(); let jest = false, nr = 0; const o = { get jest() { return jest; }, zmiana: null }; // stoja: klatki, które czekają na obrót; ruszyly: numer, który dostała gra → prawdziwy numer; zmiana: podpina gra.js
  window.requestAnimationFrame = f => { if (!jest) return prosba(f); stoja.set(--nr, f); return nr; };
  window.cancelAnimationFrame = n => { if (n < 0) { stoja.delete(n); odwolaj(ruszyly.get(n) || 0); ruszyly.delete(n); } else odwolaj(n); };
  function sprawdz() {
    const b = maly && mq.matches && !(so && /^portrait/.test(so.type)); if (b === jest) return; jest = b; const e = document.getElementById('bokiem'), i = e.querySelector('img'); if (b && !i.getAttribute('src')) i.src = i.dataset.src; e.hidden = !b; if (o.zmiana) o.zmiana();
    if (!b) { const l = [...stoja]; stoja.clear(); for (const [n, f] of l) ruszyly.set(n, prosba(t => { ruszyly.delete(n); f(t); })); }
  }
  for (const n of ['pointerdown', 'click', 'keydown']) addEventListener(n, e => { if (jest) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); // przez zasłonę nic nie działa, nawet „dotknij, by grać”
  mq.addEventListener('change', sprawdz); if (so && so.addEventListener) so.addEventListener('change', sprawdz); sprawdz(); return o;
})();
