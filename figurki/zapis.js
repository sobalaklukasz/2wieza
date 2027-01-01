'use strict';
/* Zapis, który się nie gubi. Podróż (fig_podroz) i Egzamin (fig_egz2, fig_egzd) mają obok zapisu ostatnią dobrą kopię, starszą o jedno miejsce: <klucz>_kopia.
   Zepsutego zapisu nic nie nadpisuje: najpierw naprawiamy pojedyncze pola (ksztalt, napraw), potem gra bierze kopię, a zepsuty odkłada pod <klucz>_zly. Gdy nie ma ani jednego, ani drugiego, gra pyta, czy zacząć od nowa (<klucz>_brak), i nigdy nie robi tego po cichu.
   Dwa miejsca powrotu w Podróży: PDR.nr po porażce, a PDR.tu = { nr, hp, ile, lad } po przerwie (zamknięta karta, odświeżenie, menu). tu to początek miejsca, w którym był mag, z życiem i monetami z tamtej chwili, więc wygranych aren nie gra się drugi raz i nic za nie nie wypada drugi raz.
   Ładuje się przed podroz.js, a z innych plików korzysta dopiero w trakcie gry. */
const Zapis = (() => {
  const KOPIA = '_kopia', ZLY = '_zly', BRAK = '_brak', PYTANIE = 'Zapis się zepsuł. Zacząć od nowa?', L = Array.isArray, ob = x => !!x && typeof x === 'object' && !L(x), lb = (x, a = 0, b = 1e9) => Number.isInteger(x) && x >= a && x <= b, licz_ = x => Number.isFinite(x) && x >= 0, zna = r => RUNY.includes(r), kop = x => JSON.parse(JSON.stringify(x));
  let nap = [], powod = '', cicho = ''; const znaki = {}, zgloszone = new Set(); // nap: co naprawiono w ostatnio czytanym zapisie; cicho: klucz, którego zapis dopiero próbujemy, więc niczego do niego nie piszemy

  /* ---------- pamięć telefonu ---------- */
  const zglos = t => { if (!zgloszone.has(t)) { zgloszone.add(t); Logi.blad(t, 'zapis'); } }; // każda rzecz raz na uruchomienie
  function pelno(k, v) { // nie ma miejsca: najpierw wyrzucamy zapisy dla autora, które czekają na wysłanie, i próbujemy jeszcze raz
    try { if (localStorage.getItem('fig_log_q') === null && localStorage.getItem('fig_log_a') === null) return false; Logi.zwolnij(); localStorage.removeItem('fig_log_q'); localStorage.removeItem('fig_log_a'); localStorage.setItem(k, v); return true; } catch (e) { return false; }
  }
  const usunSam = k => { try { localStorage.removeItem(k); } catch (e) {} }; // bez kopii; pamięć bywa wyłączona, wtedy nie ma czego usuwać
  function odloz(n, t) { // zepsuty zapis idzie na bok, a poprzedni taki o jedno miejsce dalej
    const s = store.get(n + ZLY); if (s === t) return true; if (s !== null) store.set(n + ZLY + '0', s); return store.set(n + ZLY, t);
  }
  const caly = t => { try { return ob(JSON.parse(t)); } catch (e) { return false; } };
  function odlozFinal(s, t) { // nowa Podróż zajmuje miejsce skończonej: skończona idzie na swoje (dalej.js), więc „Gram dalej” i Egzamin zostają
    const kon = /"koniec":(1|true)/; if (!s || !kon.test(s) || kon.test(t)) return; try { const o = JSON.parse(s); if (o.koniec && o.kr === 4 && !o.dal && store.set(Dalej.FINAL, s)) store.set('fig_egzamin', '1'); } catch (e) {}
  }
  function pisz(n, t, znak) { // znak: w jakim miejscu gry jest ten zapis; przy każdej zmianie miejsca poprzedni zapis zostaje kopią
    if (cicho === n) return true; if (znaki[n] !== znak) { const s = store.get(n); if (s && caly(s)) store.set(n + KOPIA, s); znaki[n] = znak; } if (store.get(n + BRAK)) usunSam(n + BRAK);
    if (n === 'fig_podroz') odlozFinal(store.get(n), t);
    const ok = store.set(n, t); if (!ok) zglos('nie zapisano ' + n + ', znaków ' + t.length); return ok;
  }

  /* ---------- czytanie ---------- */
  function proba(f, t, k) { nap = []; try { const s = f(t, k); if (s === null) powod ||= 'zły kształt'; return s === null ? null : { s, n: nap }; } catch (e) { powod = String(e && e.message || e); return null; } } // błąd to też odpowiedź: tego zapisu nie da się użyć
  function wez(t, f, k) { // t: tekst zapisu, k: tekst kopii, z której bierzemy pola, gdy w zapisie są popsute
    const a = proba(f, t, null); if (!a || !a.n.length || !k || !caly(k)) return a; return proba(f, t, JSON.parse(k)) || (proba(f, k, null) ? null : a); // popsute jest coś, czego nie wolno zgadywać (kraina): lepsza cała kopia
  }
  function czytaj(n, f) { // f(tekst, kopia): gotowy zapis, 0 = dobry, ale nie ma do czego wracać, null = nie da się go użyć
    const t = store.get(n), k = store.get(n + KOPIA), jest = t && t !== 'null'; if (!jest && !k) return null; powod = '';
    if (jest) { const a = wez(t, f, k); if (a) { if (a.n.length) zglos('naprawiony ' + n + ': ' + a.n.join()); return a.s || null; } }
    const z = k && proba(f, k, null), co = powod; if (jest) { if (!odloz(n, t)) return z && z.s || null; zglos(`zepsuty ${n}: ${co}; ${z ? 'jest kopia' : 'bez kopii'}; ${t.length}: ${t.slice(0, 90)}`); }
    if (z) { store.set(n, k); return z.s || null; } if (jest) { usunSam(n); store.set(n + BRAK, '1'); } return null;
  }
  async function start(n, f, wejdz, nowa) { // zapis da się przeczytać, ale gra może się na nim wywrócić: wtedy próbujemy bez miejsca przerwy, a potem kopii; zepsuty odkładamy dopiero, gdy któraś próba się uda
    const t = store.get(n), k = store.get(n + KOPIA); let zle = '';
    for (const [x, bez] of [[t, 0], [t, 1], [k, 0], [k, 1]]) {
      const a = x && wez(x, f, x === t ? k : null), s = a && a.s; if (!s || bez && !s.tu && !s.zd) continue; if (bez) { delete s.tu; delete s.zd; }
      cicho = n; try { await wejdz(s); if (tryb === 'gra' && S && !S.pokaz) { krok(.001); rysuj(); } } catch (e) { if (wczytuje) throw e; /* nie wczytały się obrazki krainy, zapis jest dobry */ zle ||= String(e && e.message || e); continue; } finally { cicho = ''; }
      if (zle) { odloz(n, t); zglos(`gra stanęła na ${n}: ${zle}; ${x === t ? 'od stołu' : 'kopia'}`); if (x === k) store.set(n, k); } zapisz(); return;
    }
    if (zle) zglos(`gra stanęła na ${n} i na kopii: ${zle}`); PDR = null; Egz.zamknij(); wybor(); pokazStart(); if (nowa) odNowa(n, nowa); // żadna próba się nie udała: zapis leży nietknięty
  }
  const odNowa = (n, f) => pytaj(() => { const t = store.get(n); if (t) odloz(n, t); usunSam(n + BRAK); f(); }, PYTANIE);
  async function podrozD() { // guzik „Podróż” w menu
    const n = 'fig_podroz', nowa = () => podroz(nowaPdr()), s = window.czytaj(); if (!s && [n, 'fig_kosci'].some(q => store.get(q + BRAK))) return odNowa(n, nowa); if (!s || s.koniec || !store.get(n) || store.get('fig_kosci') /* bardzo stary zapis pod innym kluczem */) return podroz(s); return start(n, (t, k) => { const s = odczyt(t, k); if (s) s.guz = 0; return s; }, podroz, nowa);
  }
  function egzamin() { const n = 'fig_egz2'; Egz.trwa(); if (store.get(n + BRAK)) odNowa(n, () => Egz.otworz()); else Egz.otworz(); } // guzik „Egzamin”

  /* ---------- gdzie wrócić po przerwie ---------- */
  function miejsce(wchodzi) { // wchodzi: mag właśnie wszedł na to miejsce
    if (!S || S.pokaz || !S.mapa) return; const m = S.mag, p = S.mapa[S.nr], q = S.mapa[S.nr - 1], stoi_ = o => !!o && !!(o.ognisko || o.kupiec), wyg = p.fale.length && PDR.zd === kluczM(p); if (m.pada || m.hp <= 0 || S.wygrana) { delete PDR.tu; if (!S.wygrana) delete PDR.zd; return; } // po porażce liczy się tylko PDR.nr
    if (!wchodzi && p.fale.length && p.stan === 'walka' && !wyg) return; // w środku walki nic się nie zmienia
    const t = wchodzi || /walka|zdobycz/.test(p.stan) ? p : p.stan === 'gotowe' ? stoi_(p) ? p : S.mapa[S.nr + 1] || p : stoi_(q) ? q : p; // od stołu i od kupca odchodzi się dopiero, wchodząc na następną arenę
    PDR.tu = { nr: t.nr, hp: m.hp, ile: S.ile + lezy(), lad: Srodek.lad(), zeb: zebraneTu() };
  }
  function zebraneTu() { // PDR.zeb razem z monetami, które jeszcze leżą, bo tu.ile też je liczy
    const z = { ...PDR.zeb }; for (const q of S.monety) if (!q.zab && q.zeb) z[q.zeb] = (z[q.zeb] || 0) + q.ile; if (!PDR.egz && !PDR.nk && !PDR.dal) for (const w of S.wrogowie) if (w.pada && !w.wydal && w.zam) { const k = kluczM(S.mapa[S.nr]); for (const n of w.zam) z[k] = (z[k] || 0) + n; } return z;
  }
  const lezy = () => S.monety.reduce((a, q) => a + (q.zab ? 0 : q.ile), 0) + S.wrogowie.reduce((a, w) => a + (w.pada && !w.wydal && w.zam ? w.zam.reduce((x, y) => x + y, 0) : 0), 0); // monety na ziemi i te, w które pokonani dopiero się zamieniają

  /* ---------- naprawa ---------- */
  function pole(s, k, n, ok, inne) { if (ok(s[n])) return; nap.push(n); s[n] = k && ok(k[n]) ? kop(k[n]) : inne; }
  function ksztalt(s, k) { // tyle, żeby przeróbki starszych zapisów się nie wywróciły; null: z tego nic nie będzie
    if (!ob(s)) return null; if (!ob(k)) k = null; const stary = !(s.wer > 4), e = 'egz' in s; if (e && !ksztaltE(s)) return null;
    if (stary && ob(s.kosci) && s.kosci.wer === 2) { nap.push('wer'); s.wer = 5; } if (stary && s.kr === undefined) s.kr = 0;
    if (!lb(s.kr, 0, 4) && !(e && krE(s, s.kr))) { if (k && lb(k.kr, 0, 4)) return null; const l = [...(L(s.ulO) ? s.ulO : []), ...(ob(s.skl) ? Object.keys(s.skl).map(Number) : [])].filter(q => lb(q, 0, 499)), w = max(1, ...l); nap.push('kr'); s.kr = floor(w / 100); s.nr = w % 100; delete s.tu; } // bez kopii: ostatni stół albo kupiec, przy którym był
    if (!lb(s.nr)) { nap.push('nr'); s.nr = k && k.kr === s.kr && lb(k.nr) ? k.nr : s.kr || e ? 0 : 1; }
    if (s.dal !== undefined && !e) { const d = s.dal, dk = ob(d) && caly(d.kop); if (!ob(d) || !lb(d.n, 6)) { nap.push('dal'); if (dk) return ksztalt(JSON.parse(d.kop), null); delete s.dal; s.kr = 4; s.nr = 0; s.koniec = 1; } else { if (!dk) { nap.push('dal.kop'); d.kop = JSON.stringify({ ...s, dal: undefined, tu: undefined, zd: undefined, koniec: 1 }); } if (typeof d.z !== 'string') { nap.push('dal.z'); d.z = Math.random().toString(36).slice(2); } if (!licz_(d.rek0)) d.rek0 = 0; } }
    if (s.koniec && s.koniec !== 1 && s.koniec !== true) { nap.push('koniec'); s.koniec = 0; } s.koniec = s.koniec ? 1 : 0; if (s.koniec) { delete s.tu; delete s.zd; }
    for (const [n, inne] of [['runy', []], ['r', [null, null, null]], ['m', [null, null, null]]]) pole(s, k, n, L, inne); for (const n of ['prz', 'ulO', 'dary', 'skrz', 'ksiega', 'kup', 'p']) if (s[n] !== undefined && !L(s[n])) { nap.push(n); if (k && L(k[n])) s[n] = kop(k[n]); else delete s[n]; } if (s.prz === undefined && !stary) s.prz = [];
    for (const n of ['mie', 'skl', 'kosci']) if (s[n] !== undefined && !ob(s[n]) || n === 'kosci' && !stary && !ob(s[n])) { if (n !== 'kosci' || !stary) nap.push(n); if (k && ob(k[n])) s[n] = kop(k[n]); else if (n === 'kosci') s[n] = null; else s[n] = {}; }
    const K = s.kosci; if (K && (K.wer === 2 || !stary || L(K.pol) && L(K.kub))) { if (K.wer !== 2) { nap.push('kosci.wer'); K.wer = 2; } const kk = k && ob(k.kosci) ? k.kosci : null; for (const n of ['kub', 'pol']) pole(K, kk, n, L, []); } return s;
  }
  const krE = (s, q) => lb(q, 0, 4) || s.egz.w === null && !s.egz.duo && lb(q, 100, 99 + KRAJE_N.length); // kraina Egzaminu: także nowe, od 100 (komisja.js)
  function ksztaltE(s) { // to samo dla Egzaminu; brakujący rzut komisji wypada z ziarna taki sam
    const E = s.egz; if (!ob(E) || !POST_[E.p] || !lb(E.f)) return false; if (E.w === undefined) E.w = null; if (E.w !== null && !WYZWANIA[E.w]) return false; const co = (n, ok, inne) => { if (!ok(E[n])) { nap.push('egz.' + n); E[n] = inne; } };
    co('z', q => typeof q === 'string' && q, Math.random().toString(36).slice(2)); for (const n of ['ar', 'czas', 'zab', 'zar', 'l']) co(n, licz_, 0); co('hp', q => q === null || q === undefined || Number.isFinite(q) && q > 0, null); co('ko', q => L(q) && q.length > 4 && q.every(i => lb(i, 0, 4)), [0, 1, 2, 3, 4]); co('kl', q => L(q) && q.every(a => L(a) && KLATWY[a[0]] && KLATWY[a[0]][a[1]]), L(E.kl) ? E.kl.filter(a => L(a) && KLATWY[a[0]] && KLATWY[a[0]][a[1]]) : []);
    if (!ob(E.pkt) || !['a', 'b', 'c'].every(n => licz_(E.pkt[n]))) { nap.push('egz.pkt'); const q = ob(E.pkt) ? E.pkt : {}; E.pkt = Object.fromEntries(['a', 'b', 'c'].map(n => [n, licz_(q[n]) ? q[n] : 0])); }
    if (E.w !== null) { if (!lb(s.kr, 0, 4)) s.kr = E.ko[min(2, E.f)]; return true; }
    const w = E.rz, dobry = ob(w) && L(w.sc) && L(w.wr) && w.wr.length > 0 && krE(s, w.kr) && [[w.bo, 4 + KRAJE_N.length], [w.ro, 5]].every(([l, n]) => L(l) && l.length && l.every(i => lb(i, 0, n))) && w.bo.every(i => Kom.bossTu(i, w.kr)) && w.wr.every((i, n) => { const q = L(w.sc[n]) ? w.sc[n][i] : w.sc[i]; return typeof q === 'string' && Kom.wolnoTu(goly(q), w.kr); });
    if (!caly(E.kop)) { nap.push('egz.kop'); E.kop = JSON.stringify({ ...s, nr: 0, egz: { ...E, kop: undefined, rz: undefined, hp: null } }); } if (!dobry) { nap.push('egz.rz'); const q = JSON.parse(E.kop); Kom.poziom(q); Object.assign(E, { rz: q.egz.rz, kl: q.egz.kl, prz: 0 }); s.kr = E.rz.kr; } if (s.kr !== E.rz.kr) { nap.push('kr'); s.kr = E.rz.kr; } return true;
  }
  function napraw(s, k) { // po przeróbkach: każde pole ma mieć sens, a czego nie da się uratować, to bierzemy z kopii albo ustawiamy najostrożniej
    if (!ob(k)) k = null; const E = s.egz, zn = zywiolyP(E ? E.p : 'kichot'), K = s.kosci, kK = k && ob(k.kosci) ? k.kosci : null, kolej = n => pole(s, k, n, licz_, 0), dl = s.runy.length || 7;
    if (!s.runy.length || !s.runy.every(zna)) { nap.push('runy'); s.runy = [...new Set([...s.runy.filter(zna), ...zn])].slice(0, dl); }
    const nowy = () => s.runy.find(r => !s.r.includes(r) && !s.m.includes(r)) || s.runy[0]; for (const n of ['r', 'm']) s[n] = [0, 1, 2].map(i => { const r = s[n][i]; if (r === null || r === undefined || zna(r)) return r || null; nap.push(n + i); return nowy(); }); // nieznany żywioł zamienia się w inny, ale swoją siłę zachowuje
    const M_ = E ? [] : KRAINY[s.kr].m, ma3 = !E && (s.kr > 2 || s.kr === 2 && max(s.nr, s.tu && s.tu.nr || 0) > 0), byl = E ? [] : KRAINY.slice(0, s.kr + 1).flatMap((q, i) => q.m.filter((p, j) => i < s.kr || j < s.nr)); pole(s, k, 'roz', q => lb(q, 1, 3), E || ma3 ? 3 : s.kr ? 2 : 1); pole(s, k, 'ob', q => lb(q, 0, 3), E ? 3 : max(0, ...byl.map(p => p.ob || 0)));
    s.mie = Object.fromEntries(Object.entries(s.mie).map(([g, v]) => { if (lb(v, 0, 2)) return [g, v]; nap.push('mie.' + g); const q = k && ob(k.mie) ? k.mie[g] : 0; return [g, lb(q, 0, 2) ? q : Number.isFinite(v) ? max(0, min(2, Math.round(v))) : 0]; }).filter(([g, v]) => v && /^([rmp][012]|s0)$/.test(g)));
    if (s.s !== undefined && !(L(s.s) && (s.s[0] === null || zna(s.s[0])))) { nap.push('s'); s.s = [k && L(k.s) && zna(k.s[0]) ? k.s[0] : null]; }
    const id = Kupcy.KUPCY.map(q => q.id); pole(s, k, 'kup', q => L(q) && q.length === id.length && id.every(i => q.includes(i)), L(s.kup) ? [...new Set([...s.kup.filter(i => id.includes(i)), ...Kupcy.losuj()])] : Kupcy.losuj()); for (const n of Object.keys(s.skl)) { const q = s.skl[n]; if (!ob(q) || !id.includes(q.id) || !L(q.pol) || !licz_(q.gry)) { nap.push('skl.' + n); delete s.skl[n]; } else { for (const x of ['bank', 'dar']) if (q[x] !== undefined && !licz_(q[x])) q[x] = 0; if (q.ma !== undefined && !(ob(q.ma) && Object.values(q.ma).every(v => RZECZY[v]))) delete q.ma; } } // sklep bez stanu otworzy się od nowa
    if (s.ile === null && ob(s.tu) && licz_(s.tu.ile)) { nap.push('ile'); s.ile = s.tu.ile; } for (const n of ['ile', 'zet', 'por', 'guz']) kolej(n);
    if (s.kre !== undefined && !licz_(s.kre)) s.kre = 0; for (const n of ['dok', 'zeb']) if (s[n] !== undefined) s[n] = ob(s[n]) ? Object.fromEntries(Object.entries(s[n]).filter(([q, v]) => licz_(v) && (n === 'zeb' || STATY[q]))) : {}; // statystyki za monety i monety już zebrane z każdej areny
    { const l = []; for (const q of s.prz) if (RZECZY[q] && !l.some(x => GDZIE[x] === GDZIE[q])) l.push(q); else { nap.push('prz'); s.ile += 20; } s.prz = l; } s.ksiega = s.ksiega.filter(q => REAKCJE[q]); for (const n of ['ulO', 'dary', 'skrz']) s[n] = s[n].filter(Number.isFinite);
    pole(K, kK, 'n', lb, 0); pole(K, kK, 'z', q => typeof q === 'string' && !!q, Math.random().toString(36).slice(2)); for (const n of ['dn', 'uz']) if (K[n] !== undefined && !lb(K[n])) K[n] = 0; if (K.nau !== undefined && !ob(K.nau)) delete K.nau;
    K.pol = K.pol.map(x => { const d = L(x) && zna(x[0]); if (d && lb(x[1], 0, 2)) return x; nap.push('pol'); return [d ? x[0] : nowy(), L(x) && lb(x[1], 0, 2) ? x[1] : 0]; }); K.kub = K.kub.map(d => { if (ob(d) && L(d.f) && d.f.length === 6 && d.f.every(zna) && lb(d.g, 0, 5)) return d; nap.push('kub'); const o = ob(d) ? d : {}, q = Kosci.kosc(nowy(), Math.random, o.z ? 1 : 0, s.runy); if (L(o.f) && o.f.length === 6 && o.f.every(zna)) q.f = o.f; if (Number.isFinite(o.n)) q.n = o.n; return q; });
    if (s.lad !== undefined && !(licz_(s.lad) && s.lad <= 1)) delete s.lad; if (s.sr !== undefined && !zna(s.sr)) delete s.sr; const ile = E ? 5 : s.dal ? 7 : M_.length; if (s.nr >= ile) { nap.push('nr'); s.nr = E || s.dal ? 0 : M_.reduce((a, p, i) => p.zapis && !(s.tu && i > s.tu.nr) ? i : a, 0); }
    const t = s.tu; if (t !== undefined) { if (E || !ob(t) || !lb(t.nr, s.nr, ile - 1)) { nap.push('tu'); delete s.tu; } else { if (!(licz_(t.hp) && t.hp > 0)) { nap.push('tu.hp'); t.hp = 99; } if (!licz_(t.ile)) { nap.push('tu.ile'); t.ile = s.ile; } if (!(licz_(t.lad) && t.lad <= 1)) t.lad = 1; } } // 99: pełne życie
    if (s.zd !== undefined && s.zd !== (E ? 1000 + E.f * 100 : s.dal ? (s.dal.n - 1) * 100 : s.kr * 100) + (s.tu ? s.tu.nr : s.nr)) { nap.push('zd'); delete s.zd; } return s;
  }
  /* ---------- przenoszenie na inny telefon ---------- */
  const PRZENOS = /^fig_(?!(log|nk|test|miejsca|ster|glos|dzwiek|jezyk|muz|ratunek)(_|$)|\w*_(zly0?|brak)$)[a-z0-9_]{1,30}$/; // sam postęp: bez ustawień tego telefonu, zapisów dla autora i odłożonych zepsutych zapisów
  const suma = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193); return (h >>> 0).toString(16).padStart(8, '0'); }, moje = () => { const d = {}; try { for (const k of Object.keys(localStorage)) if (PRZENOS.test(k)) d[k] = localStorage.getItem(k); } catch (e) {} return d; };
  const przez = async (b, S_) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(S_)).arrayBuffer()), na64 = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); }, z64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function kod() { // cały postęp jako jeden tekst: WIZZZRD, 1 = ściśnięty albo 0 = zwykły (stary telefon), treść, suma kontrolna
    const t = JSON.stringify(moje()), b = new TextEncoder().encode(t), sc = typeof CompressionStream === 'function'; return `WIZZZRD${+sc}.${na64(sc ? await przez(b, new CompressionStream('gzip')) : b)}.${suma(t)}`;
  }
  async function zKodu(q) { // null: to nie jest cały zapis; '<' nie ma w żadnym prawdziwym zapisie, a cudzy tekst nie może wstawić niczego na stronę
    try {
      const w = q.length < 6e5 && /WIZZZRD([01])\.([\w-]+)\.([0-9a-f]{8})/.exec(q.replace(/\s+/g, '')); if (!w) return null; const b = z64(w[2]), t = new TextDecoder().decode(+w[1] ? await przez(b, new DecompressionStream('gzip')) : b); if (suma(t) !== w[3] || t.includes('<')) return null;
      const d = JSON.parse(t), l = ob(d) ? Object.entries(d) : []; return l.length && l.every(([k, v]) => PRZENOS.test(k) && typeof v === 'string') ? d : null;
    } catch (e) { return null; }
  }
  function wstaw(d) { // cały stary postęp znika, cały nowy wchodzi; gdy coś się nie zmieści, wraca stary
    const st = moje(); try { for (const k in st) localStorage.removeItem(k); for (const k in d) if (!store.set(k, d[k])) throw Error('brak miejsca'); return true; } catch (e) { for (const k in d) usunSam(k); for (const k in st) store.set(k, st[k]); zglos('nie przeniesiono zapisu'); return false; }
  }
  const trwaly = () => { try { if (!window.DEMO && store.get('fig_podroz') && !/firefox/i.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {}); } catch (e) {} }; // prosi przeglądarkę, żeby nie kasowała zapisu, gdy brakuje miejsca; Firefox pokazałby przy tym okienko, więc jego nie pytamy
  Object.assign(ANG, { [PYTANIE]: 'Your save broke. Start over?' });
  return { pelno, pisz, czytaj, start, odNowa, podroz: podrozD, egzamin, miejsce, lezy, kod, zKodu, wstaw, trwaly, jest: () => Object.keys(moje()).some(k => /^fig_(podroz|egz2|egzamin|rank2|podroz_final)$/.test(k)), ksztalt, napraw, KOPIA, ZLY, BRAK };
})();
