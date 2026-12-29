// Bot do gry we dwóch: chodzi, walczy, podnosi leżącego i klika ekrany Egzaminu w prawdziwym czasie (dwa_boty.mjs wstrzykuje go do obu ramek po cala_podroz.js).
// window.BD: on (działa), n (ile razy szybciej), niesm (życie nie spada do zera), popraw (co kliknąć po oblanym: 'popraw' albo 'dosc'), rz (szansa na przerzut komisji)
window.BD = { on: 0, n: 1, niesm: 0, slabi: 1, popraw: 'popraw', rz: .5, slepy: .2, log: [], i: 0, dr: null, licz: {}, stoj: 0 };
(() => {
  const B = window.BD, bfs = c => { const K = B.dlugo > 900 ? 17 + Math.random() * 14 : 28, m = S.mag, q = [[0, 0]], z = new Map([['0,0', null]]); let naj = [0, 0], nd = 1e9; for (let i = 0; i < q.length && i < 2600; i++) { const [a, b] = q[i], d = Math.hypot(m.x + a * K - c.x, m.y + b * K - c.y); if (d < nd) { nd = d; naj = q[i]; if (d < K) break; } for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = [a + e, b + f], k = n.join(); if (z.has(k) || !wolno(m.x + n[0] * K, m.y + n[1] * K)) continue; z.set(k, q[i]); q.push(n); } } const r = []; for (let n = naj; n; n = z.get(n.join())) r.unshift({ x: m.x + n[0] * K, y: m.y + n[1] * K }); return r; };
  const idz = c => { const m = S.mag; if (!B.dr || B.i % 25 === 0) B.dr = bfs(c); const d = B.dr; while (d.length > 1 && Math.hypot(d[0].x - m.x, d[0].y - m.y) < 16) d.shift(); const n = d[0] || c, x = n.x - m.x, y = n.y - m.y, h = Math.hypot(x, y); ster.x = h > 5 ? x / h : 0; ster.y = h > 5 ? y / h : 0; };
  function walcz(p) {
    const m = S.mag, wr = S.wrogowie.filter(w => !w.pada && !w.ukr), D = Duo.druh; if (B.i % 20 === 0 && wr.length) srodekBot(); if (D && D.pada && D.jest) { B.licz.ide = (B.licz.ide || 0) + 1; if (odl(m, D) > 40) return idz(D); ster.x = ster.y = 0; return; }
    if (B.i % 6) return; const sl = Math.random() < B.slepy; let nb = -1e9, best = [0, 0];
    for (let q = 0; q <= 16; q++) { const a = q / 16 * 2 * Math.PI, l = q === 16 ? 0 : 55, X = m.x + Math.cos(a) * l, Y = m.y + Math.sin(a) * l * .85; if (l && !(wolno(X, Y) && wolno((X + m.x) / 2, (Y + m.y) / 2))) continue; let o = -Math.hypot(X - p.sr.x, (Y - p.sr.y) * 1.7) * .25; const nb0 = wr.reduce((a, w) => Math.min(a, odl(w, { x: X, y: Y })), 999); if (wr.length && nb0 > 230) o -= (nb0 - 230) * .8; for (const w of wr) { const d = Math.hypot(X - w.x, (Y - w.y) * 1.7) - w.r - m.r; o -= d < 90 ? (90 - d) * 1.6 : 0; }
      if (!sl) for (const k of S.kulki) for (const s of [.15, .3, .45]) { const d = Math.hypot(X - k.x - k.vx * s, (Y - k.y - k.vy * s) * 1.7); o -= d < 48 ? (48 - d) * 2.5 : 0; } if (!sl) for (const k of S.kregi) { if (k.typ === 'uwaga') { const d = Math.hypot(X - k.x, (Y - k.y) * 1.7); o -= d < k.r + 26 ? 400 - d : 0; } if (k.typ === 'pas') { const x = X - k.x, y = Y - k.y, q = x * Math.cos(k.kat) + y * Math.sin(k.kat), e = Math.abs(x * Math.sin(k.kat) - y * Math.cos(k.kat)); if (q > -10 && q < k.dl + 20 && e < k.szer + 26) o -= 400 - e; } } if (o > nb) { nb = o; best = l ? [Math.cos(a), Math.sin(a)] : [0, 0]; } } ster.x = best[0]; ster.y = best[1]; B.dr = null;
  }
  function ruch() {
    B.i++; const gdzie = S.nr + S.mapa[S.nr].stan; B.dlugo = gdzie === B.gdzie && S.mapa[S.nr].stan !== 'walka' ? B.dlugo + 1 : 0; B.gdzie = gdzie; if (B.stoj || S.stoj || S.mag.pada || S.koniec) { ster.x = ster.y = 0; return; } const p = S.mapa[S.nr], m = S.mag, t = Zdobycz.trwa() && S.zdob.l.every(q => q.kon) && S.zdob.l.reduce((a, q) => odl(q.G, m) < odl(a.G, m) ? q : a).G, rz_ = t || S.rzeczy.find(o => (o.runa || o.dar && !o.wziety) && o.krag === undefined && !o.lot && (!o.p || o.p === p));
    if (B.slabi !== 1 && !Duo.gosc) for (const w of S.wrogowie) if (!w.osl) { w.osl = 1; w.hp *= B.slabi; }
    if (rz_) idz(rz_); else if (p.fale.length && (p.stan === 'walka' || p.stan === 'zdobycz')) walcz(p); else idz(p.stan === 'walka' && S.ogn && S.ogn.p === p ? S.ogn : p.stan === 'czeka' ? p.we : S.rzeczy.find(o => o.sklep && !o.bylBot && o.p === p) || p.sr);
    for (const o of S.rzeczy) if (o.sklep && Math.hypot(o.x - m.x, o.y - m.y) < 70) o.bylBot = 1; if (B.niesm && !m.pada) m.hp = Math.max(m.hp, m.max - 1);
  }
  let ost = 0, stan0 = ''; const log = t => { B.log.push(Math.round(performance.now() / 1000) + 's ' + t); };
  function ekrany() { // klika to, co kliknąłby gracz; najwyżej raz na 0,7 s
    const e = $('egz'), k = e.className.replace('e_', ''), g = e.querySelector('.glowny'), t = performance.now(); if (t - ost < 700 / Math.max(1, B.n / 2)) return; ost = t;
    if (k === 'rzut' && g && !g.disabled) { if (!PDR.egz.prz && Math.random() < B.rz) { const l = [...e.querySelectorAll('.kosc')]; l[Math.floor(Math.random() * l.length)].click(); if (e.querySelector('[data-a=przerzuc]')) { log('przerzucam ' + PDR.egz.f); e.querySelector('[data-a=przerzuc]').click(); } } else g.click(); }
    else if (k === 'oblany') { log('oblany f' + PDR.egz.f + ' -> ' + B.popraw); const b = e.querySelector(`[data-a=${B.popraw}]`); if (b && !b.disabled) b.click(); }
  }
  function petlaB() {
    requestAnimationFrame(petlaB); if (!B.on || pauza || wczytuje) return; const s = tryb + ($('egz').hidden ? '' : $('egz').className) + (S && S.mapa && S.mapa[S.nr] ? S.nr + S.mapa[S.nr].stan : '') + (S && S.mag && S.mag.pada ? ' LEZY' : ''); if (s !== stan0) { stan0 = s; log(s + (PDR && PDR.egz ? ' f' + PDR.egz.f + ' hp' + (S && S.mag ? S.mag.hp : '') + ' zl' + (S ? S.ile : '') : '')); }
    if (!$('egz').hidden) return ekrany(); if (!$('start').hidden) return; if (tryb === 'stolik') return stolikBot(1, B.log); if (tryb === 'kram') return kramBot(6, 1, B.log); if (tryb !== 'gra') return;
    ruch(); for (let q = 1; q < B.n && tryb === 'gra' && $('egz').hidden; q++) { Duo.tik(1 / 60); krok(1 / 60); if (tryb === 'gra') ruch(); }
  }
  requestAnimationFrame(petlaB);
})();
