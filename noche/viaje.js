/* Systmatic — motor del recorrido. Lo usan la versión de celular y la web.
   Es una sola toma continua. El dedo o la rueda solo eligen la parada; la toma se REPRODUCE hasta ella, así que se mueve a la
   velocidad natural del video y no a saltos. Hacia atrás, o a una parada lejana, funde con la fotografía de esa parada.
   Nunca queda un hueco: debajo del video siempre está la fotografía de la parada actual. */
(function (W) {
  'use strict';
  W.Viaje = function (o) {
    var v = o.video, P = o.paradas, N = P.length, D = document;
    var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
    var pos = 0, meta = 0, visto = -2, salto = null, enVista = true, arranco = false, sinVideo = quieto, movio = 0, tAntes = 0, ritmo = 0;
    var fotos = [], capa = [D.createElement('img'), D.createElement('img')], arriba = 0;
    capa.forEach(function (c) { c.className = 'v__foto'; c.alt = ''; c.decoding = 'async'; v.parentNode.insertBefore(c, v.nextSibling); });
    var foto = function (k) { if (!fotos[k]) { fotos[k] = new Image(); fotos[k].src = o.foto(k); } return fotos[k]; };
    var lista = function (k) { var f = foto(k); return f.decode ? f.decode().catch(function () {}) : Promise.resolve(); };
    var di = function (k) { if (k === visto) return; visto = k; o.muestra(k); };
    var anda = function (r) {
      if (Math.abs(ritmo - r) > .01) { ritmo = r; v.playbackRate = r; }
      if (!v.paused) return;
      var p = v.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') sinVideo = true; });
    };
    var para = function () { if (!v.paused) v.pause(); };
    var tapa = function (k) {                                  /* la fotografía entra encima, suave */
      return lista(k).then(function () {
        var c = capa[arriba = 1 - arriba], d = capa[1 - arriba]; c.src = foto(k).src; c.style.zIndex = 3; d.style.zIndex = 2; void c.offsetWidth; c.classList.add('si');
        return new Promise(function (r) { setTimeout(function () { d.classList.remove('si'); r(c); }, 420); });
      });
    };
    var destapa = function () { capa.forEach(function (c) { c.classList.remove('si'); }); };
    var salta = function (k) {
      if (salto === k) return; salto = k; para(); di(-1);
      tapa(k).then(function () {
        if (salto !== k) return;
        var fin = function () {
          if (salto !== k) return; v.removeEventListener('seeked', fin); clearTimeout(reloj); pos = k; salto = null; movio = performance.now(); di(k);
          if (!sinVideo && k > 0 && v.readyState >= 2 && Math.abs(v.currentTime - P[k][0]) < .3) { v.classList.add('si'); destapa(); }
        };
        var reloj = setTimeout(fin, sinVideo ? 0 : 1600);
        if (!sinVideo) { v.addEventListener('seeked', fin); try { v.currentTime = P[k][0] + .02; } catch (e) { fin(); } }
      });
    };
    /* el video aparece solo cuando ya pintó su primer cuadro; antes se ve la fotografía nítida de la portada */
    var asoma = function () { if (!arranco) { arranco = true; v.classList.add('si'); destapa(); } };
    if (v.requestVideoFrameCallback) { var cb = function () { if (!v.paused && salto === null) { asoma(); return; } v.requestVideoFrameCallback(cb); }; v.requestVideoFrameCallback(cb); }
    else v.addEventListener('timeupdate', function () { if (v.currentTime > .05 && salto === null) asoma(); });
    v.addEventListener('error', function () { sinVideo = true; });
    var vuelta = function (ahora) {
      requestAnimationFrame(vuelta);
      if (!enVista || D.hidden) { para(); return; }
      if (salto !== null) { if (salto !== meta) salta(meta); return; }
      if (sinVideo) { if (meta !== pos) salta(meta); else di(pos); return; }
      var t = v.currentTime; if (t !== tAntes) { tAntes = t; movio = ahora; }
      if (meta < pos || meta - pos > 2) { salta(meta); return; }
      if (meta > pos) {
        var llega = P[pos + 1][0];
        if (t >= llega - .02) { pos++; if (pos === meta) di(pos); return; }
        anda(t < P[pos][1] ? 2.4 : (meta - pos > 1 ? 1.7 : 1));
        di(t > llega - .7 && meta === pos + 1 ? pos + 1 : (t > P[pos][0] + .12 || pos ? -1 : visto));
        if (ahora - movio > 3000) { movio = ahora; salta(meta); }           /* la red no dio: se cambia con la fotografía, sin quedarse a medias */
        return;
      }
      di(pos); movio = ahora;
      if (pos > 0 && t < P[pos][1] - .05) anda(1); else para();
      /* si el equipo se trabó y la toma se pasó de la parada, vuelve a ella con un fundido en lugar de quedarse borrosa */
      if (pos > 0 && t > P[pos][1] + .85) salta(pos);
    };
    if ('IntersectionObserver' in W) new IntersectionObserver(function (e) { enVista = e[e.length - 1].isIntersecting; }).observe(o.escena);
    addEventListener('load', function () { for (var i = 1; i < N; i++) (function (i) { setTimeout(function () { foto(i); }, 900 + i * 250); })(i); });
    /* si el teléfono no dejó reproducir solo (modo de bajo consumo), el primer toque lo habilita */
    addEventListener('touchend', function () { if (sinVideo && !quieto && !v.error) { var p = v.play(); if (p && p.then) p.then(function () { sinVideo = false; }, function () {}); } }, { passive: true });
    requestAnimationFrame(vuelta);
    return {
      ir: function (k) { k = Math.max(0, Math.min(N - 1, k)); if (k !== meta) { meta = k; movio = performance.now(); if (k > 0) v.preload = 'auto'; } },
      estado: function () { return { pos: pos, meta: meta, salto: salto, t: v.currentTime, visto: visto, sinVideo: sinVideo, fin: pos === meta && salto === null && (sinVideo || pos === 0 || v.currentTime >= P[pos][1] - .1) }; }
    };
  };
})(window);
