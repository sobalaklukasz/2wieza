/* Przycisk trybu testowego nad menu głównym gry. Gra jest w canvasie, więc menu poznajemy po obrazie:
   pierwszy stojący ekran po starcie to wzór, a przycisk znika, gdy obraz przestaje go przypominać. */
(function () {
  'use strict';
  if (/soak/.test(location.search)) return;
  var cv = document.getElementById('canvas'), a = document.createElement('a'), t = document.createElement('canvas'), W = 24, H = 32, wzor = null, stary = null, spokoj = 0, rozm = '', dotkniety = false;
  t.width = W; t.height = H; var g = t.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  // wzór bierzemy tylko przed pierwszym dotknięciem: potem na ekranie może być już co innego niż menu
  cv.addEventListener('pointerdown', function () { dotkniety = true; }, true);
  a.href = 'figurki/'; a.textContent = 'Figurki (test)'; a.id = 'figurki-test';
  a.style.cssText = 'position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);padding:12px 18px;min-height:44px;box-sizing:border-box;font:700 17px/20px Georgia,serif;color:#f2d27a;background:#171310;border:2px solid #7a5530;box-shadow:0 0 0 2px #0d0a1e;text-decoration:none;white-space:nowrap;z-index:5;touch-action:manipulation;display:none';
  document.body.appendChild(a);
  function roznica(x, y) { var s = 0; for (var i = 0; i < x.length; i++) if (i % 4 < 3) s += Math.abs(x[i] - y[i]); return s / (W * H * 3); }
  window.__figDiff = function () { return wzor && stary ? roznica(wzor, stary) : -1; };
  function klatka() {
    if (!window.__wizReady || document.hidden) return;
    var r = cv.width + 'x' + cv.height; if (r !== rozm) { rozm = r; if (a.style.display === 'none' && wzor) return; wzor = null; spokoj = 0; dotkniety = false; }
    var d; try { g.drawImage(cv, 0, 0, W, H); d = g.getImageData(0, 0, W, H).data; } catch (e) { return; }
    var jasno = 0; for (var i = 0; i < d.length; i += 4) jasno += d[i] + d[i + 1] + d[i + 2]; if (jasno < W * H * 6) return;
    if (!wzor && !dotkniety) { spokoj = stary && roznica(stary, d) < 6 ? spokoj + 1 : 0; if (spokoj >= 3) wzor = d; }
    stary = d; a.style.display = wzor && roznica(wzor, d) < 11 ? 'block' : 'none';
  }
  setInterval(function () { requestAnimationFrame(klatka); }, 350);
})();
