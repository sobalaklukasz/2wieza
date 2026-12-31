'use strict';
/* Gra we dwoje na dwóch telefonach: łącze i nic więcej, o samej grze ten plik nic nie wie.
   Gospodarz zakłada pokój z czterocyfrowym kodem, gość go wpisuje, a potem telefony rozmawiają ze sobą prosto, przez WebRTC. Znajdują się przez skrzynki, potrzebne tylko przez pierwsze sekundy. Skrzynki są dwie i działają naraz, bo każda umie zawieść (autor, 2026-12-30: znajomy widział „Łączę…”, a potem „Brak internetu”); wystarczy jedna wspólna:
   - (wyłączone od v253, bo serwer zablokował wiadomości z gry) darmowe ntfy.sh: oba telefony słuchają tematu z kodem pokoju i niczego tam nie zostawiają (cache=no). Limity liczy na adres w internecie (30 słuchających naraz, 250 wiadomości dziennie), a w sieci komórkowej jeden adres dzieli wielu ludzi, więc odmawia też komuś, kto nic nie zużył;
   - baza gry w Firebase, pokoj/<kod>: liczba prób na adres nie ma tam znaczenia. Wiadomości zostają w niej tylko na czas łączenia, potem telefon kasuje swoje. Dopóki w bazie nie ma na to reguł (robocze/firebase/reguly.json), odmawia i nic się do niej nie wysyła.
   Rozmowa: gość „hello”, gospodarz „welcome” (albo „busy”, gdy ktoś już wchodzi), gość „offer”, gospodarz „answer”, obaj „cand” (adresy sieciowe, po kilka naraz), a kto rezygnuje przed połączeniem, mówi „bye”. Tak samo łączy się gra zrobiona w Godocie, sprawdzona na dwóch iPhone'ach.
   Stany: 'brak' → 'czeka' (gospodarz) → 'laczy' → 'gra'. Gdy gość rozmyśli się w trakcie łączenia, gospodarz wraca z 'laczy' do 'czeka' z tym samym kodem.
   Ramki w kanale: pierwsza litera mówi, co to jest: w cała wiadomość, n c k jej kawałki (pierwszy, środkowy, ostatni), p i o pytanie i odpowiedź „jesteś tam?”, b pożegnanie.
   Przy wczytaniu nic się nie dzieje: gniazda i zegar powstają dopiero w zaloz() i dolacz(). Plik nie korzysta z innych. */
const Siec = (() => {
  const NTFY = 'ntfy.sh/figegz-k4t9-', BAZA = 'https://wizzzrd-307f0-default-rtdb.europe-west1.firebasedatabase.app/fig/' + (/^\/2wieza\//.test(location.pathname) ? 't1' : 'v1') + '/pokoj/', ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] };
  const CYFR = window.__kod6 ? 6 : 4, DOBRY = RegExp(`^\\d{${CYFR}}$`); // ile cyfr ma kod pokoju. Baza przyjmuje dziś tylko 4: na 6 zmienia się tutaj, gdy autor wklei nowe reguły (robocze/firebase/reguly.json). __kod6: próba w testach
  const T_HELLO = 8e3, T_ZNOWU = 2500, T_LACZ = 30e3, T_CISZA = 20e3, T_PING = 1e3, T_CAND = 400, T_GNIAZDO = 6e3, T_BEZ_SIECI = 20e3, T_OFFLINE = 4e3, T_KASUJ = 5e3, SPAL = 3e3; // wszystko w milisekundach
  const KAWALEK = 15000, NAJW = 2e6; // znaków w ramce i w całej wiadomości
  let stan = 'brak', gosp = false, kod = '', ja = '', on = '', precz = '', nr = 0, zegar = 0, tyk = 0; // ja, on: losowe imiona na jedną próbę; precz: kto się ostatnio pożegnał; nr: numer próby, po nim spóźnione odpowiedzi poznają, że nikt na nie nie czeka
  let zleOd = 0, zacz = 0, sprawdza = false, ponow = [], znane = new Set(), nasze = []; // zleOd: od kiedy nie słucha żadna skrzynka; zacz: początek próby; sprawdza: właśnie pyta, czy internet w ogóle działa; ponow: wiadomości, które nie wyszły; znane: numery już odebranych, bo ta sama przychodzi z obu skrzynek; nasze: moje wiadomości w bazie, do skasowania
  let pc = null, dc = null, laczOd = 0, opis = false, zdalny = false, wczesne = [], moje = [], mojeOd = 0, helloOd = 0, helloZn = 0, helloOk = false;
  let slyszane = 0, pingOd = 0, pingMin = 0, rtt = -1, zlepek = null, zlepekN = 0;
  const los = () => crypto.getRandomValues(new Uint32Array(1))[0]; // nie Math.random: gra może go ustawić z ziarna, a wtedy oba telefony miałyby to samo imię
  const ustaw = (s, powod = '') => { stan = s; api.poStanie?.(s, powod); }; // zawsze na samym końcu, bo gra może stąd od razu zawołać koniec() albo zaloz()

  /* ---------- dziennik próby (autor, 2026-12-30: „Multiplayer nie działa, może dodaj logi, żeby to sprawdzić”) ---------- */
  let dz = []; // [sekunda, co się stało]; nigdy adresów, tylko ich rodzaj
  const pisz = (co, raz) => { if (stan === 'brak' || raz && dz.some(w => w[1] === co)) return; dz.push([Math.round((Date.now() - zacz) / 100) / 10, String(co).slice(0, 60)]); if (dz.length > 65) dz.splice(30, 1); }; // początek i koniec są ważniejsze niż środek
  const rodzaj = c => { const m = / (udp|tcp) \d+ (\S+) \d+ typ (\w+)/i.exec(c); return m ? `${m[3]} ${m[1].toLowerCase()} ${/\.local$/.test(m[2]) ? 'ukryty' : m[2].includes(':') ? 'v6' : 'v4'}` : '?'; };
  document.addEventListener('visibilitychange', () => pisz(document.hidden ? 'ekran schowany' : 'ekran wraca')); for (const z of ['online', 'offline']) addEventListener(z, () => pisz('internet ' + z));

  /* ---------- zegar ---------- */
  function czas() { // Zablokowany telefon usypia stronę razem z zegarem. Po przebudzeniu cisza i czekanie liczą się od nowa, inaczej łącze padałoby w pierwszej chwili, choć druga strona wciąż czeka.
    const t = Date.now(), luka = t - tyk; if (!zegar || luka >= 0 && luka <= SPAL) return t;
    tyk = slyszane = pingMin = zleOd = t; laczOd += luka; if (helloOd) helloOd = t;
    for (const q of SKRZ) { q.zle = 0; if (q.gn) { zamknijS(q); q.znow = t; } } // gniazdo po uśpieniu bywa martwe, choć mówi, że działa: tak wraca gospodarz, który wyszedł na chwilę wysłać kod
    return t;
  }
  function tik() {
    const t = tyk = czas();
    if (stan === 'gra') { if (t - slyszane > T_CISZA) return skoncz('zerwane'); if (t - pingOd >= T_PING) { pingOd = t; nadaj('p' + t); } return; }
    for (const q of SKRZ) if (q.jest()) { if (!q.gn) { if (t >= q.znow) otworzS(q); } else if (!q.ok && t - q.od > T_GNIAZDO) wpadka(q); }
    if (SKRZ.some(q => q.ok)) zleOd = t; else if (!pc && t - zleOd > (navigator.onLine === false ? T_OFFLINE : T_BEZ_SIECI)) return czemu(() => !SKRZ.some(q => q.ok)); // gdy telefony już się łączą, skrzynki mogą nie być potrzebne: rozstrzyga T_LACZ
    for (const q of ponow.splice(0)) if (t >= q.t) wrzuc(q.s, q.m, q.n); else ponow.push(q);
    if (moje.length && on && t - mojeOd >= T_CAND) { mojeOd = t; powiedz({ t: 'cand', to: on, c: moje.splice(0, 10) }); } // po kilka naraz, bo ntfy ogranicza liczbę wiadomości, a jedna ma najwyżej 4 KB
    if (helloOd && t - helloOd > (helloOk ? T_HELLO : T_BEZ_SIECI)) { if (helloOk) return skoncz('niema'); czemu(() => !helloOk); if (stan === 'brak') return; }
    if (helloOd && t - helloZn > T_ZNOWU) hello(t); // gospodarz mógł akurat otwierać gniazdo od nowa
    if (pc && t - laczOd > T_LACZ) skoncz('nieudalo');
  }

  /* ---------- skrzynki ---------- */
  // jest: czy wolno jej używać; otworz(q): zaczyna słuchać i woła slucha(q), przyszlo(s) albo wpadka(q); poslij(s): obietnica, że wiadomość doszła; gn: otwarte gniazdo, ok: słucha, bylo: słuchała choć raz w tej próbie, zle: wpadki z rzędu, kody: czym odmówiła
  const czysta = q => Object.assign(q, { gn: null, ok: false, bylo: false, od: 0, znow: 0, zle: 0, wpadek: 0, kod: 0 });
  const stala = o => { if (!o.ok) throw o.status; return o; }, zwykly = { method: 'POST', headers: { 'Content-Type': 'text/plain' } }; // zwykły tekst bez własnych nagłówków: inaczej przeglądarka pytałaby najpierw serwer o zgodę, a każde pytanie liczy się do limitu
  const zEs = (q, u, f) => { const e = new EventSource(u); e.onerror = () => { if (q.gn === e) wpadka(q); }; f(e); return e; }, zJ = s => { try { return JSON.parse(s); } catch (e) { return null; } };
  const SKRZ = [
    czysta({ n: 'ntfy', jest: () => !!window.__ntfyTest, /* wyłączone od v253: ntfy.sh zablokował wiadomości z gry (403 „blocked”, 2026-12-30), a blokady się nie obchodzi; zostało dla prób */ poslij: s => fetch(`https://${NTFY}${kod}?cache=no&firebase=no`, { ...zwykly, body: s }).then(stala),
      otworz(q) { // co druga próba idzie zwykłym strumieniem, bo niektóre sieci nie przepuszczają gniazd
        const moja = d => { const o = typeof d === 'string' && d.length < 2e4 && zJ(d); if (!o) return; if (o.event === 'open') slucha(q); else if (o.event === 'message') przyszlo(o.message); };
        if (q.zle % 2 && window.EventSource) return zEs(q, `https://${NTFY}${kod}/sse`, e => { e.onopen = () => { if (q.gn === e) slucha(q); }; e.onmessage = x => { if (q.gn === e) moja(x.data); }; });
        const w = new WebSocket(`wss://${NTFY}${kod}/ws`); w.onclose = e => { if (q.gn === w) wpadka(q, e.code); }; w.onmessage = x => { if (q.gn === w) moja(x.data); }; return w;
      } }),
    czysta({ n: 'baza', jest: () => !!window.EventSource && (!!window.__pokojTest || /\.github\.io$/.test(location.hostname) && !navigator.webdriver && !/Headless/.test(navigator.userAgent)), // jak zapisy z gry: nigdy z testów
      poslij(s) { const k = kod, n = nr; return fetch(`${BAZA}${k}.json`, { ...zwykly, body: JSON.stringify({ m: s, t: { '.sv': 'timestamp' } }) }).then(stala).then(r => r.json()).then(o => { if (!o?.name) return; nasze.push([k, o.name]); if (n !== nr || stan === 'gra') posprzataj(T_KASUJ); }); },
      otworz: q => zEs(q, `${BAZA}${kod}.json`, e => { let bylo = false;
        e.addEventListener('put', x => { if (q.gn !== e) return; const o = zJ(x.data); if (!o) return; const l = o.path === '/' ? Object.values(o.data || {}) : [o.data];
          if (!bylo) { bylo = true; const nowy = !q.bylo; if (gosp && nowy) for (const n in o.data) if (o.data[n]?.t < Date.now() - 6e5) kasuj(kod, n); /* resztki po kimś, komu telefon padł w trakcie */ if (nowy) for (const w of l) if (w?.m) znane.add(zJ(w.m)?.i); slucha(q); if (nowy) return; }
          for (const w of l) if (typeof w?.m === 'string') przyszlo(w.m); }); // pierwsza paczka to cały pokój: to, co leżało w nim, zanim przyszedłem, jest po kimś innym
        for (const z of ['cancel', 'auth_revoked']) e.addEventListener(z, () => { if (q.gn === e) wpadka(q); }); }) })
  ];
  const kasuj = (k, n) => fetch(`${BAZA}${k}/${n}.json?x-http-method-override=DELETE`, { ...zwykly, keepalive: true }).catch(() => {});
  function posprzataj(za) { const l = [...nasze], f = () => { for (const w of l) { const i = nasze.indexOf(w); if (i >= 0) { nasze.splice(i, 1); kasuj(...w); } } }; if (za) setTimeout(f, za); else f(); } // po chwili, bo druga strona może jeszcze czytać; lista zostaje do końca, żeby zamknięcie strony skasowało wszystko od razu
  addEventListener('pagehide', () => { if (stan !== 'brak') proba('zamkniete'); posprzataj(0); });
  function otworzS(q) { q.od = Date.now(); q.ok = false; try { q.gn = q.otworz(q); } catch (e) { wpadka(q); } }
  function slucha(q) { if (q.ok) return; q.ok = q.bylo = true; pisz(q.n + ' slucha'); q.od = zleOd = Date.now(); if (!gosp && !on && stan === 'laczy') { helloOd ||= q.od; hello(q.od); } } // dopiero teraz słychać odpowiedź, wcześniej nie ma co wołać
  function zamknijS(q) { const w = q.gn; q.gn = null; q.ok = false; if (w) { w.onclose = w.onmessage = w.onerror = w.onopen = null; try { w.close(); } catch (e) {} } }
  function wpadka(q, k = '') { pisz(q.n + ' pada ' + k); if (q.ok && Date.now() - q.od > 1e4) q.zle = 0; zamknijS(q); q.zle++; q.wpadek++; q.znow = Date.now() + Math.min(5e3, 250 * 2 ** q.zle); } // gniazdo padło albo się nie otworzyło
  function czemu(dalej) { // spotkanie nie działa: nie ma internetu czy tylko skrzynek; dalej(): czy wciąż nie działa, gdy już wiadomo
    if (sprawdza) return; if (navigator.onLine === false) return skoncz('siec'); sprawdza = true; const n = nr, k = p => { if (n === nr) { sprawdza = false; if (stan !== 'gra' && !pc && dalej()) skoncz(p); } }, z = setTimeout(k, 5e3, 'siec');
    fetch('manifest.webmanifest?' + Date.now(), { cache: 'no-store' }).then(r => { clearTimeout(z); k(r.ok ? 'serwer' : 'siec'); }, () => { clearTimeout(z); k('siec'); });
  }
  const przyszlo = s => { const m = typeof s === 'string' && s.length < 2e4 && zJ(s); if (!m || typeof m !== 'object') return; if (m.i) { if (znane.has(m.i)) return; znane.add(m.i); } sygnal(m); };
  function powiedz(m) { m.f = ja; m.i = los(); for (const q of SKRZ) if (q.ok || q.bylo) wrzuc(q, m, 0); }
  function wrzuc(q, m, proba) {
    const n = nr; q.poslij(JSON.stringify(m)).then(() => { if (n === nr) pisz(`${q.n} wyslal ${m.t}`); if (n === nr && m.t === 'hello' && !helloOk) { helloOk = true; helloOd = Date.now(); } }) // na odpowiedź czeka się od chwili, gdy pytanie doszło
      .catch(e => { if (n !== nr) return; pisz(`${q.n} odmowil ${m.t} ${typeof e === 'number' ? e : e?.name || ''}`); if (typeof e === 'number') q.kod = e; if (stan !== 'gra' && proba < 3 && m.to && m.to === on) ponow.push({ s: q, t: Date.now() + 900 * (proba + 1), m, n: proba + 1 }); }); // hello i tak się powtarza, a obcych nie ma po co gonić
  }
  function hello(t) { helloZn = t; powiedz({ t: 'hello' }); }
  function sygnal(m) {
    if (typeof m !== 'object' || typeof m.f !== 'string' || !m.f || m.f.length > 40 || m.f === ja || m.to && m.to !== ja) return; // ntfy odsyła też moje własne wiadomości
    pisz('przyszlo ' + String(m.t).slice(0, 10));
    if (m.t === 'bye') precz = m.f;
    if (m.t === 'hello') { // do gospodarza
      if (!gosp || m.f === precz) return; /* ntfy nie pilnuje kolejności, więc spóźnione hello umie przyjść po pożegnaniu */ if (on && on !== m.f) return powiedz({ t: 'busy', to: m.f }); if (on) { if (!opis) powiedz({ t: 'welcome', to: on }); return; } // ten sam gość woła drugi raz: nie usłyszał odpowiedzi
      on = m.f; if (!nowePc()) return; powiedz({ t: 'welcome', to: on }); return ustaw('laczy');
    }
    if (m.t === 'welcome') { if (gosp || on) return; on = m.f; helloOd = 0; if (nowePc()) oferta(); return; }
    if (m.t === 'busy') { if (!gosp && !on) skoncz('zajety'); return; }
    if (!on || m.f !== on) return;
    if (m.t === 'bye') return m.p === 'nieudalo' || !gosp ? skoncz(m.p === 'nieudalo' ? 'nieudalo' : 'odszedl') : wolne();
    if (m.t === (gosp ? 'offer' : 'answer') && typeof m.sdp === 'string' && !opis) { opis = true; return odbierzOpis(m.t, m.sdp); }
    if (m.t === 'cand' && Array.isArray(m.c)) for (const c of m.c.slice(0, 20)) if (Array.isArray(c) && typeof c[2] === 'string') { if (zdalny) adres(c); else if (wczesne.length < 60) wczesne.push(c); } // adresy umieją wyprzedzić ofertę
  }
  function wolne() { zamknijPc(); on = ''; ponow = []; ustaw('czeka'); } // gość się rozmyślił, pokój czeka dalej

  /* ---------- WebRTC ---------- */
  function nowePc() {
    let p, d; try { p = new RTCPeerConnection(ICE); d = p.createDataChannel('gra', { negotiated: true, id: 1, ordered: true }); } catch (e) { p?.close(); skoncz('nieudalo'); return false; }
    pc = p; dc = d; laczOd = Date.now();
    p.onicecandidate = e => { const c = e.candidate; if (pc === p && c?.candidate) pisz('moj ' + rodzaj(c.candidate), 1), moje.push([c.sdpMid, c.sdpMLineIndex, c.candidate]); };
    p.onconnectionstatechange = () => { if (pc === p && stan === 'gra' && /failed|closed/.test(p.connectionState)) skoncz('zerwane'); }; // przed połączeniem „failed” jeszcze nic nie znaczy, bo adresy drugiej strony mogą dopiero iść
    p.addEventListener('iceconnectionstatechange', () => { if (pc === p) pisz('droga ' + p.iceConnectionState); }); p.addEventListener('icegatheringstatechange', () => { if (pc === p) pisz('adresy ' + p.iceGatheringState); }); p.addEventListener('icecandidateerror', e => { if (pc === p) pisz('stun blad ' + e.errorCode, 1); });
    d.onopen = () => { if (dc === d) polaczone(); };
    d.onclose = () => { if (dc === d) skoncz(stan === 'gra' ? 'zerwane' : 'nieudalo'); };
    d.onmessage = e => { if (dc !== d) return; if (stan !== 'gra') polaczone(); if (dc === d) ramka(e.data); };
    return true;
  }
  async function oferta() {
    const p = pc; try { const o = await p.createOffer(); if (pc !== p) return; await p.setLocalDescription(o); if (pc === p) powiedz({ t: 'offer', to: on, sdp: o.sdp }); } catch (e) { if (pc === p) pisz('oferta blad ' + e.name), skoncz('nieudalo'); }
  }
  async function odbierzOpis(type, sdp) {
    const p = pc; try {
      await p.setRemoteDescription({ type, sdp }); if (pc !== p) return; zdalny = true; wczesne.splice(0).forEach(adres); if (!gosp) return;
      const o = await p.createAnswer(); if (pc !== p) return; await p.setLocalDescription(o); if (pc === p) powiedz({ t: 'answer', to: on, sdp: o.sdp });
    } catch (e) { if (pc === p) pisz('opis blad ' + e.name), skoncz('nieudalo'); }
  }
  const adres = c => { pisz('jego ' + rodzaj(c[2]), 1); try { pc.addIceCandidate({ sdpMid: c[0], sdpMLineIndex: c[1], candidate: c[2] }).catch(() => {}); } catch (e) {} }; // jeden zły adres nie szkodzi, są inne
  function polaczone() {
    if (stan === 'gra') return; SKRZ.forEach(zamknijS); ponow = []; moje = []; helloOd = 0; slyszane = Date.now(); pingOd = 0; stan = 'gra'; posprzataj(T_KASUJ); proba('gra'); ustaw('gra'); // skrzynki nie są już potrzebne
  }
  function zamknijPc(zegnaj) {
    const p = pc, d = dc; pc = dc = null; opis = zdalny = false; wczesne = []; moje = []; zlepek = null; rtt = -1; if (!p) return;
    p.onicecandidate = p.onconnectionstatechange = d.onopen = d.onmessage = d.onclose = null; if (!zegnaj || d.readyState !== 'open') return p.close();
    let z = 0; const juz = () => { clearTimeout(z); d.onclose = null; p.close(); }; // p.close() od razu zgubiłoby pożegnanie, a d.close() najpierw wysyła to, co jeszcze czeka
    try { d.send('b'); d.onclose = juz; d.close(); z = setTimeout(juz, 1500); } catch (e) { juz(); }
  }

  /* ---------- kanał ---------- */
  function nadaj(s) { try { dc.send(s); return true; } catch (e) { return false; } } // send rzuca błędem, gdy kolejka jest pełna
  function wyslij(obj) {
    if (stan !== 'gra' || dc?.readyState !== 'open') return false; const s = JSON.stringify(obj); if (!s || s.length > NAJW) return false; if (s.length <= KAWALEK) return nadaj('w' + s);
    for (let i = 0; i < s.length;) {
      let k = Math.min(s.length, i + KAWALEK); if (k < s.length && (s.charCodeAt(k - 1) & 0xFC00) === 0xD800) k--; // nie w środku znaku, który zajmuje dwa miejsca: połówki doszłyby jako krzaczki
      if (!nadaj((!i ? 'n' : k < s.length ? 'c' : 'k') + s.slice(i, k))) return false; i = k;
    }
    return true;
  }
  function ramka(s) {
    const t = czas(); slyszane = t; if (typeof s !== 'string' || s.length > KAWALEK + 1) return; const co = s[0], r = s.slice(1);
    if (co === 'w') { zlepek = null; wiad(r); } else if (co === 'n') { zlepek = [r]; zlepekN = r.length; }
    else if (co === 'c' || co === 'k') { if (!zlepek) return; zlepek.push(r); zlepekN += r.length; if (zlepekN > NAJW) zlepek = null; else if (co === 'k') { const c = zlepek.join(''); zlepek = null; wiad(c); } }
    else if (co === 'p') { if (r.length < 20) nadaj('o' + r); } else if (co === 'o') { const x = t - r; if (r >= pingMin && x >= 0) rtt = rtt < 0 ? x : rtt * .8 + x * .2; } // pytanie sprzed uśpienia zmierzyłoby sen, a nie łącze
    else if (co === 'b') skoncz('odszedl');
  }
  function wiad(s) { let o; try { o = JSON.parse(s); } catch (e) { return; } if (o && typeof o === 'object') api.poWiad?.(o); }

  /* ---------- początek i koniec ---------- */
  function sprzatnij(powod, sam) { // sam: kończy gracz, a nie awaria, więc druga strona ma to usłyszeć
    if (stan !== 'gra' && (on || helloOd) && powod !== 'zajety' && powod !== 'odszedl') powiedz({ t: 'bye', p: powod, ...(on && { to: on }) }); // inaczej gospodarz trzymałby miejsce dla kogoś, kto już zrezygnował
    if (stan !== 'brak') proba(stan === 'gra' ? 'po ' + (powod || 'koniec') : powod || 'przerwane'); nr++; clearInterval(zegar); zegar = 0; SKRZ.forEach(zamknijS); posprzataj(T_KASUJ); zamknijPc(sam); stan = 'brak'; gosp = false; kod = ja = on = precz = ''; ponow = []; helloOd = 0; helloOk = sprawdza = false;
  }
  function skoncz(powod, sam) { if (stan === 'brak') return; sprzatnij(powod, sam); ustaw('brak', powod); }
  function zacznij(g, k) {
    if (stan !== 'brak') sprzatnij('', true); gosp = g; kod = k; ja = (g ? 'h' : 'g') + los(); tyk = zleOd = zacz = Date.now(); dz = []; mojeOd = pingMin = 0; znane.clear(); SKRZ.forEach(czysta); zegar = setInterval(tik, 200); stan = g ? 'czeka' : 'laczy'; for (const q of SKRZ) if (q.jest()) otworzS(q); ustaw(stan);
  }
  const proba = wynik => api.poProbie?.({ rola: gosp ? 'gospodarz' : 'gosc', wynik, sek: Math.round((Date.now() - zacz) / 1000), ...Object.fromEntries(SKRZ.map(q => [q.n, q.jest() ? (q.bylo ? 'sluchala' : 'nie') + ' ' + q.wpadek + ' ' + q.kod : 'brak'])), pokoj: kod, dziennik: JSON.stringify(dz) }); // do zapisów z gry: którędy się udało, co odmówiło i co działo się po kolei; bez adresów
  const api = {
    zaloz: () => zacznij(true, String(10 ** (CYFR - 1) + los() % (9 * 10 ** (CYFR - 1)))),
    dolacz(k) { k = String(k ?? '').trim(); if (DOBRY.test(k)) return zacznij(false, k); if (stan !== 'brak') sprzatnij('', true); ustaw('brak', 'niema'); }, // z takim kodem nie ma żadnego pokoju
    koniec: powod => skoncz(typeof powod === 'string' ? powod : '', true), // można podpiąć prosto pod przycisk, wtedy przychodzi tu zdarzenie
    CYFR, wyslij, poStanie: null, poWiad: null, poProbie: null, // poStanie(stan, powod), poWiad(obj), poProbie(opis): ustawia je gra
    get zaleglo() { return dc?.bufferedAmount || 0; }, get stan() { return stan; }, get gosp() { return gosp; }, get kod() { return kod; },
    get cisza() { return stan === 'gra' ? Math.max(0, czas() - slyszane) / 1000 : 0; }, get rtt() { return Math.max(0, Math.round(rtt)); }
  };
  return api;
})();
