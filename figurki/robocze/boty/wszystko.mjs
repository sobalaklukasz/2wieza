// Wszystkie testy gry naraz, po 8 (na komputerze autora 8 testów trwa 2 razy dłużej niż jeden, a 16 nie daje już prawie nic): node wszystko.mjs [folder repo] [wzór nazw, np. "kraina|duo"]   NARAZ=8
// Gra jest najpierw kopiowana, więc w trakcie można dalej zmieniać pliki. Pełne wyniki i zdjęcia: folder wypisany na początku. Kończy się błędem, gdy choć jeden test jest zły.
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const TU = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(process.argv[2] || path.join(TU, '../../..')), WZ = new RegExp(process.argv[3] || '.'), NARAZ = +process.env.NARAZ || 8, CEL = fs.mkdtempSync(path.join(os.tmpdir(), 'figtest_')), K = path.join(CEL, 'repo'), B = path.join(K, 'figurki/robocze/boty');
fs.cpSync(path.join(REPO, 'figurki'), path.join(K, 'figurki'), {recursive: true, filter: f => !/[\\/]robocze[\\/](?!boty|firebase)/.test(f)}); console.log('wyniki:', CEL);
const f = n => path.join(B, n), foto = (n, s, env, dobrze, czas = 240) => ({n, a: [f('foto.mjs'), K, path.join(CEL, n + '_'), f(s)], env, dobrze, czas}), T0 = Date.now(), s = t => ((Date.now() - t) / 1000).toFixed(0) + ' s';
const magowie = [...fs.readFileSync(path.join(K, 'figurki/kosci.js'), 'utf8').matchAll(/const BRAK = \{([\s\S]*?)\n\s*\}/g)].flatMap(m => [...m[1].matchAll(/(\w+): ?\[/g)].map(q => q[1]));
if (magowie.length < 5) { console.log('ŹLE: nie znam listy magów'); process.exit(1); }
const L = [ // dobrze: co musi być w wyniku; najdłuższe na początku, żeby na końcu nie czekać na jeden
  {n: 'lacze', a: [f('duo.mjs'), K, path.join(CEL, 'lacze_'), f('lacze.mjs')], dobrze: /ŁĄCZE DOBRZE/, czas: 420},
  foto('czary', 'czary_srodka.mjs', {KROTKO: 1}, /CZARY DOBRZE/),
  {n: 'duo', a: [f('duo.mjs'), K, path.join(CEL, 'duo_'), f('dwa_boty.mjs')], env: {CEL: 1, SEK: 200}, dobrze: /DOSZLI/, czas: 260},
  foto('zapisy', 'zapisy.mjs', {}, /ZAPISY DOBRZE/, 400),
  foto('nowa_gra', 'nowa_gra.mjs', {}, /WSTĘP DOBRZE[\s\S]*BLAD KLATKI DOBRZE[\s\S]*bez błędów/),
  {n: 'logi', a: [f('logi_test.mjs'), K, path.join(CEL, 'logi.json')], env: {LIM: 120}, dobrze: /odrzucone 0 zostało w kolejce \[0[^]*SAME STATYSTYKI/, czas: 240},
  foto('bez_konca', 'bez_konca.mjs', {DO: 8}, /s kraina 8 /), foto('droga', 'droga.mjs', {}, /DROGA DOBRZE/), foto('kadr', 'kadr.mjs', {}, /WSZYSTKO DOBRZE kadr/), foto('glosnosc', 'glosnosc.mjs', {}, /WSZYSTKO DOBRZE głośność/), foto('prowadzi', 'prowadzi.mjs', {}, /PROWADZI DOBRZE/), ...[0, 1, 2, 3, 4].map(k => foto('kraina' + (k + 1), 'cala_podroz.mjs', {OD: `${k},0,.25`, LIM: 420}, /"(limit|ok)":1/)),
  ...magowie.map(m => foto('egzamin_' + m, 'caly_egzamin.mjs', {KTO: m, LIM: 120}, /"(limit|ok)":1/)), ...['pl', 'en'].map(j => foto('ekrany_' + j, 'ekrany.mjs', {JEZYK: j}, /WSZYSTKO DOBRZE/)), foto('smierc_podroz', 'smierc.mjs', {CO: 'podroz', SEED: 12}, /WSZYSTKO DOBRZE/), foto('smierc_egzamin', 'smierc.mjs', {CO: 'egzamin'}, /WSZYSTKO DOBRZE/), ...['kupcy', 'comba', 'moce', 'dotyk'].map(n => foto(n, n + '.mjs', {}, /WSZYSTKO DOBRZE/)),
  foto('stol', 'stol.mjs', {}, /WSZYSTKO DOBRZE/),
  foto('drobne_egz', 'drobne_egz.mjs', {}, /DROBNE DOBRZE/),
  foto('muzyka', 'muzyka.mjs', {}, /WSZYSTKO DOBRZE/), // każda nowa kraina gra swój utwór, a pliki starczają na pętle
  foto('start_egz', 'start_egz.mjs', {}, /WSZYSTKO DOBRZE/), // Egzamin zaczyna się z jedną różdżką i trzema kośćmi, a odświeżenie tego nie zmienia
  ...['probna', ...fs.readdirSync(path.join(K, 'figurki')).filter(q => /^nk_\w+\.js$/.test(q)).map(q => q.slice(3, -3))].map(k => foto('nk_' + k, 'nowe_krainy.mjs', {KTORA: k}, /NOWE KRAINY DOBRZE/, 600)), // tryb testowy „Nowe krainy”: każda kraina od stołu do bossa, a stare tryby bez zmian
  foto('wyzwania', 'wyzwania.mjs', {}, /WYZWANIA DOBRZE/), ...['ciemno', 'slisko', 'panc', 'wstaje', 'wiatr', 'odwrot', 'parzy', 'wybuch', 'glazy', 'kurczy', 'goni'].map(k => foto('wyzwanie_' + k, 'wyzwania.mjs', {KTORA: k}, /WYZWANIA DOBRZE/)),
  foto('rzut_komisji', 'rzut_komisji.mjs', {}, /RZUT KOMISJI DOBRZE/), foto('nk_rzuty', 'nk_egzamin.mjs', {}, /KRAINY W EGZAMINIE DOBRZE/), ...[['kopalnia', 0], ['piaski', 4], ['wulkan', 4], ['slodycze', 2], ['glebina', 5], ['biblioteka', 5], ['cyrk', 6], ['las', 3], ['bagno', 1], ['jaskinia', 4], ['cmentarz', 5], ['swiatynia', 2]].map(([k, F]) => foto('nk_egz_' + k, 'nk_egzamin.mjs', {KTORA: k, F}, /KRAINY W EGZAMINIE DOBRZE/, 400)), // nowe krainy na kościach komisji, a potem w każdej cały egzamin, za każdym razem inny z kolei
  foto('menu', 'menu.mjs', {}, /WSZYSTKO DOBRZE/), foto('nowi', 'nowi.mjs', {}, /WSZYSTKO DOBRZE/), {n: 'wczytanie', a: [f('wczytanie.mjs'), K, path.join(CEL, 'wczytanie_')], env: {}, dobrze: /WCZYTANIE DOBRZE/, czas: 400},
  {n: 'reguly', a: [f('reguly.mjs')], env: {}, dobrze: /REGUŁY DOBRZE/, czas: 30},
  ...fs.readdirSync(path.join(K, 'figurki')).filter(q => q.endsWith('.js')).map(q => ({n: 'pisownia ' + q, a: ['--check', path.join(K, 'figurki', q)], env: {}, dobrze: /^/, czas: 30, cicho: 1}))].filter(t => WZ.test(t.n));
const ZLE = /^(EXC|ERR|BLAD (?!KLATKI DOBRZE)|BŁĄD|ODRZUCONE)|ZACIET|ŹLE|"wyj":|"utknal":|"zablokowana":|"nieDaRady":|"bledy":\[[^\]]|"brak":1|ROZLACZONE|STOI/m, zle = [];
const jeden = t => new Promise(ok => { const t0 = Date.now(); let w = ''; const p = spawn(process.execPath, t.a, {env: {...process.env, W: 390, H: 700, ...t.env}, windowsHide: true}), z = setTimeout(() => { w += '\nBŁĄD za długo'; p.kill(); }, t.czas * 1000); p.stdout.on('data', d => w += d); p.stderr.on('data', d => w += d);
  p.on('close', k => { clearTimeout(z); if (!t.cicho) fs.writeFileSync(path.join(CEL, t.n + '.txt'), w); const b = w.match(ZLE), d = !b && t.dobrze.test(w) && !k; if (!d) zle.push(t.n); if (!d || !t.cicho) console.log(d ? 'dobrze' : 'ŹLE   ', t.n, s(t0), d ? '' : (b ? w.slice(b.index, b.index + 400) : w.slice(-400))); ok(); }); });
const kol = [...L]; await Promise.all(Array.from({length: NARAZ}, async () => { while (kol.length) await jeden(kol.shift()); }));
fs.rmSync(K, {recursive: true, force: true}); console.log(zle.length ? `ŹLE: ${zle.join(', ')}` : `WSZYSTKO DOBRZE (${L.length} testów)`, s(T0)); process.exit(zle.length ? 1 : 0);
