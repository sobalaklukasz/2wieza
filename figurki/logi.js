'use strict';
/* Zapisy z gry (autor, 2026-12-29: „żebyś mógł widzieć, jak gracz gra”): po każdej arenie, stole i kupcu jeden krótki zapis leci do bazy Firebase.
   Bez imion, wpisanych tekstów i adresów: gracz to 12 losowych znaków z pierwszego uruchomienia i tylko kto zna ten kod, przeczyta jego zapisy (na stronie testowej widać go w Opcjach). Opis pól i reguły bazy: robocze/LOGI.md, robocze/firebase/reguly.json, czytnik: robocze/logi.py.
   Wysyła tylko prawdziwa strona (*.github.io) u człowieka: nigdy testy bez okna, przeglądarka sterowana skryptem, plik z dysku ani adres z ?nolog. Próba na udawanej bazie: ?logtest=PORT na localhost.
   Zapis czeka w telefonie (fig_log_q), aż baza go przyjmie, więc brak internetu ani reguł niczego nie gubi. Nic tutaj nie losuje z gry i nie zmienia jej zasad, a każdy błąd jest po cichu pomijany.
   Reszta gry woła: start, bieg, wstep, krok, klatka, cios, stol, kram, licz, koniec, lacze. */
const Logi = (() => {
  const BAZA = 'https://wizzzrd-307f0-default-rtdb.europe-west1.firebasedatabase.app/fig', NAJ = 400, NAJ_B = 600000, TEKST = 2900; // ile zapisów i ile znaków może czekać, żeby zostało miejsce na zapis gry
  const h = location.hostname, lt = /[?&]logtest=(\d+)/.exec(location.search), U = lt && /^(localhost|127\.0\.0\.1)$/.test(h) ? `http://127.0.0.1:${lt[1]}/fig` : /\.github\.io$/.test(h) && !navigator.webdriver && !/Headless/.test(navigator.userAgent) && !/[?&]nolog/.test(location.search) ? BAZA : '';
  const WER = lt || /^\/2wieza\//.test(location.pathname) ? 't1' : 'v1', NR = WYDANIE; // t1: strona testowa, v1: wydana
  if (!U) { const n = () => {}; return { on: 0, kod: () => '', start: n, bieg: n, wstep: n, krok: n, klatka: n, cios: n, stol: n, kram: n, licz: n, koniec: n, lacze: n, blad: n, zwolnij: n }; }

  /* ---------- pamięć i wysyłanie ---------- */
  const daj = k => { try { return localStorage.getItem('fig_log_' + k); } catch (e) { return null; } }, zap = (k, v) => { try { v === null ? localStorage.removeItem('fig_log_' + k) : localStorage.setItem('fig_log_' + k, v); return 1; } catch (e) { return 0; } }, czyt = k => { try { return JSON.parse(daj(k) || 'null'); } catch (e) { return null; } };
  const id = n => { const a = new Uint8Array(n * 2); crypto.getRandomValues(a); let s = ''; for (const b of a) if (b < 252 && s.length < n) s += 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]; return s.padEnd(n, '0'); };
  const teraz = () => Math.floor(Date.now() / 1000), r1 = x => Math.round(x * 10) / 10, J = x => { const s = JSON.stringify(x); return s.length > TEKST ? s.slice(0, TEKST) : s; };
  let P = daj('p'), pierwszy = 0; if (!/^[a-z0-9]{12}$/.test(P || '')) { P = id(12); pierwszy = 1; zap('p', P); zap('od', teraz()); } const SES = id(8);
  let Q = czyt('q'), nr = 0, zajete = 0, czekaj = 0; if (!Array.isArray(Q)) Q = [];
  const pilnuj = () => { while (Q.length > NAJ) Q.shift(); let s = JSON.stringify(Q); while (s.length > NAJ_B && Q.length) { Q.splice(0, 20); s = JSON.stringify(Q); } zap('q', s); };
  const pola = o => { for (const k in o) if (o[k] === undefined || o[k] === null || o[k] === '' || typeof o[k] === 'number' && !isFinite(o[k])) delete o[k]; else if (typeof o[k] === 'string' && o[k].length > 3000) o[k] = o[k].slice(0, 3000); return o; };
  const opis = o => pola({ p: P, s: SES, n: ++nr, at: teraz(), v: NR, ...o });
  const wNk = () => { try { return !!(PDR && PDR.nk) || !!$('nowe_kr'); } catch (e) { return false; } }; // nowe krainy (nowekr.js) to próba: nic z nich się nie zapisuje
  function dodaj(o) { if (wNk()) return; Q.push(opis(o)); pilnuj(); wyslij(); }
  const post = (o, zywy) => fetch(`${U}/${WER}/gracz/${o.p || P}.json?print=silent`, { method: 'POST', body: JSON.stringify({ ...o, t: { '.sv': 'timestamp' } }), keepalive: !!zywy }); // zwykły tekst, żeby przeglądarka nie pytała najpierw serwera o zgodę
  const wyjmij = q => { const i = Q.indexOf(q); if (i >= 0) { Q.splice(i, 1); pilnuj(); } };
  function wyslij() { // po jednym, od najstarszego; odrzucony przez reguły czeka minutę, bez internetu pół minuty
    if (zajete || !Q.length || Date.now() < czekaj) return; const q = Q[0]; zajete = 1;
    post(q).then(r => { zajete = 0; if (r.ok) { zap('ok', '1'); wyjmij(q); return wyslij(); } czekaj = Date.now() + 60000; if (daj('ok')) { q.k_ = (q.k_ || 0) + 1; Q.splice(Q.indexOf(q), 1); if (q.k_ < 5) Q.push(q); pilnuj(); } }).catch(() => { zajete = 0; czekaj = Date.now() + 30000; }); // próby liczą się dopiero, gdy baza przyjęła już coś z tego telefonu; przedtem po prostu nie ma reguł
  }

  const ua = navigator.userAgent, tel = /iPhone|iPad|iPod/.test(ua) || /Mac/.test(ua) && navigator.maxTouchPoints > 1 ? 'ios' : /Android/.test(ua) ? 'android' : 'pc';

  /* ---------- co jest teraz w grze ---------- */
  const tryb_ = () => PDR.egz ? PDR.egz.duo ? 'duo' : PDR.egz.w !== null && PDR.egz.w !== undefined ? 'wyzwanie' : 'egzamin' : PDR.dal ? 'dalej' : 'podroz';
  const zyw = g => { const q = PDR[g[0]][+g[1]]; return q ? q + ((PDR.mie[g] || 0) + 1) : 0; }, uklad = () => ({ rozdz: J([0, 1, 2].slice(0, PDR.roz).map(i => zyw('r' + i))), runy: J([0, 1, 2].slice(0, PDR.ob).map(i => zyw('m' + i))), comba: J([0, 1, 2].map(i => i < PDR.roz && reR(i) ? reR(i).id : 0)) }), polka = l => J(l.map(x => x[0] + (x[1] + 1)));
  const gdzie = () => ({ tryb: tryb_(), mag: PDR.egz ? PDR.egz.p : 'kichot', kr: krW(), egz: PDR.egz ? PDR.egz.f + 1 : undefined, dal: PDR.dal ? PDR.dal.n : undefined, test: PDR.test ? true : undefined }); // egz: który egzamin z rzędu, dal: która kraina bez końca
  const miejsce = () => S.mapa[S.nr] ? S.mapa[S.nr].nr : S.nr; // plansza potrafi zaczynać się od środka krainy, a S.nr liczy od jej początku
  const ekran = () => !$('start').hidden ? 'menu' : !$('egz').hidden ? 'egzamin' : !$('opcje').hidden ? 'opcje' : typeof tryb === 'string' ? tryb : '';

  /* ---------- arena: jeden zapis na walkę, a w nim co pół sekundy, gdzie jest mag ---------- */
  let A = null, B = null, Z = null, St = null, K = null, L = {}; // walka, bieg, kości na ziemi, stół, kupiec, liczniki przy stole i u kupca
  function zacznij(p) {
    const m = S.mag, l = {}; for (const k of p.fale.flat()) l[k] = (l[k] || 0) + 1; const u = Srodek.uklad();
    A = { S, p, t: 0, tz: 0, od: performance.now(), x: m.x, y: m.y, dr: 0, ru: 0, na: 0, tor: [], ci: [], fa: [], fala: -1, cz: [], got: 0, lad: Srodek.lad(), kl: 0, wol: 0, sza: 0, sumK: 0, hp: m.hp, mon: S.ile,
      o: { e: 'arena', ...gdzie(), nr: p.nr, wyg: p.wyg || undefined, boss: p.boss ? true : undefined, fal: p.fale.length, wrogowie: J(l), hp0: m.hp, hpm: m.max, mon0: S.ile, por: PDR.por || undefined, ...uklad(), srod: u ? u.id : undefined, rzeczy: przedmioty.length ? J(przedmioty) : undefined, combo_m: J(Kosci.mozliwe()) } };
  }
  function zloz(wynik) { // zapis z tego, co już wiadomo; nie sięga do gry, bo po wyjściu do menu już jej nie ma
    const a = A; let tor = a.tor; while (tor.join(';').length > TEKST) tor = tor.filter((_, i) => !(i % 2)); // tor: s,x,y od środka areny,życie,ilu wrogów,jak daleko najbliższy
    return { ...a.o, wynik, czas: r1(a.tz), real: Math.round((performance.now() - a.od) / 1000), hp1: a.hp, mon1: a.mon, fala: a.fala, fale_t: J(a.fa), ciosy: J(a.ci), kto: a.kto, zost: a.zost, droga: Math.round(a.dr), ruch: a.t ? Math.round(100 * a.ru / a.t) : 0, czary: a.cz.length, czary_t: J(a.cz), czar_got: r1(a.got), fps: a.sumK ? Math.round(a.kl / a.sumK) : undefined, wolne: a.kl ? Math.round(100 * a.wol / a.kl) : undefined, szarp: a.sza || undefined, tor: tor.join(';') };
  }
  function koniecA(wynik) { if (!A) return; const o = zloz(wynik); A = null; zap('a', null); dodaj(o); }
  function krok(dt) { // na końcu każdego kroku gry
    if (A && (A.S !== S || !PDR)) koniecA('menu'); if (!PDR || !S || S.pokaz || PDR.okno) return; const p = S.mapa[S.nr], m = S.mag;
    if (A && A.p !== p) koniecA('wygrana');
    if (!A && p.stan === 'walka' && p.fale.length && !S.koniec && p.fala < p.fale.length) zacznij(p);
    if (A && dt > 0) {
      const a = A; a.t += dt; a.hp = m.hp; a.mon = S.ile; const d = Math.hypot(m.x - a.x, m.y - a.y); if (d < 80) a.dr += d; a.x = m.x; a.y = m.y; if (Math.hypot(ster.x, ster.y) > .2 || S.idz) a.ru += dt;
      let n = 0, bl = 1e9; for (const w of S.wrogowie) if (!w.pada && !w.kukla) { n++; const q = Math.hypot(w.x - m.x, w.y - m.y); if (q < bl) bl = q; } if (n) a.tz = a.t; if (p.fala !== a.fala) { a.fala = p.fala; a.fa.push(r1(a.t)); }
      if (a.o.srod) { const q = Srodek.lad(); if (a.lad >= 1 && q < .5) a.cz.push(r1(a.t)); else if (q >= 1 && n) a.got += dt; a.lad = q; } if (a.t >= a.tor.length * .5) a.tor.push([r1(a.t), Math.round(m.x - p.sr.x), Math.round(m.y - p.sr.y), m.hp, n, n ? Math.round(bl) : 0].join());
      if (S.koniec && !S.wygrana) { a.kto = S.zab || (S.bije && S.bije.k); a.zost = J(S.wrogowie.filter(w => !w.pada && !w.kukla).map(w => [w.k, Math.round(100 * w.hp / w.max)])); koniecA('smierc'); } else if (p.stan === 'zdobycz' || p.stan === 'gotowe') koniecA('wygrana');
    }
    const zd = S.zdob; if (zd && zd.p.zdob === 1 && (!Z || Z.zd !== zd)) Z = { zd, l: zd.l.map(o => o.d.f[o.d.g]), od: performance.now(), nr: zd.p.nr }; // z których kości gracz wybiera
    if (Z && Z.zd.p.zdob === 2) { const w = PDR.kosci.kub.slice(-Z.zd.ile); dodaj({ e: 'kosc', ...gdzie(), nr: Z.nr, zlota: Z.zd.zl ? true : undefined, dane: J(Z.l), wzieta: w.length ? w.map(d => d.f[d.g] + (d.z ? '*' : '')).join(' ') : undefined, sek: Math.round((performance.now() - Z.od) / 1000) }); Z = null; }
  }
  function klatka(ms) { if (A && ms > 0 && ms < 2000 && !document.hidden) { A.kl++; A.sumK += ms / 1000; if (ms > 34) A.wol++; if (ms > 100) A.sza++; } } // płynność prawdziwego ekranu
  function cios(ile, kula, duzy) { if (A && A.ci.length < 90) A.ci.push([r1(A.t), S.bije && S.bije.k || '?', ile, kula ? 'pocisk' : duzy ? 'pole' : 'dotyk']); }

  /* ---------- stół, kupiec, bieg ---------- */
  const licz = (co, x = 1) => { if (typeof x === 'number') L[co] = (L[co] || 0) + x; else (L[co] ||= []).push(...x); };
  function stol(wszedl, v) { // v: żywioły na półce
    if (wszedl) { L = {}; St = { od: performance.now(), o: { e: 'stol', ...gdzie(), nr: S.ogn && S.ogn.p ? S.ogn.p.nr : miejsce(), kosci: PDR.kosci.kub.length, polka0: polka(v), ...Object.fromEntries(Object.entries(uklad()).map(([k, x]) => [k + '0', x])) } }; return; } // pola z zerem: jak było przed stołem
    if (!St) return; const s = St; St = null; dodaj({ ...s.o, ...uklad(), polka: polka(v), combo_m: J(Kosci.mozliwe()), padlo: L.padlo ? J(L.padlo) : undefined, przerz: L.przerz || 0, lacz: L.lacz || 0, kow: L.kow, zamian: (L.wloz || 0) + (L.zamien || 0) + (L.odloz || 0), ksiega: L.ksiega, srod: (Srodek.uklad() || {}).id, sek: Math.round((performance.now() - s.od) / 1000) });
  }
  function kram(wszedl, st) {
    if (wszedl) { L = {}; K = { od: performance.now(), o: { e: 'kram', ...gdzie(), nr: miejsce(), kto: st.id, oferta: J(st.pol.filter(Boolean)), mon0: S.ile, zet0: PDR.zet || 0, gry0: st.gry } }; return; }
    if (!K) return; const k = K; K = null; dodaj({ ...k.o, mon1: S.ile, zet1: PDR.zet || 0, gier: k.o.gry0 - st.gry, kupil: L.kup ? J(L.kup) : undefined, rzeczy: J(przedmioty), sek: Math.round((performance.now() - k.od) / 1000) });
  }
  function bieg() { if (PDR.okno) return; B = performance.now(); Z = null; dodaj({ e: 'bieg', ...gdzie(), nr: PDR.tu ? PDR.tu.nr : PDR.nr, mon: PDR.ile, por: PDR.por || undefined, ...uklad(), polka: PDR.kosci ? polka(PDR.kosci.pol) : undefined, rzeczy: przedmioty.length ? J(przedmioty) : undefined }); }
  function wstep() { dodaj({ e: 'wstep', sek: Math.round((performance.now() - B) / 1000) }); } // ile minęło od „Podróż” do podniesienia ognia
  function koniec() { if (PDR) dodaj({ e: 'koniec', ...gdzie(), nr: miejsce(), wynik: S.wygrana ? 'wygrana' : 'smierc', kto: S.wygrana ? undefined : S.zab, mon: S.ile, zar: S.zar || undefined, sek: Math.round((performance.now() - B) / 1000) }); }

  const lacze = o => { const w = { e: 'lacze', tel, ...o }; dodaj(w); if (/^\d{4}$/.test(o.pokoj)) dodaj({ ...w, p: 'lacze000' + o.pokoj }); }; // jedna próba połączenia dwóch telefonów: czy wyszła i co działo się po kolei. Drugi raz pod kodem pokoju, żeby dało się położyć obok siebie zapisy obu telefonów, znając kod gracza tylko jednego (robocze/lacze.py)

  /* ---------- uruchomienie, ekrany, błędy ---------- */
  let E = {}, D = {}, ost = '', kiedy = performance.now(), bledy = 0, blad = ''; const widac = () => !document.hidden;
  function start() {
    const a = czyt('a'), pad = daj('h'), od = +daj('od') || teraz(), ile = (+daj('ile') || 0) + 1, s = czytaj(); zap('ile', ile); if (a) { zap('a', null); Q.push(a); }
    dodaj({ e: 'start', pierwszy: pierwszy ? true : undefined, ile, dni: Math.floor((teraz() - od) / 86400), ekran: innerWidth + 'x' + innerHeight, dpr: devicePixelRatio, tel, jezyk, ster: sterTyp, dzwiek: gra_dzw ? Math.round(glosnosc * 100) : 0, wczyt: r1(performance.now() / 1000), ...zSieci(), ukryta: bylaWTle || undefined, kr: s ? s.kr : undefined, nr: s ? s.nr : undefined, testy: pokazTesty() ? true : undefined, pad: pad || undefined }); // pad: poprzednim razem gra skończyła się bez pożegnania na tym ekranie
    ost = ekran(); setInterval(tyk, 1000); setInterval(wyslij, 5000);
  }
  function mierz() { const t = performance.now(); if (widac() && ost && !wNk()) E[ost] = (E[ost] || 0) + (t - kiedy) / 1000; kiedy = t; ost = ekran(); }
  let ty = 0; function tyk() { try { mierz(); if (A && (A.S !== S || !PDR)) koniecA('menu'); if (widac() && !(++ty % 4)) { zap('h', ost); if (A) zap('a', JSON.stringify(opisA())); } } catch (e) {} }
  const opisA = () => { const o = pola({ p: P, s: SES, n: 90000 + nr, at: teraz(), v: NR, ...zloz('urwana') }); return o; }; // walka w toku: gdy telefon zamknie stronę, zapis wyjdzie przy następnym uruchomieniu
  function znika() { mierz(); const s = {}; let i = 0; for (const k in E) { const v = Math.round(E[k]); if (v) { s[k] = v; i += v; } } E = {}; if (A) zap('a', JSON.stringify(opisA())); zap('h', null); if (i > 1 || bledy) { Q.push(opis({ e: 'wizyta', sek: i, ...zSieci(), ekrany: J(s), dotyki: J(D), na: ost, bledy: bledy || undefined, blad: blad || undefined })); D = {}; bledy = 0; blad = ''; pilnuj(); } if (!zajete) for (const q of Q.slice(0, 10)) post(q, 1).then(r => { if (r.ok) wyjmij(q); }).catch(() => {}); }
  document.addEventListener('visibilitychange', () => { try { if (document.hidden) znika(); else kiedy = performance.now(); } catch (e) {} });
  document.addEventListener('pointerdown', () => { if (ost) D[ost] = (D[ost] || 0) + 1; }, true);
  const zly = (t, g = '') => { try { t = String(t).replace(/https?:\S*\//g, '').slice(0, 280); if (!bledy++) { blad = t; } if (bledy < 4) dodaj({ e: 'blad', tekst: t, gdzie: g, na: ekran() }); } catch (e) {} };
  addEventListener('error', e => { if (e.message) zly(e.message, (e.filename || '').split('/').pop().split('?')[0] + ':' + e.lineno); }); addEventListener('unhandledrejection', e => zly(e.reason && (e.reason.stack || e.reason.message) || e.reason));

  const cicho = f => (...a) => { try { if (wNk()) { A = Z = St = K = null; return; } return f(...a); } catch (e) { if (lt) console.error('LOGI', e); } }; // zapisy nigdy nie mogą zepsuć gry
  return { on: 1, kod: () => WER === 't1' ? P : '', start: cicho(start), bieg: cicho(bieg), wstep: cicho(wstep), krok: cicho(krok), klatka: cicho(klatka), cios: cicho(cios), stol: cicho(stol), kram: cicho(kram), licz: cicho(licz), koniec: cicho(koniec), lacze: cicho(lacze), blad: cicho(zly), zwolnij: () => { Q.length = 0; } /* brakuje miejsca na zapis gry */, _: { get q() { return Q; }, znika, wyslij } };
})();
