/* Portal po Kolosie (autor, 2027-01-01: „po przejściu ostatniego bossa niech się pojawi jakiś portal, który teleportuje do mrocznego lasu, w którym jest ta Wieża, bo to nie ma sensu, że ona jest tu powtórzona”).
   Ostatnie miejsce świątyni (final w krainy.js) nie stoi już w świątyni. Gdy Kolos padnie, na jego arenie wyrasta portal; mag do niego wchodzi, wir zakrywa ekran i ta sama Podróż rusza od ostatniego miejsca, ale na kaflach lasu (PDR.las, krW).
   Kto zamknie grę po Kolosie, wraca od razu do lasu. Obrazki: portal.webp (kamienny łuk), wir_portal.webp (koło, które się kręci). */
const Portal = (() => {
  const H = 196, K = H / 620, SX = 258, SY = 585, OX = -10 * K, OZ = 318 * K, RX = 141 * K, RY = 196 * K, WEJ = .75, KON = 1.28, o1 = f => max(0, min(1, f)), gl = f => (f = o1(f), f * f * (3 - 2 * f));
  const ostatnie = P => !P.egz && !P.dal && !P.nk && !!KRAINY[P.kr]?.m[max(P.nr, P.tu && P.tu.nr >= P.nr ? P.tu.nr : 0)]?.final;
  const miejsca = P => KRAINY[P.kr].m.filter(q => !q.final || P.las); // w świątyni nie ma Wieży ani drogi do niej
  const tu = p => PDR && !PDR.egz && !PDR.dal && !PDR.nk && !PDR.las && !!KRAINY[PDR.kr].m[p.nr + 1]?.final;
  function otworz(p) { // tuż obok maga, żeby od razu było go widać, najchętniej nad nim
    const m = S.mag; let c = null; for (const r of [150, 130, 175, 110]) { for (const a of [-PI / 2, -1.1, -2.05, -.6, -2.55, 0, PI, .9, 2.2, PI / 2]) { const x = m.x + cos(a) * r, y = m.y + sin(a) * r; if (wolno(x, y, 46) && wPolanie(p, { x, y }) && wolno(x, y + 26, 20)) { c = { x, y }; break; } } if (c) break; } c ||= { ...p.sr };
    S.portal = { ...c, t: -1.5, we: 0, wir: 0 }; wczytajKraine(0).catch(() => {}); // las dociąga się, zanim mag wejdzie
  }
  function zMonetami() { for (const q of S.monety) { const mn = q.ile * (100 + max(-90, rz('mon'))) / 100 + (S.monU || 0); S.ile += floor(mn); S.zar = (S.zar || 0) + floor(mn); S.monU = mn - floor(mn); } S.monety = []; }
  async function przejdz(o) {
    zMonetami(); zapisz(); await podroz(PDR); if (!S || S.pokaz || !PDR?.las) return; const m = S.mag; m.t = 1; m.z = 0; m.niewid = 0; S.stoj = 1; S.portal = { x: m.x, y: m.y - 53 /* mag wyskakuje dokładnie tam, gdzie zaczyna się to miejsce: niżej mógłby utknąć w skale */, t: 9, we: 0, wir: o.wir, wy: .001 };
  }
  function krok(dt) {
    const o = S.portal, m = S.mag; if (!o) return; const q = o.t, chw = t => q < t && o.t >= t; o.t += dt; o.wir += dt * (1 + 5 * gl(o.we / .6));
    if (o.wy) { // las: wir maleje, mag wyskakuje, portal się zapada
      const b = o.wy, po = t => b < t && o.wy >= t; o.wy += dt; if (b < .95) { const f = o1((o.wy - .45) / .5); m.niewid = o1(f * 3); m.sk = .25 + .75 * gl(f); m.y = o.y + 3 + 50 * f; m.z = OZ * .5 * (1 - f) + 34 * sin(f * PI); }
      if (po(.45)) dzw('zryw'); if (po(.95)) { delete m.sk; delete m.niewid; m.z = 0; bujnij(m, 8); kurz(m.x, m.y, 1); dzw('stuk'); S.stoj = 0; } if (po(1.5)) dzw('gasnie'); if (po(1.9)) { dzw('bum', .5); kurz(o.x, o.y, 2.4); } if (o.wy > 2.7) S.portal = null; return;
    }
    if (chw(0)) { dzw('bum', .8); kurz(o.x, o.y, 3); trzes = 7; } if (q < .8 && o.t > 0 && random() < dt * 40) S.okruchy.push({ x: o.x + los(-60, 60), y: o.y + los(-6, 14), z: 4, vx: los(-50, 50), vy: los(-12, 20), vz: los(70, 190), o: 0, vo: los(-6, 6), r: los(2, 4.5), kol: random() < .5 ? '#6f6684' : '#4a5a3c', t: 0 });
    if (chw(.85)) { kurz(o.x, o.y, 2.2); trzes = 5; dzw('stuk', 1.3); } if (chw(1)) dzw('dar');
    if (o.t > 1.5 && !o.we && random() < dt * 5) S.okruchy.push({ x: o.x + los(-26, 26), y: o.y + 6, z: los(40, 130), vx: los(-45, 45), vy: los(5, 25), vz: los(10, 70), o: 0, vo: los(-4, 4), r: los(1.5, 2.8), kol: ['#7fe3a0', '#ffd76a', '#58c9d8'][floor(random() * 3)], t: 0 });
    if (!o.we) { if (o.t > 1.5 && !m.pada && tryb === 'gra' && !S.stoj && !S.koniec && hypot(m.x - o.x, (m.y - o.y - 8) * 1.3) < 56) { o.we = .001; o.m0 = [m.x, m.y]; S.stoj = 1; ster.x = ster.y = 0; palec = null; dzw('zryw'); dzw('wiatr'); } return; }
    o.we += dt; const f = gl(o.we / WEJ); m.x = o.m0[0] + (o.x + OX - o.m0[0]) * f; m.y = o.m0[1] + (o.y + 3 - o.m0[1]) * f; m.z = OZ * .6 * f + 16 * sin(f * PI); m.sk = 1 - .78 * f; m.niewid = 1 - o1((o.we - WEJ * .8) / (WEJ * .2)); m.nietyk = 0;
    if (o.we > KON && !o.ide) { o.ide = 1; przejdz(o); }
  }
  function wirRys(g, x, y, rx, ry, a) { const i = I.wir_portal; if (!i || rx < 1) return; g.save(); g.translate(x, y); g.scale(rx, ry); g.rotate(a); g.drawImage(i, -1, -1, 2, 2); g.restore(); }
  const ZNAKI = [[262, 42], [414, 130], [416, 342], [88, 336], [104, 135]]; // złote znaki na kamieniach, po kolei w prawo
  function zywe(o, otw) { // znaki zapalają się jeden po drugim, a iskry z powietrza spiralą wpadają do wiru
    const t = o.t - .5; if (!o.wy) ZNAKI.forEach(([x, y], i) => { const od = t - i * .12, blask = od < 0 ? 0 : max(1 - od / .5, otw > 0 ? .25 + .75 * max(0, sin(o.t * 2.4 - i * 1.257)) ** 4 : 0); if (blask > 0) poswiata((x - SX) * K, (y - SY) * K, 20 + 8 * blask, '#ffc23c', .9 * blask); });
    if (otw < .5) return; const ile = 16, p = 1 + 2.5 * gl(o.we / .5); for (let i = 0; i < ile; i++) { const f = ((o.wir * .32 * p + i * .618) % 1 + 1) % 1, R = (1 - f) ** 1.25 * 2, a = i * 2.4 + f * 5.2, al = min(1, f * 5) * min(1, (1 - f) * 6) * min(1, otw); if (al > .02) poswiata(OX + cos(a) * RX * R, -OZ + sin(a) * RY * R * .92, (2.4 + i % 3) * (1.5 - .6 * f), ['#7ff0b0', '#ffd76a', '#6fd8ff', '#c79bff'][i % 4], al); }
  }
  function rys(lista) {
    const o = S.portal; if (!o || o.t < 0 || !I.portal) return; const w = o.wy ? gl((o.wy - 1.9) / .7) : 1 - (1 - o1(o.t / .85)) ** 2, e = o.wy ? w : 1 - w /* ile portalu jest pod ziemią */, otw = o.wy ? 1 - gl((o.wy - 1.3) / .5) : o1((o.t - 1) / .22) * (1 + .22 * sin(o1((o.t - 1) / .5) * PI)), drz = e > 0 && e < 1 ? 1.6 * sin(o.t * 70) : 0;
    rysCien(o.x, o.y + 2, 0, 60 * (1 - e)); if (otw > 0) blaskP(o.x, o.y + 12, 130, '#5fe0a0', (.5 + .12 * sin(o.t * 2.6)) * min(1, otw), .5);
    lista.push([o.y, () => { g.save(); g.beginPath(); g.rect(o.x - 300, o.y - 600, 600, 600); g.ellipse(o.x, o.y - 2, 82, 15, 0, 0, 7); g.clip(); g.translate(o.x + drz, o.y + e * H * 1.02);
      if (otw > 0) { const t = 1 + .025 * sin(o.t * 3.1); g.save(); g.beginPath(); g.ellipse(OX, -OZ, RX, RY, 0, 0, 7); g.clip(); g.fillStyle = '#0b0f2a'; g.globalAlpha = min(1, otw * 1.5); g.fillRect(-RX * 2, -OZ - RY, RX * 4, RY * 2); wirRys(g, OX, -OZ, RX * 1.12 * otw * t, RY * 1.08 * otw * t, o.wir * 1.5); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .34 * min(1, otw); wirRys(g, OX, -OZ, RX * 1.5 * otw, RY * 1.45 * otw, o.wir * 2.6 + 1); g.restore(); g.globalAlpha = 1; poswiata(OX, -OZ, 30 + 5 * sin(o.t * 4), '#ffd98a', .55 * min(1, otw)); }
      g.drawImage(I.portal, -SX * K, -SY * K, I.portal.width * K, H); if (otw > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .16 * min(1, otw) * (1 + .4 * sin(o.t * 2.6)); g.drawImage(I.portal, -SX * K, -SY * K, I.portal.width * K, H); g.globalCompositeOperation = 'source-over'; } zywe(o, otw); g.restore(); g.globalAlpha = 1; }]);
  }
  function zaslona(w, h, tx, ty) { // wir rośnie z portalu na cały ekran, a w lesie maleje z powrotem do portalu
    const o = S && S.portal; if (!o || !(o.we || o.wy)) return; const f = o.wy ? 1 - gl(o.wy / .6) : gl((o.we - .4) / (KON - .58)); if (f <= 0) return; const R = hypot(w, h) * 1.25, cx = tx + o.x + OX, cy = ty + o.y - OZ, q = f * f; g.save(); g.globalAlpha = min(1, f * 6); if (f >= 1) { g.fillStyle = '#10233f'; g.fillRect(0, 0, w, h); } wirRys(g, cx, cy, RX + (R - RX) * q, RY + (R - RY) * q, o.wir * 1.5); g.restore();
  }
  const droga = () => S.portal && !S.portal.wy && S.portal.t > 1.5 && !S.portal.we ? { x: S.portal.x + (S.mag.x > S.portal.x ? -66 : 66), y: S.portal.y + 22 } : null; // tu siada szop i podskakuje
  return { ostatnie, miejsca, tu, otworz, krok, rys, zaslona, droga };
})();
