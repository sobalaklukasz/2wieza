// prawdziwe dotknięcia ekranu (nawet kilka palców naraz) dla scenariuszy; współrzędne w pikselach strony
export default c => {
  const l = new Map(), wyslij = type => c('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [...l].map(([id, [x, y]]) => ({ id, x, y })) });
  const js = expression => c('Runtime.evaluate', { expression, awaitPromise: true });
  const T = {
    dol: async (x, y, id = 1) => { await js(`if(!window.ruch_)for(const n of ['pointerdown','pointermove'])addEventListener(n,e=>{window.ruch_=[e.clientX,e.clientY]},true)`); l.set(id, [x, y]); await wyslij('touchStart'); },
    ruch: async (x, y, id = 1) => { l.set(id, [x, y]); await wyslij('touchMove'); await js(`(async()=>{for(let i=0;i<50&&!(window.ruch_&&Math.hypot(ruch_[0]-${x},ruch_[1]-${y})<1.5);i++)await new Promise(r=>setTimeout(r,8))})()`); }, // Chrome oddaje ruchy raz na klatkę, więc czeka, aż strona naprawdę go zobaczy
    gora: (id = 1) => { l.delete(id); return wyslij(l.size ? 'touchMove' : 'touchEnd'); }, // przy drugim palcu na ekranie Chrome sam widzi, którego brakuje
    przerwij: () => { l.clear(); return wyslij('touchCancel'); }, // jak telefon, gdy przyjdzie rozmowa
    stuk: async (x, y, id = 1) => { await T.dol(x, y, id); await T.gora(id); },
  };
  return T;
};
// wynik jednego sprawdzenia: linię "ŹLE" łapie wszystko.mjs
export const sedzia = () => { let zle = 0; const w = (ok, co) => { if (!ok) zle++; console.log(ok ? 'dobrze' : 'ŹLE', co); return !!ok; }; w.koniec = n => console.log(zle ? `ŹLE razem: ${zle}` : `WSZYSTKO DOBRZE ${n}`); return w; };
