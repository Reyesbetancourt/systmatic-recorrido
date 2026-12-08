/* Systmatic — recorrido fotorrealista.
   En vez de un modelo 3D dibujado en vivo, cada capítulo es una toma real (fotografía y video generados con Higgsfield).
   El scroll hace de cámara: dentro de cada capítulo avanza la toma cuadro por cuadro, y al final funde con la siguiente.
   En la portada, el cursor abre un lente de rayos X: muestra la misma fotografía con el cristal transparente. */
(function () {
  'use strict';
  var journey = document.querySelector('[data-journey]');
  if (!journey) return;
  var stage = journey.querySelector('.j__stage'), cine = journey.querySelector('.j__cine');
  var texts = [].slice.call(journey.querySelectorAll('.j__text'));
  var rail = [].slice.call(journey.querySelectorAll('.j__rail button'));
  var clips = [].slice.call(journey.querySelectorAll('.j__clip'));
  var rx = journey.querySelector('.j__rx'), lente = journey.querySelector('.j__lente');
  var N = texts.length;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var chico = matchMedia('(max-width: 40rem)').matches;
  var conCursor = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  var smoother = function (t) { return t * t * t * (t * (t * 6 - 15) + 10); };

  /* dónde está la torre dentro de la fotografía de portada (fracciones del ancho y del alto): ahí aparece el lente solo */
  var TORRE = { x: 0.705, y0: 0.3, y1: 0.72 };
  /* mismo encuadre que el CSS (object-fit: cover con object-position): convierte un punto de la foto en un punto de la escena.
     Se lee del CSS porque cambia en monitores ultra anchos */
  var POS = [0.7, 0.5];
  var leerPos = function () {
    var op = getComputedStyle(clips[0]).objectPosition.split(' ').map(parseFloat);
    if (op.length === 2 && isFinite(op[0]) && isFinite(op[1])) POS = [op[0] / 100, op[1] / 100];
  };
  /* en pantallas angostas la toma de portada se recorre solo hasta la mitad: más adelante la torre se sale del recorte vertical */
  var ALCANCE = chico ? [0.5] : [];
  var aEscena = function (u, v) {
    var W = cine.clientWidth, H = cine.clientHeight, s = Math.max(W / 16, H / 9), iw = 16 * s, ih = 9 * s;
    return [(W - iw) * POS[0] + u * iw, (H - ih) * POS[1] + v * ih];
  };

  /* las tomas se cargan conforme se acercan: la de portada de inmediato, cada siguiente un capítulo antes */
  var cargar = function (i) {
    var v = clips[i];
    if (!v || v.dataset.listo || reduce) return;
    v.dataset.listo = '1';
    var url = v.dataset.src + (chico ? '-m' : '') + '.mp4';
    var poner = function (src) {
      v.src = src; v.preload = 'auto'; v.load();
      /* en iPhone y iPad un video que nunca se ha reproducido no pinta los cuadros al saltar de tiempo:
         se arranca en silencio y se detiene de inmediato. Si el teléfono no lo permite, queda la foto fija del capítulo */
      try { var p = v.play(); if (p && p.then) p.then(function () { v.pause(); }, function () {}); } catch (e) {}
    };
    /* la toma se baja completa y se reproduce desde memoria: así el scroll puede saltar a cualquier cuadro al instante,
       sin depender de que el servidor permita pedir el video por partes. Mientras llega se ve su primer cuadro (el póster) */
    if (window.fetch && window.URL && URL.createObjectURL) {
      fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
        .then(function (b) { poner(URL.createObjectURL(b)); }, function () { poner(url); });
    } else poner(url);
  };

  var active = -1;
  var fitVeil = function () {
    var t = texts[Math.max(0, active)];
    if (t) stage.style.setProperty('--copia', Math.round(stage.getBoundingClientRect().bottom - t.getBoundingClientRect().top) + 'px');
  };
  addEventListener('resize', function () { leerPos(); fitVeil(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitVeil);
  var setActive = function (i) {
    active = i;
    texts.forEach(function (t, k) { t.classList.toggle('is-on', k === i); t.setAttribute('aria-hidden', String(k !== i)); });
    rail.forEach(function (b, k) { if (k === i - 1) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    journey.classList.toggle('is-start', i === 0);
    fitVeil();
  };
  rail.forEach(function (b, k) {
    b.addEventListener('click', function () {
      var total = journey.offsetHeight - innerHeight;
      scrollTo({ top: journey.offsetTop + total * ((k + 1.3) / N), behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* cursor: el lente de la portada lo sigue mientras esté sobre la mitad de la torre */
  var mx = -1, my = -1, movido = -1e9;
  stage.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var r = stage.getBoundingClientRect();
    mx = e.clientX - r.left; my = e.clientY - r.top; movido = performance.now();
  });
  stage.addEventListener('pointerleave', function () { movido = -1e9; });

  var tiempo = clips.map(function () { return 0; });
  var lx = 0, ly = 0, lr = 0, t0 = performance.now(), antes = t0;

  var tick = function (ahora) {
    requestAnimationFrame(tick);
    var dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora;
    var r = journey.getBoundingClientRect();
    if (r.bottom < -50 || r.top > innerHeight + 50) {
      if (r.bottom < -50 && active === 0) setActive(N - 1);
      return;
    }
    var p = clamp(-r.top / Math.max(1, r.height - innerHeight));
    var f = Math.min(N - 0.0001, p * N), i = Math.floor(f), frac = f - i;
    /* la toma avanza durante todo el capítulo; en el último tramo funde con la siguiente */
    var w = i < N - 1 ? smoother(clamp((frac - 0.82) / 0.18)) : 0;
    cargar(i); cargar(i + 1);
    clips.forEach(function (v, k) {
      var o = k === i ? 1 : (k === i + 1 ? w : 0);
      if (v._o !== o) { v._o = o; v.style.opacity = o; v.style.zIndex = k === i + 1 ? 2 : (k === i ? 1 : 0); }
    });
    var v = clips[i];
    if (v && !reduce && v.readyState >= 1 && v.duration) {
      var objetivo = frac * (v.duration - 0.08) * (ALCANCE[i] || 1);
      tiempo[i] += (objetivo - tiempo[i]) * (1 - Math.exp(-9 * dt));
      if (!v.seeking && Math.abs(v.currentTime - tiempo[i]) > 0.015) v.currentTime = tiempo[i];
    }
    var arriba = i === 0 && frac < 0.02;
    journey.classList.toggle('is-top', arriba);
    var show = w > 0.5 ? i + 1 : i;
    if (show !== active) setActive(show);

    /* lente de rayos X: solo en la portada sin scroll. Con cursor, lo sigue sobre la mitad derecha; si nadie lo mueve,
       aparece a los seis segundos y recorre la torre */
    if (rx && lente) {
      var W = cine.clientWidth, H = cine.clientHeight, seg = (ahora - t0) / 1000;
      var manual = conCursor && ahora - movido < 3500 && mx > W * 0.46 && my > 70 && my < H - 20;
      var tx, ty;
      if (manual) { tx = mx; ty = my; }
      else { var c = aEscena(TORRE.x, TORRE.y0 + (TORRE.y1 - TORRE.y0) * (0.5 + 0.5 * Math.sin(reduce ? 1 : seg * 0.45))); tx = c[0]; ty = c[1]; }
      var k = 1 - Math.exp(-(manual ? 14 : 3) * dt);
      lx += (tx - lx) * k; ly += (ty - ly) * k;
      var quiere = arriba && rx.complete && rx.naturalWidth && (manual || seg > 6) ? Math.min(W, H) * (manual ? 0.19 : 0.13) : 0;
      lr += (quiere - lr) * (1 - Math.exp(-6 * dt));
      rx.style.clipPath = 'circle(' + lr.toFixed(1) + 'px at ' + lx.toFixed(1) + 'px ' + ly.toFixed(1) + 'px)';
      rx.style.visibility = lr > 1 ? 'visible' : 'hidden';
      var d = lr * 2;
      lente.style.width = lente.style.height = d.toFixed(1) + 'px';
      lente.style.transform = 'translate3d(' + (lx - lr).toFixed(1) + 'px,' + (ly - lr).toFixed(1) + 'px,0)';
      lente.style.opacity = lr > 8 ? '1' : '0';
    }
  };

  /* la fotografía de rayos X pesa casi tanto como la portada: se pide cuando la página ya terminó de cargar */
  if (rx && rx.dataset.src) addEventListener('load', function () { rx.src = rx.dataset.src; });
  journey.classList.add('is-top');
  leerPos();
  setActive(0);
  cargar(0);
  stage.classList.add('is-ready');
  requestAnimationFrame(tick);
})();
