// Una sola cámara: plaza, fachada, portal y lobby viven en el mismo espacio y se dibujan en un solo lienzo.
// Unidades: pixeles de la foto de fachada. Origen: centro del portal, a la altura de los ojos; la fachada está en z = 0 y el lobby detrás.
(() => {
  const $ = q => document.querySelector(q), toma = $('.toma'), cuadro = $('.cuadro'), bases = [...document.querySelectorAll('.base')], t1 = $('.t1'), t2 = $('.t2'), som = $('.sombra'), alto = $('.alto'), wa = $('.toma .wa'), sis = $('.sis'), filas = [...sis.children], voz = [...t2.querySelectorAll('b')], senas = [...document.querySelectorAll('.senas p')];
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, tramo = (t, a, b) => lim((t - a) / (b - a)), sua = t => t * t * (3 - 2 * t);
  const D0 = 1991, HOR = 2554, CX = 1024.5, ALTO = 3948, TECHO = 1620, FI = 1365, HI = 1258, ZC = 10, ENTRA = 6.15, UNA = 1.6;   // distancias de las dos fotos
  let W, H, dpr, s0, L, hy0, hyX, ini, largo, meta = 0, p = -1, antes = 0, vivo = false, gl = null, listo = false, pal = 0, palIni = 0, cab = 70;

  /* ---------- lienzo ---------- */
  const lienzo = $('.vista'), marcas = $('.marcas2d'), g2 = marcas.getContext('2d');
  const VS = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
  const FS = `#version 300 es
precision highp float; out vec4 o;
uniform sampler2D tF, tL, tP, tG, tX; uniform vec2 uR, uC; uniform float uF, uD, uX[4], uV, uPal, uSub, uDim; uniform vec4 uPr, uS[3]; uniform float uI[3];
const float HOR = ${HOR}., PISO = 90.4;
vec4 tex(sampler2D t, vec2 px, vec2 tam, float d){ return textureLod(t, px / tam, max(0., log2(d))); }
float caja(vec2 p, vec2 a, vec2 b, float s){ vec2 q = smoothstep(a - s, a + s, p) * (1. - smoothstep(b - s, b + s, p)); return q.x * q.y; }
vec3 lobby(vec2 r){
  float z0 = -uD, tx = 251.6 / max(abs(r.x), 1e-5), ty = (r.y > 0. ? PISO : 250.7) / max(abs(r.y), 1e-5), tz = 494. - z0, t = min(tz, min(tx, ty)), zr = z0 + t - ${ZC}., m = 1.;
  if (t < tz) m = tx < ty ? 335. : max(r.y > 0. ? 156. : 272., ${FI}. * abs(r.x * t) / 1020.);
  float z = zr < m ? 2. * m - zr : zr;                                   // lo que la foto no alcanza a ver se completa con su reflejo
  vec2 q = vec2(1024. + ${FI}. * r.x * t / z, ${HI}. + ${FI}. * r.y * t / z);
  vec3 c = tex(tL, q, vec2(2048.), ${FI}. / z * t / uF).rgb;
  float k = 1. - .6 * uDim; for (int i = 0; i < 3; i++){ vec2 e = (q - uS[i].xy) / uS[i].zw; k = max(k, mix(k, 1.12, uI[i] * (1. - smoothstep(.55, 1.25, length(e))))); }
  return c * mix(1., k, step(.001, uDim));
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uR.y - gl_FragCoord.y), r = (px - uC) / uF;
  if (uD <= 0.) { o = vec4(lobby(r), 1.); return; }
  vec2 q = r * uD; float dens = uD / uF; vec3 c;
  if (q.y > PISO) {                                                       // plaza: es piso, no pared
    float t = PISO / r.y, z = t - uD, zp = ${D0}. + z; vec2 u = vec2(${CX} + ${D0}. * r.x * t / zp, HOR + ${D0}. * PISO / zp);
    c = tex(tF, u, vec2(2048., ${ALTO}.), ${D0}. / zp * t / uF).rgb;
    float cer = 1. - smoothstep(900., 1800., uD); if (cer > 0.) {            // de cerca, lo mojado refleja la fachada
      vec2 m = vec2(${CX} + q.x + sin(q.y * .21) * 1.2, HOR + 2. * PISO - q.y); vec3 e = textureLod(tF, m / vec2(2048., ${ALTO}.), max(0., log2(dens)) + 2.6).rgb; c = mix(c, c * .42 + e * .46 * (.55 + .9 * dot(c, vec3(.33))), cer);
    }
  } else {
    vec2 u = vec2(${CX} + q.x, HOR + q.y); c = tex(tF, u, vec2(2048., ${ALTO}.), dens).rgb;
    float s = max(dens * .6, .4), ed = max(caja(u, vec2(204., 1640.), vec2(1844., 2700.), s), max(caja(u, vec2(194., 1640.), vec2(1855., 1652.), s), max(caja(u, vec2(580., 1620.), vec2(1468., 1650.), s), caja(u, vec2(228., 1630.), vec2(1820., 1650.), s) * .8)));
    vec2 w = (u - uPr.xy - vec2(0., uSub)) / uPr.zw; if (w.x > 0. && w.x < 1. && w.y > 0. && w.y < 1.) c = mix(c, vec3(1.), textureLod(tP, w, max(0., log2(dens * 2048. / uPr.z))).a * uPal * (1. - ed));
    float por = caja(u, vec2(773., 2424.), vec2(1276.5, 2650.), max(dens * .6, .5));
    if (por > 0.) {                                                       // el lobby se ve desde la calle; las hojas de cristal se abren al llegar
      vec3 i = lobby(r); vec2 k = vec2(u.x - 1024.5, u.y - 2424.); float g = max(1.2, dens * .55), ab = 1. - clamp((uD - 170.) / 400., 0., 1.), ax = abs(k.x) - 256. * ab * ab * (3. - 2. * ab);
      float b = min(min(min(abs(ax - 46.5), abs(ax - 91.)), min(abs(ax - 131.), abs(ax - 173.))), min(abs(ax - 214.), abs(ax - 1.))), hy = min(abs(k.y - 71.), abs(k.y - 144.)), hoja = smoothstep(-dens, dens, ax);
      float mull = (1. - smoothstep(g * .7, g * 1.5, min(b, hy))) * hoja, lejos = smoothstep(420., 1500., uD);
      i = mix(i, i * vec3(1.10, .93, .70), lejos * .8); i = mix(i, i * .90 + vec3(.020, .024, .030), hoja * .8);
      c = mix(c, mix(i, vec3(.055, .045, .04), mull * .92), por);
    }
    if (uV > 0.) {                                                        // cristal transparente: los sistemas van detrás de la herrería
      float sube = (2650. - u.y) / 1030., lum = dot(c, vec3(.3, .6, .1)), her = smoothstep(.05, .2, lum), v = uV * ed * smoothstep(0., .12, uX[0] * 1.3 - sube + .1);
      vec2 a = vec2(u.x / 2048., (u.y - 1600.) / 2160.); float ld = max(0., log2(dens)); vec3 m = textureLod(tX, a, ld).rgb * ed; float cam = textureLod(tX, a + vec2(0., .5), ld).r * ed;
      vec3 g = mix(c, c * vec3(.60, .64, .72) + vec3(.008, .014, .022), v);
      float lx = abs(u.x - 660.) / 1160., rx = abs(u.x - 1392.) / 1160., h = .35 + .65 * her;
      g = mix(g, vec3(.33, .70, 1.), m.r * h * step(.0, sube) * smoothstep(0., .05, uX[0] * 1.75 - sube - lx * .7) * uV);
      g += vec3(.72, .88, 1.) * cam * smoothstep(0., .08, uX[1] * 1.15 - (1. - sube)) * uV;
      g = mix(g, vec3(1., .27, .20), m.g * h * smoothstep(0., .05, uX[2] * 1.75 - sube - rx * .7) * uV);
      g = mix(g, vec3(.30, .92, .56), m.b * smoothstep(0., .08, uX[3] * 1.15 - sube) * uV);
      c = mix(g, c * vec3(.62, .68, .78), (1. - ed) * uV);
    }
  }
  if (uD > 540.) {                                                        // personas en la plaza, a su propia distancia
    float t = uD - 523.; vec2 P = r * t, u = vec2(${CX} + ${D0}. * P.x / 1468., HOR + ${D0}. * P.y / 1468.) - vec2(1130., 2598.);
    if (u.x > 0. && u.x < 110. && u.y > 0. && u.y < 90.) { vec4 a = textureLod(tG, u / vec2(110., 90.), max(0., log2(${D0}. / 1468. * t / uF * 4.))); c = mix(c, a.rgb / max(a.a, .001), a.a * smoothstep(545., 640., uD)); }
  }
  o = vec4(c, 1.);
}`;
  let U = {}, prog, fotos = {}, letrero;
  const trae = src => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = src; });
  function textura(n, src, rep) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, n === 3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); const w = rep ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE; [[gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k[0], k[1])); }
  function palabra() { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2048; x.font = "800 500px 'Sofia Sans Extra Condensed','Arial Narrow',sans-serif"; const m = x.measureText('SEGURIDAD'), an = m.width, f = 500 * 2010 / an; c.height = Math.ceil(f * .76); x.font = `800 ${f}px 'Sofia Sans Extra Condensed','Arial Narrow',sans-serif`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText('SEGURIDAD', 1024, f * .73); return { c, cap: f * .7, f }; }
  // Los cuatro sistemas, trazados sobre los pisos reales de la foto. Rojo: cableado, verde: incendio, azul: accesos; abajo: cámaras
  function sistemas() {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2048; c.height = 2160; x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 2160); x.globalCompositeOperation = 'lighter'; x.lineCap = 'butt'; x.lineJoin = 'round';
    const Y = y => y + 900 - 1600, pisos = [752, 849, 936, 1022, 1109, 1195, 1282, 1369, 1456, 1542], lin = (col, w, pts) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); pts.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, Y(b))); x.stroke(); };
    for (let i = 0; i < 6; i++) lin('#f00', 5, [[636 + i * 9, 1700], [636 + i * 9, 776]]);
    pisos.forEach((y, n) => { const t = y + 24; for (let i = 0; i < 2; i++) lin('#f00', 3.5, [[214, t + i * 7], [1834, t + i * 7]]); for (let a = 260 + (n % 3) * 17; a < 1820; a += 61) lin('#f00', 3, [[a, t + 8], [a, t + 44]]); });
    lin('#0f0', 11, [[1392, 1712], [1392, 762]]); pisos.forEach((y, n) => { lin('#0f0', 6, [[214, y + 13], [1834, y + 13]]); for (let a = 236 + (n % 2) * 40; a < 1830; a += 92) { lin('#0f0', 4, [[a, y + 13], [a, y + 23]]); lin('#0f0', 4, [[a - 6, y + 24], [a + 6, y + 24]]); } }); x.fillStyle = '#0f0'; x.fillRect(1376, Y(1650), 32, 34);
    pisos.slice(1).forEach((y, n) => [430, 1024, 1575].forEach(a => { const b = (pisos[n + 2] || 1628) - 6; lin('#00f', 5, [[a - 17, b], [a - 17, b - 50], [a + 17, b - 50], [a + 17, b]]); x.fillStyle = '#00f'; x.fillRect(a + 24, Y(b - 32), 8, 13); }));
    [692, 777, 861, 942, 1024, 1106, 1186, 1272, 1358].forEach(a => lin('#00f', 6, [[1024 + (a - 1024) * .58, 1742], [1024 + (a - 1024) * .58, 1712]])); lin('#00f', 5, [[963, 1742], [963, 1668], [1086, 1668], [1086, 1742]]);
    pisos.forEach((y, n) => (n % 2 ? [300, 660, 1210, 1700] : [480, 900, 1430, 1790]).forEach((a, i) => { const s = i % 2 ? -1 : 1, by = Y(y + 14) + 1080, fin = 62, k = x.createLinearGradient(0, by, 0, by + fin); k.addColorStop(0, 'rgba(255,0,0,.75)'); k.addColorStop(1, 'rgba(255,0,0,.03)'); x.fillStyle = k; x.beginPath(); x.moveTo(a, by); x.lineTo(a + s * 20, by + fin); x.lineTo(a + s * 118, by + fin); x.fill(); x.fillStyle = '#f00'; x.beginPath(); x.arc(a, by, 9, 0, 7); x.fill(); }));
    [820, 1229].forEach(a => { const by = Y(1535) + 1080, s = a < 1024 ? 1 : -1, k = x.createLinearGradient(0, by, 0, by + 200); k.addColorStop(0, 'rgba(255,0,0,.6)'); k.addColorStop(1, 'rgba(255,0,0,0)'); x.fillStyle = k; x.beginPath(); x.moveTo(a, by); x.lineTo(a - s * 40, by + 200); x.lineTo(a + s * 210, by + 200); x.fill(); x.fillStyle = '#f00'; x.beginPath(); x.arc(a, by, 11, 0, 7); x.fill(); });
    return c;
  }
  function arranca() {
    gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return false;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['uR', 'uC', 'uF', 'uD', 'uX', 'uV', 'uPal', 'uSub', 'uDim', 'uPr', 'uS', 'uI'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); }); ['tF', 'tL', 'tP', 'tG', 'tX'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(prog, n), i));
    textura(0, fotos.f); textura(1, fotos.l, true); textura(2, letrero.c); textura(3, fotos.g); textura(4, sistemas()); return true;
  }

  /* ---------- encuadres ---------- */
  function medir() {
    W = cuadro.clientWidth; H = cuadro.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (W * H))); const vis = $('.capa').clientHeight, vert = W < H; cab = $('.barra').getBoundingClientRect().height;
    [lienzo, marcas].forEach(c => { const w = Math.round(W * dpr), h = Math.round(H * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } });
    s0 = Math.max(W / 2048 * (vert ? 1.18 : 1), H / (ALTO - 90)); const ancho = Math.min(W * (W < 900 ? .92 : .935) / s0, 2000), cap = (letrero ? letrero.cap / 2010 : .2) * ancho;
    const techo = Math.max(cab + (vert ? 26 : 14) + cap * .87 * s0, vert ? vis * .36 : 0), y0 = lim(techo - TECHO * s0, H - ALTO * s0, 0), alt = (2650 - TECHO) * s0;
    hy0 = y0 + HOR * s0; hyX = vert ? hy0 : Math.max(cab + 6, (H - alt) / 2) + (HOR - TECHO) * s0;
    bases.forEach(b => { b.style.width = 2048 * s0 + 'px'; b.style.left = W / 2 - CX * s0 + 'px'; b.style.top = y0 + 'px'; });
    const S = Math.max(W, H), k = S / 2048; L = { k, y: -Math.max(0, Math.min(S - H, vert ? (S - H) / 2 : Math.min(1560 - H / k, 425) * k)) };
    if (letrero) { const e = ancho / 2010; L.pr = [CX - 1024 * e, TECHO + cap * .13 - letrero.f * .73 * e, 2048 * e, letrero.c.height * e]; }
    // el equipo que se señala en el lobby depende de lo que alcanza a verse
    const ve = c => c.find(([, y]) => { const Y = L.y + y * k; return Y > cab + 22 && Y < H * .8; }) || c.at(-1); L.eq = [ve([[1024, 507], [1024, 1108]]), [1024, 1500], ve([[1024, 235], [1024, 797]])];
    const tr = t2.getBoundingClientRect().top - cuadro.getBoundingClientRect().top; L.sin = L.y + 1455 * k - 24 > Math.min(tr - 6 + (W >= 900 ? 1e4 : 0), H - 40);
    ini = toma.offsetTop; largo = toma.offsetHeight - H; p = -1; mover();
  }
  function camara(u, r) {
    const e = tramo(u, 2.45, 4.9), z = mix(e, sua(e), .5), v = tramo(u, 4.9, ENTRA), a = 150, ini = D0 / (1 + .035 * sua(tramo(u, 0, 2.45)));
    const d = (ini + a) * Math.pow((a - ZC) / (ini + a), z) - a - 16 * v; let F = Math.exp(mix(Math.log(D0 * s0), Math.log(FI * L.k), z)), cy = mix(mix(hy0, hyX, sua(tramo(u, .1, .75))), L.y + HI * L.k, sua(tramo(z, 0, .86)));
    const s = tramo(r, 0, .62), f = 1 + .7 * s * s * (3 - 2 * s); F *= f; cy = H * .55 + (cy - H * .55) * f; return { d, F, cx: W / 2, cy };
  }
  const enLobby = (c, x, y) => { const techo = y < 551, piso = y > 1513, zr = techo ? 250.7 * FI / (HI - y) : piso ? 90.4 * FI / (y - HI) : 484, X = (x - 1024) * zr / FI, Y = (y - HI) * zr / FI, t = zr + ZC + c.d; return [c.cx + c.F * X / t, c.cy + c.F * Y / t]; };

  const esc = [...document.querySelectorAll('.esc')].map(e => ({ e, f: e.querySelector('.esc__foto'), t: e.querySelector('.esc__txt') }));
  const sale = (r, i) => { const u = tramo(r, i, i + .62); return u * u * (3 - 2 * u); };
  function niveles(r) {
    esc.forEach(({ e, f, t }, i) => {
      const u = sale(r, i), fuera = i < esc.length - 1 && r >= i + 1.64, ve = r > i && !fuera; e.style.visibility = ve ? 'visible' : 'hidden'; if (!ve) return;
      e.style.opacity = tramo(r, i, i + .1); const a = Math.pow(u, 1.25), an = W >= 900 && W > H, izq = an ? (a < .62 ? mix(68, 46, a / .62) : mix(46, 0, (a - .62) / .38)) : mix(43, 0, a), der = an ? mix(20, 0, Math.min(1, a / .62)) : mix(43, 0, a);
      e.style.clipPath = u < 1 ? `inset(${mix(47, 0, a)}% ${der}% ${mix(36, 0, a)}% ${izq}%)` : 'none';
      f.style.transform = `scale(${mix(1.02, 1.1, tramo(r, i, i + 1)) * (1 + .7 * (i < esc.length - 1 ? sale(r, i + 1) : 0))})`;
      const v = tramo(r, i + .5, i + .72) * (i < esc.length - 1 ? 1 - tramo(r, i + 1, i + 1.14) : 1); t.style.opacity = v; t.style.transform = `translateY(${(1 - v) * 18}px)`;
    });
  }
  function pinta(q0) {
    const u0 = q0 * largo / H, u = Math.min(ENTRA, u0), r = Math.max(0, (u0 - ENTRA) / UNA), c = camara(u, r), ido = 1 - tramo(r, 0, .12); niveles(r);
    const rx = [0, 1, 2, 3].map(i => tramo(u, .5 + i * .4, .98 + i * .4)), ver = tramo(u, .4, .6) * (1 - tramo(u, 2.4, 2.75)), luz = [0, 1, 2].map(i => sua(tramo(u, 4.95 + i * .36, 5.13 + i * .36))), dim = sua(tramo(u, 4.85, 5.05)) * ido;
    if (listo && r < .66) {
      gl.viewport(0, 0, lienzo.width, lienzo.height); gl.uniform2f(U.uR, lienzo.width, lienzo.height); gl.uniform2f(U.uC, c.cx * dpr, c.cy * dpr); gl.uniform1f(U.uF, c.F * dpr); gl.uniform1f(U.uD, c.d); gl.uniform1fv(U.uX, rx); gl.uniform1f(U.uV, ver); gl.uniform1f(U.uPal, pal * (W > H ? 1 - tramo(u, .3, .62) : 1)); gl.uniform1f(U.uSub, 0); gl.uniform1f(U.uDim, dim); gl.uniform4f(U.uPr, ...L.pr);
      const q = L.eq; gl.uniform4fv(U.uS, [q[0][0], q[0][1] + 20, 210, 170, 1024, 1500, 430, 170, q[2][0], q[2][1], 170, 130]); gl.uniform1fv(U.uI, luz.map(x => x * ido)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    dibuja(c, luz.map(x => x * ido), u);
    const act = Math.floor((u - .5) / .4); sis.style.opacity = tramo(u, .42, .56) * (1 - tramo(u, 2.4, 2.6)); sis.style.visibility = u > .4 && u < 2.6 ? 'visible' : 'hidden'; filas.forEach((f, i) => { f.style.opacity = i > act ? .32 : 1; f.style.setProperty('--v', rx[i]); });
    t1.style.opacity = 1 - tramo(u, .16, .4); t1.style.visibility = u > .4 ? 'hidden' : ''; const b = tramo(u, 4.8, 5) * ido; t2.style.opacity = b; t2.style.visibility = b ? 'visible' : 'hidden'; voz.forEach((x, i) => { x.style.opacity = mix(.34, 1, luz[i]); x.style.setProperty('--v', luz[i]); });
    wa.style.setProperty('--t', Math.max(1 - sua(tramo(u, 2.45, 2.8)), sua(tramo(u, 4.75, 5.05)))); som.style.opacity = Math.max(1 - tramo(u, 2.5, 3), tramo(u, 4.4, 4.85), .5) * (1 - tramo(r, .45, .62)); alto.style.opacity = tramo(u, .45, .8);
  }
  function dibuja(c, luz, u) {
    const hay = luz.some(x => x > 0); if (hay || marcas._con) { g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, marcas.width, marcas.height); } marcas._con = hay; senas.forEach((n, i) => { n.style.opacity = i === 1 && L.sin ? 0 : luz[i]; }); if (!hay) return;
    g2.setTransform(dpr, 0, 0, dpr, 0, 0); const P = (x, y) => enLobby(c, x, y), aro = (x, y, R, a, col = '#fff') => { g2.globalAlpha = a; g2.strokeStyle = col; g2.lineWidth = 1.75; g2.beginPath(); g2.arc(x, y, R, 0, 7); g2.stroke(); };
    const [cam, , hum] = L.eq, K = P(...cam), cerca = cam[1] < 600, A = P(cerca ? 560 : 760, 1650), B = P(cerca ? 1488 : 1290, 1650);
    if (luz[0]) { const ca = lim(luz[0] * (1 - .55 * luz[1])), gr = g2.createLinearGradient(0, K[1], 0, A[1]); gr.addColorStop(0, 'rgba(214,236,255,.26)'); gr.addColorStop(1, 'rgba(214,236,255,0)'); g2.globalAlpha = ca; g2.fillStyle = gr; const m = luz[0]; g2.beginPath(); g2.moveTo(K[0], K[1] + 8); g2.lineTo(mix(K[0], A[0], m), mix(K[1], A[1], m)); g2.lineTo(mix(K[0], B[0], m), mix(K[1], B[1], m)); g2.fill(); aro(K[0], K[1] + 1, 15, luz[0]); }
    if (luz[1]) { const col = '#4deb8f'; if (!L.sin) [[692, 861], [861, 1024], [1024, 1186]].forEach(([a, b]) => { const p1 = P(a + 14, 1476), p2 = P(b - 14, 1476); g2.globalAlpha = luz[1]; g2.strokeStyle = col; g2.lineWidth = 2; g2.beginPath(); g2.moveTo(...p1); g2.lineTo(mix(p1[0], p2[0], luz[1]), p1[1]); g2.stroke(); }); [1024, 1186, 1358].forEach(a => { const q = P(a, 1455); aro(q[0], q[1], 9, luz[1], col); }); }
    const S = P(...hum); if (luz[2]) { aro(S[0], S[1], 12, luz[2]); for (let i = 1; i < 3; i++) aro(S[0], S[1], 12 + i * 9 * luz[2], luz[2] * (.5 - i * .16)); }
    g2.globalAlpha = 1; const E = P(1024, 1455), pos = [[K[0] + 26, K[1]], [E[0] - 14, E[1] - 34], [S[0] + (W < 350 ? 24 : 44), S[1] + (W < 350 ? 48 : 0)]]; senas.forEach((n, i) => { n.style.transform = `translate3d(${pos[i][0]}px,${pos[i][1]}px,0) translate(${i === 1 ? '-100%' : '0'},-50%)`; });
  }

  /* ---------- movimiento ---------- */
  function sig(t) { const dt = Math.min(64, t - antes || 16); antes = t; const d = meta - p; p = Math.abs(d) < .00008 ? meta : p + d * (1 - Math.exp(-dt / 80)); if (palIni) pal = sua(lim((t - palIni) / 500)); pinta(p); if (p !== meta || (palIni && pal < 1)) requestAnimationFrame(sig); else vivo = false; }
  const anda = () => { if (!vivo) { vivo = true; antes = performance.now(); requestAnimationFrame(sig); } };
  function mover() { meta = lim((scrollY - ini) / largo); if (p < 0) { p = meta; pinta(p); return; } anda(); }
  medir(); addEventListener('scroll', mover, { passive: true }); let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0 || matchMedia('(pointer:fine)').matches) { w0 = innerWidth; medir(); } });
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); listo = false; lienzo.style.opacity = 0; }); lienzo.addEventListener('webglcontextrestored', () => { listo = arranca(); if (listo) { pinta(p); lienzo.style.opacity = 1; } });
  window.__listo = Promise.all([trae('img/fachada-sola.webp'), trae('img/lobby.webp'), trae('img/gente.webp'), document.fonts.load("800 100px 'Sofia Sans Extra Condensed'", 'SEGURIDAD').catch(() => 0)]).then(([f, l, g]) => { fotos = { f, l, g }; letrero = palabra(); listo = arranca(); medir(); if (!listo) return; pinta(p); lienzo.style.opacity = 1; palIni = performance.now(); anda(); });
  window.__pant = u => { palIni = 0; pal = 1; vivo = true; pinta(u * H / largo); };
})();
