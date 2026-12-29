// Reguły bazy (robocze/firebase/reguly.json) policzone tutaj, bez Firebase i bez wysyłania czegokolwiek: can(reguły, metoda, ścieżka, wartość, baza). Nie zna .parent().
//   node reguly.mjs        własne sprawdzenie: dobre zapisy wchodzą, cała reszta nie
import fs from 'node:fs'; import {fileURLToPath} from 'node:url';
String.prototype.matches = function (re) { return re.test(this); };
const at = (v, p) => p.reduce((o, k) => o && typeof o === 'object' ? o[k] : undefined, v), snap = v => ({ exists: () => v !== undefined && v !== null, val: () => v, isString: () => typeof v === 'string', isNumber: () => typeof v === 'number', isBoolean: () => typeof v === 'boolean', child: k => snap(at(v, k.split('/'))), hasChildren: ks => ks ? ks.every(k => v && v[k] !== undefined && v[k] !== null) : !!v && typeof v === 'object' });
const test = (r, d, n, z, now) => typeof r === 'boolean' ? r : !!new Function('data', 'newData', 'now', ...Object.keys(z), 'return (' + r + ');')(snap(d), snap(n), now, ...Object.values(z));
const nizej = (r, k, z) => { if (!r) return null; if (r[k] && !k.startsWith('.')) return r[k]; const d = Object.keys(r).find(k => k[0] === '$'); if (!d) return null; z[d] = k; return r[d]; };
export function can(R, met, sc, wart, db = {}) {
  const now = Date.now(), praw = v => v && typeof v === 'object' ? v['.sv'] === 'timestamp' ? now : Object.fromEntries(Object.entries(v).filter(([, x]) => x !== null).map(([k, x]) => [k, praw(x)])) : v, op = met === 'GET' ? '.read' : '.write', nowe = praw(wart), z = {}; let r = R, ok = false;
  try { if (r[op] !== undefined) ok = test(r[op], db, undefined, z, now); for (let i = 0; i < sc.length && r; i++) { r = nizej(r, sc[i], z); if (r && r[op] !== undefined && !ok) ok = test(r[op], at(db, sc.slice(0, i + 1)), i === sc.length - 1 ? nowe : {}, z, now); } } catch (e) { return false; }
  if (!ok || met === 'GET' || wart === null) return ok;
  const dobre = (r, o, n, z) => !(r && r['.validate'] !== undefined && !test(r['.validate'], o, n, z, now)) && (!(n && typeof n === 'object') || Object.keys(n).every(k => { const y = { ...z }; return dobre(nizej(r, k, y), at(o, [k]), n[k], y); }));
  try { return dobre(r, at(db, sc), nowe, z); } catch (e) { return false; }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const R = JSON.parse(fs.readFileSync(new URL('../firebase/reguly.json', import.meta.url), 'utf8')).rules, G = 'k3x9a0b1c2d4', T = { '.sv': 'timestamp' }, d = { e: 'arena', p: G, s: 'q1w2e3r4', n: 3, at: 1798580000, v: '231', t: T, hp0: 8, test: true, ciosy: '[[1.2,"slime",1,"dotyk"]]' };
  const S = ['fig', 't1', 'gracz', G, '-Oabcdefghijklmnopq0'], jest = { fig: { t1: { gracz: { [G]: { [S[4]]: { ...d, t: 1 } } } } } }, w = (o, s = S, db = {}) => can(R, 'PUT', s, o, db), bez = k => { const o = { ...d }; delete o[k]; return o; }, i = (n, v) => S.map((x, j) => j === n ? v : x);
  const l = [['dobry zapis', w(d), true], ['z wydanej wersji', w(d, i(1, 'v1')), true], ['swoje zapisy po kodzie', can(R, 'GET', S.slice(0, 4), null, jest), true], ['inna wersja', w(d, i(1, 'x1')), false], ['cudzy kod w zapisie', w({ ...d, p: 'aaaaaaaaaaaa' }), false], ['zły kod', w({ ...d, p: 'Ania' }, i(3, 'Ania')), false], ['drugi raz to samo miejsce', w(d, S, jest), false],
    ['kasowanie zapisu', can(R, 'PUT', S, null, jest), false], ['kasowanie gracza', can(R, 'PUT', S.slice(0, 4), null, jest), false], ['kasowanie wszystkiego', can(R, 'PUT', ['fig'], null, jest), false], ['lista graczy', can(R, 'GET', S.slice(0, 3), null, jest), false], ['czytanie wszystkiego', can(R, 'GET', [], null, jest), false], ['czytanie fig', can(R, 'GET', ['fig'], null, jest), false],
    ['jedno pole w starym zapisie', w(5, [...S, 'hp0'], jest), false], ['wszystko naraz', w({ a: d }, S.slice(0, 4)), false], ['obok zapisów', w(d, ['fig', 't1', 'inne', 'a', 'b']), false], ['bez kodu', w(bez('p')), false], ['bez czasu', w(bez('t')), false], ['wymyślony czas', w({ ...d, t: 5 }), false], ['za długi tekst', w({ ...d, tor: 'x'.repeat(3001) }), false], ['lista w środku', w({ ...d, tor: { a: 1 } }), false], ['dziwna nazwa pola', w({ ...d, 'Nazwa!': 1 }), false]];
  const zle = l.filter(([, a, b]) => a !== b); for (const [n, a, b] of zle) console.log('ŹLE:', n, 'jest', a, 'ma być', b); console.log(zle.length ? zle.length + ' ŹLE' : `REGUŁY DOBRZE (${l.length} sprawdzeń)`); process.exit(zle.length ? 1 : 0);
}
