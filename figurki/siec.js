'use strict';
/* Gra we dwoje na dwóch telefonach: łącze i nic więcej, o samej grze ten plik nic nie wie.
   Gospodarz zakłada pokój z czterocyfrowym kodem, gość go wpisuje, a potem telefony rozmawiają ze sobą prosto, przez WebRTC. Znajdują się przez darmowe ntfy.sh, potrzebne tylko przez pierwsze sekundy: oba słuchają tematu z kodem pokoju i niczego tam nie zostawiają (nagłówek Cache: no).
   Rozmowa: gość „hello”, gospodarz „welcome” (albo „busy”, gdy ktoś już wchodzi), gość „offer”, gospodarz „answer”, obaj „cand” (adresy sieciowe, po kilka naraz), a kto rezygnuje przed połączeniem, mówi „bye”. Tak samo łączy się gra zrobiona w Godocie, sprawdzona na dwóch iPhone'ach.
   Stany: 'brak' → 'czeka' (gospodarz) → 'laczy' → 'gra'. Gdy gość rozmyśli się w trakcie łączenia, gospodarz wraca z 'laczy' do 'czeka' z tym samym kodem.
   Ramki w kanale: pierwsza litera mówi, co to jest: w cała wiadomość, n c k jej kawałki (pierwszy, środkowy, ostatni), p i o pytanie i odpowiedź „jesteś tam?”, b pożegnanie.
   Przy wczytaniu nic się nie dzieje: gniazda i zegar powstają dopiero w zaloz() i dolacz(). Plik nie korzysta z innych. */
const Siec = (() => {
  const ADRES = 'ntfy.sh/figegz-k4t9-', ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] };
  const T_HELLO = 8e3, T_ZNOWU = 2500, T_LACZ = 30e3, T_CISZA = 20e3, T_PING = 1e3, T_CAND = 400, T_GNIAZDO = 6e3, T_BEZ_SIECI = 15e3, SPAL = 3e3; // wszystko w milisekundach
  const KAWALEK = 15000, NAJW = 2e6, PROBY = 4; // znaków w ramce i w całej wiadomości; ile razy z rzędu ntfy może zawieść
  let stan = 'brak', gosp = false, kod = '', ja = '', on = '', precz = '', nr = 0, zegar = 0, tyk = 0; // ja, on: losowe imiona na jedną próbę; precz: kto się ostatnio pożegnał; nr: numer próby, po nim spóźnione odpowiedzi poznają, że nikt na nie nie czeka
  let ws = null, wsOk = false, wsOd = 0, wsZnow = 0, wsZle = 0, zleOd = 0, ponow = []; // ntfy: czy słucha, od kiedy, kiedy otworzyć znowu, ile wpadek z rzędu i od kiedy; ponow: wiadomości, które nie wyszły
  let pc = null, dc = null, laczOd = 0, opis = false, zdalny = false, wczesne = [], moje = [], mojeOd = 0, helloOd = 0, helloZn = 0, helloOk = false;
  let slyszane = 0, pingOd = 0, pingMin = 0, rtt = -1, zlepek = null, zlepekN = 0;
  const los = () => crypto.getRandomValues(new Uint32Array(1))[0]; // nie Math.random: gra może go ustawić z ziarna, a wtedy oba telefony miałyby to samo imię
  const ustaw = (s, powod = '') => { stan = s; api.poStanie?.(s, powod); }; // zawsze na samym końcu, bo gra może stąd od razu zawołać koniec() albo zaloz()

  /* ---------- zegar ---------- */
  function czas() { // Zablokowany telefon usypia stronę razem z zegarem. Po przebudzeniu cisza i czekanie liczą się od nowa, inaczej łącze padałoby w pierwszej chwili, choć druga strona wciąż czeka.
    const t = Date.now(), luka = t - tyk; if (!zegar || luka >= 0 && luka <= SPAL) return t;
    tyk = slyszane = pingMin = zleOd = t; wsZle = 0; laczOd += luka; if (helloOd) helloOd = t;
    if (ws) { zamknijWs(); wsZnow = t; } // gniazdo po uśpieniu bywa martwe, choć mówi, że działa: tak wraca gospodarz, który wyszedł na chwilę wysłać kod
    return t;
  }
  function tik() {
    const t = tyk = czas();
    if (stan === 'gra') { if (t - slyszane > T_CISZA) return skoncz('zerwane'); if (t - pingOd >= T_PING) { pingOd = t; nadaj('p' + t); } return; }
    if (!ws ? t >= wsZnow : !wsOk && t - wsOd > T_GNIAZDO) { if (ws) wpadka(); else otworzWs(); if (stan === 'brak') return; }
    for (const q of ponow.splice(0)) if (t >= q.t) powiedz(q.m, q.n); else ponow.push(q);
    if (moje.length && on && t - mojeOd >= T_CAND) { mojeOd = t; powiedz({ t: 'cand', to: on, c: moje.splice(0, 10) }); } // po kilka naraz, bo ntfy ogranicza liczbę wiadomości, a jedna ma najwyżej 4 KB
    if (helloOd && wsOk && t - helloOd > T_HELLO) return skoncz(helloOk ? 'niema' : 'siec');
    if (helloOd && wsOk && t - helloZn > T_ZNOWU) hello(t); // gospodarz mógł akurat otwierać gniazdo od nowa
    if (pc && t - laczOd > T_LACZ) skoncz('nieudalo');
  }

  /* ---------- spotkanie przez ntfy ---------- */
  function otworzWs() {
    let w; wsOd = Date.now(); wsOk = false; try { w = ws = new WebSocket(`wss://${ADRES}${kod}/ws`); } catch (e) { return wpadka(); }
    w.onclose = () => { if (ws === w) wpadka(); };
    w.onmessage = e => {
      if (ws !== w || typeof e.data !== 'string' || e.data.length > 2e4) return; let q, m; try { q = JSON.parse(e.data); if (q.event === 'message') m = JSON.parse(q.message); } catch (x) { return; }
      if (q?.event === 'open' && !wsOk) { wsOk = true; wsOd = Date.now(); if (!gosp && !on) { helloOd = wsOd; hello(wsOd); } } else if (m) sygnal(m); // dopiero teraz słychać odpowiedź, wcześniej nie ma co wołać
    };
  }
  function zamknijWs() { const w = ws; ws = null; wsOk = false; if (w) { w.onclose = w.onmessage = null; try { w.close(); } catch (e) {} } }
  function wpadka() { // gniazdo padło albo się nie otworzyło
    const t = Date.now(); if (wsOk) { zleOd = t; if (t - wsOd > 1e4) wsZle = 0; } zamknijWs(); wsZle++;
    if (!pc && (wsZle > PROBY || t - zleOd > T_BEZ_SIECI)) return skoncz('siec'); wsZnow = t + Math.min(3e3, 250 * 2 ** wsZle); // gdy telefony już się łączą, ntfy może nie być potrzebne: rozstrzyga T_LACZ
  }
  function powiedz(m, proba = 0) {
    const n = nr; m.f = ja;
    fetch(`https://${ADRES}${kod}`, { method: 'POST', headers: { Cache: 'no', Firebase: 'no', 'Content-Type': 'text/plain' }, body: JSON.stringify(m) })
      .then(r => { if (!r.ok) throw r.status; if (n === nr && m.t === 'hello') helloOk = true; })
      .catch(() => { if (n === nr && stan !== 'gra' && proba < 2 && m.to && m.to === on) ponow.push({ t: Date.now() + 700 * (proba + 1), m, n: proba + 1 }); }); // hello i tak się powtarza, a obcych nie ma po co gonić
  }
  function hello(t) { helloZn = t; powiedz({ t: 'hello' }); }
  function sygnal(m) {
    if (typeof m !== 'object' || typeof m.f !== 'string' || !m.f || m.f.length > 40 || m.f === ja || m.to && m.to !== ja) return; // ntfy odsyła też moje własne wiadomości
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
    p.onicecandidate = e => { const c = e.candidate; if (pc === p && c?.candidate) moje.push([c.sdpMid, c.sdpMLineIndex, c.candidate]); };
    p.onconnectionstatechange = () => { if (pc === p && stan === 'gra' && /failed|closed/.test(p.connectionState)) skoncz('zerwane'); }; // przed połączeniem „failed” jeszcze nic nie znaczy, bo adresy drugiej strony mogą dopiero iść
    d.onopen = () => { if (dc === d) polaczone(); };
    d.onclose = () => { if (dc === d) skoncz(stan === 'gra' ? 'zerwane' : 'nieudalo'); };
    d.onmessage = e => { if (dc !== d) return; if (stan !== 'gra') polaczone(); if (dc === d) ramka(e.data); };
    return true;
  }
  async function oferta() {
    const p = pc; try { const o = await p.createOffer(); if (pc !== p) return; await p.setLocalDescription(o); if (pc === p) powiedz({ t: 'offer', to: on, sdp: o.sdp }); } catch (e) { if (pc === p) skoncz('nieudalo'); }
  }
  async function odbierzOpis(type, sdp) {
    const p = pc; try {
      await p.setRemoteDescription({ type, sdp }); if (pc !== p) return; zdalny = true; wczesne.splice(0).forEach(adres); if (!gosp) return;
      const o = await p.createAnswer(); if (pc !== p) return; await p.setLocalDescription(o); if (pc === p) powiedz({ t: 'answer', to: on, sdp: o.sdp });
    } catch (e) { if (pc === p) skoncz('nieudalo'); }
  }
  const adres = c => { try { pc.addIceCandidate({ sdpMid: c[0], sdpMLineIndex: c[1], candidate: c[2] }).catch(() => {}); } catch (e) {} }; // jeden zły adres nie szkodzi, są inne
  function polaczone() {
    if (stan === 'gra') return; zamknijWs(); ponow = []; moje = []; helloOd = 0; slyszane = Date.now(); pingOd = 0; ustaw('gra'); // temat w ntfy nie jest już potrzebny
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
    nr++; clearInterval(zegar); zegar = 0; zamknijWs(); zamknijPc(sam); stan = 'brak'; gosp = false; kod = ja = on = precz = ''; ponow = []; helloOd = 0; helloOk = false;
  }
  function skoncz(powod, sam) { if (stan === 'brak') return; sprzatnij(powod, sam); ustaw('brak', powod); }
  function zacznij(g, k) {
    if (stan !== 'brak') sprzatnij('', true); gosp = g; kod = k; ja = (g ? 'h' : 'g') + los(); tyk = zleOd = Date.now(); wsZle = mojeOd = pingMin = 0; zegar = setInterval(tik, 200); stan = g ? 'czeka' : 'laczy'; otworzWs(); if (stan !== 'brak') ustaw(stan);
  }
  const api = {
    zaloz: () => zacznij(true, String(1000 + los() % 9000)),
    dolacz(k) { k = String(k ?? '').trim(); if (/^\d{4}$/.test(k)) return zacznij(false, k); if (stan !== 'brak') sprzatnij('', true); ustaw('brak', 'niema'); }, // z takim kodem nie ma żadnego pokoju
    koniec: powod => skoncz(typeof powod === 'string' ? powod : '', true), // można podpiąć prosto pod przycisk, wtedy przychodzi tu zdarzenie
    wyslij, poStanie: null, poWiad: null, // poStanie(stan, powod), poWiad(obj): ustawia je gra
    get zaleglo() { return dc?.bufferedAmount || 0; }, get stan() { return stan; }, get gosp() { return gosp; }, get kod() { return kod; },
    get cisza() { return stan === 'gra' ? Math.max(0, czas() - slyszane) / 1000 : 0; }, get rtt() { return Math.max(0, Math.round(rtt)); }
  };
  return api;
})();
