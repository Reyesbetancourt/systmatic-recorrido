/* Systmatic, versión 3. El recorrido (viaje.js reproduce la toma), la portada que se enciende, las piezas de ejemplo, las fotos y la cotización. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var X = JSON.parse($('#datos').textContent), viaje = $('.viaje'), altos = $$('.alto'), paneles = $$('.panel'), guia = $$('.guia button'), pista = $('.pista'), barra = $('.barra'), N = altos.length;
  var calma = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]calma/.test(location.search), suave = calma ? 'auto' : 'smooth', pie = matchMedia('(orientation: portrait)'), modo = pie.matches ? 'movil' : 'web';
  pie.addEventListener('change', function () { location.reload(); });      /* de pie y acostado usan tomas distintas */

  /* ---------- la noche ---------- */
  var video = $('.pista video'); video.src = 'video/recorrido-' + modo + '.mp4';
  var V = window.Viaje({ video: video, escena: $('.escena'), paradas: X.paradas[modo], foto: function (k) { return 'video/' + modo + '-' + (k ? X.claves[k] : 'fuera') + '.webp'; }, muestra: function () {} });
  var parada = -1, pide = 0, reloj = $('.reloj'), minuto = null, hora = 0;
  var hhmm = function (m) { m = (m + 1440) % 1440; return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + Math.round(m % 60)).slice(-2); };
  function relojA(m) { cancelAnimationFrame(hora); if (minuto === null || calma) { minuto = m; reloj.textContent = hhmm(m); return; } var a = minuto, t0 = performance.now(); (function va(n) { var u = Math.min(1, (n - t0) / 1900), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; minuto = a + (m - a) * e; reloj.textContent = hhmm(Math.floor(minuto)); if (u < 1) hora = requestAnimationFrame(va); else minuto = m; })(t0); }
  function llega(k) { paneles.forEach(function (p, i) { p.classList.toggle('si', i === k); p.inert = i !== k; }); relojA(X.minutos[k]); inclina(); D.dispatchEvent(new CustomEvent('parada', { detail: k })); }
  function lee() {
    pide = 0; var paso = altos[1].offsetTop || innerHeight, y = scrollY - viaje.offsetTop, k = Math.max(0, Math.min(N - 1, Math.round(y / paso))), dentro = y < (N - .5) * paso;
    if (k !== parada) { parada = k; llega(k); }
    V.ir(k); viaje.dataset.ve = k === 0 && y > paso * .1 ? 'x' : k;
    guia.forEach(function (b, i) { if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    H.classList.toggle('en-viaje', dentro && !calma); var c = $('.cierre').getBoundingClientRect().top < 60; barra.classList.toggle('alba', dentro && k === N - 1); barra.classList.toggle('clara', !dentro && !c);
  }
  addEventListener('scroll', function () { if (!pide) pide = requestAnimationFrame(lee); }, { passive: true });
  var a = function (k) { scrollTo({ top: viaje.offsetTop + altos[k].offsetTop + 1, behavior: suave }); };
  guia.forEach(function (b, i) { b.addEventListener('click', function () { a(i); }); }); $('.baja').addEventListener('click', function () { a(1); });

  /* de pie: la cámara se inclina para que el equipo quede arriba de lo que se toca */
  var sube = [];
  function encuadra() {
    if (modo !== 'movil') return; var fondo = $('.escena').clientHeight - ($('.escena').clientHeight - innerHeight), w = pista.offsetWidth, tope = paneles.map(function (p, i) { return i === 0 ? fondo - $('.controles').offsetHeight + 90 : i === N - 1 ? fondo : fondo - p.offsetHeight + 96; }), alto = Math.max(w * 5 / 3, tope[0] + 90, i6(fondo));
    pista.style.height = Math.round(alto) + 'px'; sube = tope.map(function (t, i) { var min = t + 110 - alto; if (i === N - 1) return Math.min(0, Math.round((fondo - alto) * .5)); if (!i) { var h = $('.portada h1').getBoundingClientRect(), base = $('.escena').getBoundingClientRect().top; return -Math.round(Math.max(0, Math.min(alto * .2, .435 * alto - (h.bottom - base) + 14))); } return Math.round(Math.min(0, Math.max(Math.min(0, min), 62 + (t - 62) / 2 - X.centro[i] * alto))); }); inclina();
  }
  function i6(f) { return f * .74; }
  function inclina() { if (modo === 'movil') pista.style.transform = 'translate3d(0,' + (sube[Math.max(0, parada)] || 0) + 'px,0)'; }
  addEventListener('resize', function () { encuadra(); lee(); }); if (D.fonts && D.fonts.ready) D.fonts.ready.then(encuadra);

  /* ---------- la portada: cada llave enciende su sistema dentro del edificio ---------- */
  var capas = $('.capas'), llaves = $$('.llave'), lect = $('.lectura'), mio = false, demo = 0;
  $$('img[data-n]', capas).forEach(function (i) { i.src = 'video/' + modo + '-' + i.dataset.n + '.webp'; }); $('.pista .base').src = 'video/' + modo + '-fuera.webp';
  function enciende(b, si) {
    b.setAttribute('aria-checked', si); $('[data-n="luz-' + b.dataset.s + '"]', capas).classList.toggle('si', si); var hay = llaves.some(function (l) { return l.getAttribute('aria-checked') === 'true'; }); capas.classList.toggle('hay', hay);
    if (si) { cuenta(+b.dataset.n, b.dataset.u); $('span', lect).textContent = b.dataset.q; } else if (!hay) { cancelAnimationFrame(cu); $('b', lect).textContent = ''; $('span', lect).textContent = 'Enciende un sistema y míralo dentro del edificio.'; }
  }
  var cu = 0; function cuenta(n, u) { cancelAnimationFrame(cu); var b = $('b', lect), t0 = performance.now(); (function va(t) { var e = calma ? 1 : 1 - Math.pow(1 - Math.min(1, (t - t0) / 800), 3); b.textContent = '+' + Math.round(n * e).toLocaleString('en-US') + (u ? ' ' + u : ''); if (e < 1) cu = requestAnimationFrame(va); })(t0); }
  llaves.forEach(function (b) { b.addEventListener('click', function () { mio = true; clearTimeout(demo); enciende(b, b.getAttribute('aria-checked') !== 'true'); }); });
  addEventListener('load', function () { var i = 0; (function va() { demo = setTimeout(function () { if (mio || parada > 0) return; enciende(llaves[i], true); if (++i < llaves.length) va(); }, i ? 1900 : 1500); })(); });

  /* ---------- hojas: el botón «atrás» del teléfono las cierra; de pie se bajan con el dedo ---------- */
  var abiertas = [];
  function abre(d) { if (d.open) return; d.showModal(); H.classList.add('fija'); abiertas.push(d); history.pushState({ hoja: abiertas.length }, ''); }
  function quita(d) { var i = abiertas.indexOf(d); if (i < 0) return; abiertas.splice(i, 1); d.style.transform = ''; d.close(); if (!abiertas.length) H.classList.remove('fija'); if (alCerrar) { var f = alCerrar; alCerrar = null; setTimeout(f, 30); } }
  var alCerrar = null; function cierra(f) { alCerrar = typeof f === 'function' ? f : null; if (abiertas.length) history.back(); }
  addEventListener('popstate', function () { if (abiertas.length) quita(abiertas[abiertas.length - 1]); });
  $$('dialog').forEach(function (d) {
    d.addEventListener('cancel', function (e) { e.preventDefault(); cierra(); }); $('.cerrar', d).addEventListener('click', cierra); d.addEventListener('click', function (e) { if (e.target === d) cierra(); });
    var asa = $('.asa', d), y0 = null, dy = 0, t0; if (!asa) return;
    asa.addEventListener('pointerdown', function (e) { if (modo !== 'movil') return; y0 = e.clientY; dy = 0; t0 = e.timeStamp; asa.setPointerCapture(e.pointerId); d.style.transition = 'none'; });
    asa.addEventListener('pointermove', function (e) { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); d.style.transform = 'translateY(' + dy + 'px)'; });
    var suelta = function (e) { if (y0 === null) return; y0 = null; d.style.transition = 'transform .3s cubic-bezier(.16,1,.3,1)'; if (dy > 110 || dy > 30 && dy / (e.timeStamp - t0) > .5) { d.style.transform = 'translateY(100%)'; setTimeout(cierra, 200); } else d.style.transform = ''; };
    asa.addEventListener('pointerup', suelta); asa.addEventListener('pointercancel', suelta);
  });
  $('.menu').addEventListener('click', function () { abre($('#navega')); });
  D.addEventListener('click', function (e) { var l = e.target.closest('a[href^="#"]'); if (!l) return; var t = $(l.getAttribute('href')); if (!t) return; e.preventDefault(); var va = function () { H.classList.remove('en-viaje'); scrollTo({ top: t === viaje ? 0 : t.offsetTop + (t.classList.contains('cierre') ? 0 : (parseFloat(getComputedStyle(t).paddingTop) || 0) - 100), behavior: suave }); }; if (abiertas.length) cierra(va); else va(); });

  /* ---------- piezas de ejemplo: nada sale de la página ---------- */
  var alLlegar = function (k, f) { var h = false; D.addEventListener('parada', function (e) { if (e.detail === k && !h) { h = true; f(); } }); };
  (function () { var P = $('.vigia'), v = $('.vista img', P), t = $('.vista span', P), r = $('.vista em', P), B = $$('.otras button', P), s = 0, toco = false, i = 0; var pon = function (b) { B.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); v.src = $('img', b).src; t.textContent = b.getAttribute('aria-label'); }; B.forEach(function (b) { b.addEventListener('click', function () { toco = true; pon(b); }); }); setInterval(function () { if (parada !== 1 || D.hidden) return; s++; r.textContent = '19:05:' + ('0' + s % 60).slice(-2); if (!toco && !calma && s % 4 === 0) pon(B[i = (i + 1) % B.length]); }, 1000); })();
  (function () {
    var P = $('.acceso'), M = $$('.modos button', P), b = $('.pasa', P), n = 0, ocupa = false, como = 'huella'; var F = { huella: 'Toca para leer la huella', tarjeta: 'Toca para acercar la tarjeta', clave: 'Toca para escribir la clave' };
    M.forEach(function (m) { m.addEventListener('click', function () { if (ocupa) return; como = m.dataset.m; M.forEach(function (x) { x.setAttribute('aria-pressed', x === m); }); $('.lector use', b).setAttribute('href', '#i-' + como); b.classList.remove('ok'); $('b', b).textContent = F[como]; $('span span', b).textContent = 'Torniquete 2'; }); });
    var entra = function () { if (ocupa) return; ocupa = true; b.classList.remove('ok'); $('b', b).textContent = 'Leyendo…'; var l = $('.lector', b), t0 = performance.now(); (function va(t) { var u = calma ? 1 : Math.min(1, (t - t0) / 900); l.style.setProperty('--g', u * 100 + '%'); if (u < 1) return requestAnimationFrame(va); b.classList.add('ok'); $('b', b).textContent = 'Acceso permitido'; $('span span', b).textContent = 'Torniquete 2 abierto'; var li = D.createElement('li'); li.className = 'nuevo'; li.innerHTML = '<time></time><span></span><em>Permitido</em>'; $('time', li).textContent = '19:2' + (n++ % 10); $('span', li).textContent = 'Torniquete 2, ' + como; var L = $('.bita', P); L.prepend(li); while (L.children.length > 2) L.lastChild.remove(); ocupa = false; })(t0); };
    b.addEventListener('click', entra); alLlegar(2, function () { setTimeout(entra, calma ? 0 : 3800); });
  })();
  (function () { var P = $('.enlaces'), L = $$('li', P), c = $('.cable .piezapie b'), toco = false; var va = function (l) { if (l.classList.contains('va')) return; l.classList.add('va'); $('button', l).textContent = 'Midiendo'; setTimeout(function () { l.classList.add('ok'); $('button', l).textContent = 'Pasa'; c.textContent = $$('.ok', P).length + ' de ' + L.length; }, calma ? 0 : 1150); }; L.forEach(function (l) { $('button', l).addEventListener('click', function () { toco = true; va(l); }); }); alLlegar(3, function () { setTimeout(function () { va(L[0]); setTimeout(function () { if (!toco) va(L[1]); }, 1500); }, calma ? 0 : 3400); }); })();
  (function () { var P = $('.fuego'), Z = $$('.plano button', P), T = $$('.pasitos li', P), r = []; var suena = function (z) { r.forEach(clearTimeout); r = []; Z.forEach(function (x) { x.classList.remove('suena'); }); T.forEach(function (x) { x.classList.remove('si'); }); z.classList.add('suena'); $('.piezapie span', P).textContent = 'Prueba en ' + z.textContent.toLowerCase(); T.forEach(function (t, i) { r.push(setTimeout(function () { t.classList.add('si'); }, calma ? 0 : 350 + i * 750)); }); r.push(setTimeout(function () { z.classList.remove('suena'); $('.piezapie span', P).textContent = 'Todo en orden. Toca otra zona.'; }, 5200)); }; Z.forEach(function (z) { z.addEventListener('click', function () { suena(z); }); }); alLlegar(4, function () { r.push(setTimeout(function () { suena(Z[2]); }, calma ? 0 : 3600)); }); })();
  (function () { var L = $$('.todo .bita li'); L.forEach(function (l) { l.style.visibility = 'hidden'; }); alLlegar(5, function () { L.forEach(function (l, i) { setTimeout(function () { l.style.visibility = ''; l.classList.add('nuevo'); }, calma ? 0 : 1500 + i * 650); }); }); })();

  /* ---------- fotos de obra ---------- */
  var tira = $('.tira'), visor = $('#visor'), vt = $('.visor__tira'), vistas = [];
  $$('.filtros button').forEach(function (b) { b.addEventListener('click', function () { $$('.filtros button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); $$('button', tira).forEach(function (f) { f.hidden = b.dataset.f !== 'todo' && f.dataset.c !== b.dataset.f; }); tira.scrollLeft = 0; }); });
  tira.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; vistas = $$('button:not([hidden])', tira); vt.textContent = ''; vistas.forEach(function (x) { var f = D.createElement('figure'), i = new Image(); i.loading = 'lazy'; i.alt = $('span', x).textContent; i.src = $('img', x).dataset.g; f.append(i); vt.append(f); }); abre(visor); vt.scrollLeft = vistas.indexOf(b) * vt.clientWidth; cual(); });
  function cual() { var i = Math.round(vt.scrollLeft / (vt.clientWidth || 1)); if (!vistas[i]) return; $('#v-que').textContent = $('span', vistas[i]).textContent; $('#v-num').textContent = (i + 1) + ' de ' + vistas.length; }
  vt.addEventListener('scroll', cual, { passive: true }); vt.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); vt.scrollBy({ left: d * vt.clientWidth, behavior: suave }); } });

  /* ---------- cotización en tres pasos ---------- */
  var ped = $('#pedido'), pasos = $$('.paso', ped), sig = $('#sigue'), atras = $('#atras'), n = 0, val = function (id) { return $('#' + id).value.trim(); };
  var elegidos = function () { return $$('.elige input:checked', ped).map(function (i) { return i.value; }); };
  function pon(k, foco) { n = k; pasos.forEach(function (p, i) { p.hidden = i !== k; }); $$('.avance i', ped).forEach(function (x, i) { x.classList.toggle('si', i <= k); }); atras.hidden = k === 0 || k === 3; sig.hidden = k === 3; $('#listo-pie').hidden = k !== 3; $('.avance', ped).setAttribute('aria-valuenow', Math.min(3, k + 1)); listo(); $('.corre', ped).scrollTop = 0; if (foco) $('h2', pasos[k]).focus({ preventScroll: true }); }
  function listo() { var e = elegidos(); sig.disabled = n === 0 && !e.length; sig.textContent = n === 2 ? 'Revisar solicitud' : n === 0 && e.length > 1 ? 'Continuar con ' + e.length : 'Continuar'; }
  $$('.elige input', ped).forEach(function (i) { i.addEventListener('change', listo); });
  $$('[data-cotiza]').forEach(function (b) { b.addEventListener('click', function () { if (n === 3) pon(0); if (b.dataset.cotiza) $$('.elige input', ped).forEach(function (i) { if (i.value === b.dataset.cotiza) i.checked = true; }); pon(n); var va = function () { abre(ped); }; if (abiertas.length) cierra(va); else va(); }); });
  function mal(id, t) { var i = $('#' + id), s = $('#' + id + '-e'); i.setAttribute('aria-invalid', !!t); s.textContent = t; s.classList.toggle('mal', !!t); return !!t; }
  function revisa() { var c = val('q-medio'), m = [mal('q-nombre', val('q-nombre') ? '' : 'Escribe tu nombre.'), mal('q-medio', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) || c.replace(/\D/g, '').length >= 10 && !/[@a-z]/i.test(c) ? '' : 'Escribe un teléfono de 10 dígitos o un correo.')]; if (m[0]) $('#q-nombre').focus(); else if (m[1]) $('#q-medio').focus(); return !m[0] && !m[1]; }
  ['q-nombre', 'q-medio'].forEach(function (i) { $('#' + i).addEventListener('input', function () { if (this.getAttribute('aria-invalid') === 'true') mal(i, ''); }); });
  function sigue() { if (n === 2) { if (!revisa()) return; var r = $('.resumen', ped); r.textContent = ''; [['Necesitas', elegidos().join(', ')], ['Tu proyecto', val('q-que') || 'Por platicar'], ['Dónde', val('q-donde') || 'Por definir'], ['Te buscamos en', val('q-nombre') + ', ' + val('q-medio')]].forEach(function (x) { var d = D.createElement('div'), t = D.createElement('dt'), v = D.createElement('dd'); t.textContent = x[0]; v.textContent = x[1]; d.append(t, v); r.append(d); }); } pon(n + 1, true); }
  sig.addEventListener('click', sigue); atras.addEventListener('click', function () { pon(n - 1, true); }); $('form', ped).addEventListener('submit', function (e) { e.preventDefault(); if (!sig.disabled) sigue(); }); $('#corrige').addEventListener('click', function () { pon(0, true); });

  encuadra(); lee(); requestAnimationFrame(function () { requestAnimationFrame(function () { pista.classList.add('lista'); }); });
  window.__sitio = { estado: function () { return Object.assign(V.estado(), { parada: parada, modo: modo }); }, a: a };
})();
