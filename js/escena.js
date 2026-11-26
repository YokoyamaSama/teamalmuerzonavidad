/* Escena navideña compartida: cielo, luna, guirnalda, nieve, paisaje, árbol, trineo y Papá Noel. */
(function () {
  'use strict';
  var N = (window.Navidad = window.Navidad || {});
  var NS = 'http://www.w3.org/2000/svg';

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  }

  /* ---------- estrellas ---------- */
  function estrellas() {
    var c = el('div', 'estrellas');
    var n = innerWidth < 600 ? 70 : 140;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i');
      var z = (Math.random() * 2 + 1).toFixed(1);
      s.style.cssText = 'left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 62).toFixed(2) +
        '%;width:' + z + 'px;height:' + z + 'px;animation-delay:' + (Math.random() * 4).toFixed(2) +
        's;animation-duration:' + (2 + Math.random() * 3).toFixed(2) + 's';
      c.appendChild(s);
    }
    document.body.prepend(c);
    document.body.appendChild(el('div', 'luna'));
  }

  /* ---------- guirnalda de luces ---------- */
  function guirnalda() {
    var cont = el('div', 'guirnalda');
    document.body.appendChild(cont);
    function dibujar() {
      var W = Math.max(320, innerWidth), H = 64;
      var tramo = W < 600 ? 120 : 170;
      var n = Math.ceil(W / tramo);
      tramo = W / n;
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">';
      var focos = '', k = 0;
      for (var i = 0; i < n; i++) {
        var x0 = i * tramo, x1 = x0 + tramo, xm = x0 + tramo / 2, cy = 46;
        svg += '<path d="M' + x0 + ' 6 Q' + xm + ' ' + cy + ' ' + x1 + ' 6" stroke="#1b3a22" stroke-width="2.4" fill="none"/>';
        for (var t = 0.2; t < 0.95; t += 0.2) {
          var x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * xm + t * t * x1;
          var y = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * cy + t * t * 6;
          var col = k % 5, dl = ((k * 0.37) % 1.6).toFixed(2);
          focos += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')">' +
            '<rect x="-3" y="-1" width="6" height="6" rx="1" fill="#2c4a2e"/>' +
            '<ellipse class="foco c' + col + '" style="animation-delay:' + dl + 's" cx="0" cy="12" rx="5.5" ry="8"/></g>';
          k++;
        }
      }
      cont.innerHTML = svg + focos + '</svg>';
    }
    dibujar();
    var to;
    addEventListener('resize', function () { clearTimeout(to); to = setTimeout(dibujar, 200); });
  }

  /* ---------- nieve ---------- */
  function nieve() {
    var cv = el('canvas');
    cv.id = 'nieve';
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d'), copos = [], W, H, dpr;
    function medir() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    medir();
    addEventListener('resize', medir);
    var n = innerWidth < 600 ? 70 : 140;
    for (var i = 0; i < n; i++) copos.push(nuevo(true));
    function nuevo(ini) {
      return { x: Math.random() * W, y: ini ? Math.random() * H : -10, r: Math.random() * 2.6 + 0.8,
        v: Math.random() * 0.7 + 0.35, f: Math.random() * Math.PI * 2, a: Math.random() * 0.5 + 0.5 };
    }
    function paso() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < copos.length; i++) {
        var c = copos[i];
        c.y += c.v * (c.r / 2 + 0.6);
        c.f += 0.012;
        c.x += Math.sin(c.f) * 0.45;
        if (c.y > H + 10) copos[i] = nuevo(false);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,255,255,' + c.a + ')';
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }

  /* ---------- paisaje nevado ---------- */
  function casa(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<rect x="40" y="-62" width="12" height="26" fill="#5b2e22"/>' +
      '<circle class="humo" cx="46" cy="-70" r="7" fill="#e9eef8"/>' +
      '<circle class="humo" style="animation-delay:1.3s" cx="46" cy="-70" r="6" fill="#e9eef8"/>' +
      '<circle class="humo" style="animation-delay:2.6s" cx="46" cy="-70" r="5" fill="#e9eef8"/>' +
      '<rect x="0" y="-38" width="80" height="44" fill="#8a4630"/>' +
      '<path d="M-8 -36 L40 -74 L88 -36 Z" fill="#4a2a20"/>' +
      '<path d="M-10 -34 Q0 -46 10 -42 L40 -76 L70 -42 Q80 -46 90 -34 Q82 -40 74 -36 Q66 -42 58 -38 Q48 -44 40 -40 Q30 -44 22 -38 Q14 -42 6 -36 Q-2 -40 -10 -34Z" fill="#fff"/>' +
      '<rect class="ventana" x="10" y="-26" width="18" height="16" fill="#ffd56b"/>' +
      '<rect class="ventana" style="animation-delay:2s" x="52" y="-26" width="18" height="16" fill="#ffd56b"/>' +
      '<path d="M19 -26 V-10 M10 -18 H28 M61 -26 V-10 M52 -18 H70" stroke="#6b3524" stroke-width="2"/>' +
      '<rect x="33" y="-16" width="14" height="22" fill="#4a2318"/>' +
      '<circle cx="44" cy="-5" r="1.4" fill="#f5c542"/>' +
      '<g>' + [0, 1, 2, 3, 4, 5, 6].map(function (i) {
        return '<circle class="foco c' + (i % 5) + '" style="animation-delay:' + (i * 0.23).toFixed(2) + 's" cx="' + (2 + i * 12.6) + '" cy="-33" r="2.6"/>';
      }).join('') + '</g></g>';
  }
  function pino(x, y, s, nevado) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<rect x="-4" y="-6" width="8" height="12" fill="#4a2c1d"/>' +
      '<path d="M0 -70 L-22 -34 H-12 L-28 -8 H28 L12 -34 H22 Z" fill="#0f4a33"/>' +
      (nevado ? '<path d="M0 -70 L-9 -55 Q0 -60 9 -55Z M-14 -38 Q-4 -42 2 -37 Q8 -42 16 -37 L12 -34 H-12Z" fill="#fff"/>' : '') +
      '</g>';
  }
  function paisaje() {
    var s = '<svg viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice">' +
      '<path d="M0 190 Q150 120 300 175 T600 165 T900 150 T1200 170 V320 H0Z" fill="#b6c8e6"/>' +
      pino(120, 175, 0.55, true) + pino(170, 168, 0.45, true) + pino(690, 168, 0.5, true) + pino(1010, 162, 0.55, true) + pino(1060, 166, 0.42, true) +
      '<path d="M0 238 Q200 176 420 226 T820 214 T1200 226 V320 H0Z" fill="#dce7f8"/>' +
      casa(260, 226, 0.9) + casa(590, 222, 0.75) + casa(905, 222, 0.85) +
      pino(470, 232, 0.8, true) + pino(800, 226, 0.7, true) + pino(1110, 232, 0.85, true) +
      '<path d="M0 282 Q300 250 600 276 T1200 272 V320 H0Z" fill="#ffffff"/>' +
      pino(40, 296, 1.1, true) + pino(1160, 300, 1.05, true) +
      '</svg>';
    document.body.appendChild(el('div', 'paisaje', s));
  }

  /* ---------- árbol de navidad ---------- */
  function arbol() {
    var adornos = [[86, 92], [118, 104], [72, 140], [104, 150], [134, 162], [60, 196], [92, 206], [126, 214], [150, 226], [48, 246], [80, 258], [116, 262], [152, 270]];
    var cols = ['#ff3b4e', '#ffd23f', '#4fb3ff', '#ff8fd8', '#f4f8ff'];
    var s = '<svg viewBox="0 0 200 330">' +
      '<rect x="88" y="282" width="24" height="34" fill="#5b3420"/>' +
      '<rect x="66" y="306" width="68" height="20" rx="4" fill="#b3122a"/><rect x="96" y="306" width="8" height="20" fill="#f5c542"/>' +
      '<path d="M100 26 L50 120 Q100 108 150 120 Z" fill="#127a42"/>' +
      '<path d="M100 70 L30 190 Q100 172 170 190 Z" fill="#0f6b3a"/>' +
      '<path d="M100 120 L12 290 Q100 266 188 290 Z" fill="#0b5a30"/>' +
      '<path d="M66 102 Q100 118 136 104 M46 168 Q100 196 156 168 M30 240 Q100 272 172 240" stroke="#f5c542" stroke-width="3.5" fill="none" stroke-dasharray="2 5" stroke-linecap="round"/>' +
      '<path d="M50 120 Q60 112 70 118 Q80 110 90 116 Q100 108 110 116 Q120 110 130 118 Q140 112 150 120 Q100 108 50 120Z M30 190 Q44 180 58 188 Q72 178 86 186 Q100 176 114 186 Q128 178 142 188 Q156 180 170 190 Q100 172 30 190Z" fill="#fff" opacity=".9"/>' +
      adornos.map(function (a, i) {
        return '<circle class="adorno" style="animation-delay:' + (i * 0.31 % 2.2).toFixed(2) + 's" cx="' + a[0] + '" cy="' + a[1] + '" r="6.5" fill="' + cols[i % cols.length] + '"/>';
      }).join('') +
      '<polygon class="estrella-arbol" points="100,4 106,18 121,18 109,27 113,42 100,33 87,42 91,27 79,18 94,18" fill="#ffd23f" stroke="#fff3b0" stroke-width="1.5"/>' +
      '<g transform="translate(140 296)"><rect width="34" height="26" rx="2" fill="#2f7fd6"/><rect x="14" width="6" height="26" fill="#fff"/><rect y="9" width="34" height="6" fill="#fff"/></g>' +
      '<g transform="translate(26 300)"><rect width="30" height="22" rx="2" fill="#f5c542"/><rect x="12" width="6" height="22" fill="#d0142c"/></g>' +
      '</svg>';
    document.body.appendChild(el('div', 'arbol', s));
  }

  /* ---------- trineo volador ---------- */
  function reno(x, y, rudolph) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<line class="pata" x1="-14" y1="8" x2="-18" y2="28" stroke="#5a3418" stroke-width="4" stroke-linecap="round"/>' +
      '<line class="pata b" x1="-6" y1="8" x2="-2" y2="28" stroke="#5a3418" stroke-width="4" stroke-linecap="round"/>' +
      '<line class="pata" x1="10" y1="8" x2="14" y2="28" stroke="#5a3418" stroke-width="4" stroke-linecap="round"/>' +
      '<line class="pata b" x1="18" y1="8" x2="22" y2="28" stroke="#5a3418" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="2" cy="4" rx="26" ry="12" fill="#8a5528"/>' +
      '<path d="M22 -2 L32 -16" stroke="#8a5528" stroke-width="9" stroke-linecap="round"/>' +
      '<ellipse cx="38" cy="-20" rx="10" ry="7" fill="#8a5528"/>' +
      '<path d="M32 -26 L28 -40 M29 -34 L22 -38 M36 -27 L38 -42 M37 -35 L44 -38" stroke="#d9b98a" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
      '<circle cx="40" cy="-23" r="1.6" fill="#1b1b1b"/>' +
      (rudolph ? '<circle class="nariz-roja" cx="48" cy="-19" r="4.5" fill="#ff2a2a"/>' : '<circle cx="48" cy="-19" r="3" fill="#2a1a10"/>') +
      '<path d="M-22 0 Q-30 -6 -32 2" stroke="#8a5528" stroke-width="3" fill="none"/>' +
      '</g>';
  }
  function trineoSVG() {
    return '<svg viewBox="0 0 400 120">' +
      '<g>' + [0, 1, 2, 3, 4].map(function (i) {
        return '<circle class="chispa" style="animation-delay:' + (i * 0.22).toFixed(2) + 's" cx="' + (8 + i * 6) + '" cy="' + (78 + (i % 2) * 8) + '" r="' + (3 - i * 0.4) + '" fill="#ffe680"/>';
      }).join('') + '</g>' +
      '<path d="M112 72 Q190 58 250 66 M112 76 Q220 70 330 62" stroke="#c9a24a" stroke-width="1.5" fill="none"/>' +
      reno(250, 66, false) + reno(330, 58, true) +
      '<path d="M30 96 Q40 106 60 104 H128 Q146 104 150 92" stroke="#f5c542" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M44 92 L52 100 M120 92 L114 100" stroke="#f5c542" stroke-width="3"/>' +
      '<path d="M50 40 Q60 36 70 50 L58 50 Z" fill="#7a4a1e"/>' +
      '<path d="M38 52 Q34 30 52 26 Q70 24 72 46 Z" fill="#7a4a1e"/>' +
      '<path d="M40 58 H138 Q150 58 146 72 Q140 92 120 92 H50 Q38 92 36 78 Z" fill="#c8102e"/>' +
      '<path d="M40 58 H138" stroke="#f5c542" stroke-width="4"/>' +
      '<circle cx="104" cy="48" r="16" fill="#d0142c"/>' +
      '<circle cx="104" cy="30" r="9" fill="#f7cfae"/>' +
      '<path d="M95 32 Q104 50 113 32 Q104 38 95 32Z" fill="#fff"/>' +
      '<path d="M94 26 Q100 10 116 16 L122 22 L112 24 Z" fill="#d0142c"/><rect x="93" y="23" width="21" height="5" rx="2" fill="#fff"/><circle cx="123" cy="22" r="3.5" fill="#fff"/>' +
      '<path d="M114 46 Q128 44 136 62" stroke="#d0142c" stroke-width="7" stroke-linecap="round" fill="none"/>' +
      '</svg>';
  }
  function trineo() {
    var t = el('div', 'trineo', trineoSVG());
    document.body.appendChild(t);
    N.volarTrineo = function () {
      t.classList.remove('vuela');
      void t.offsetWidth;
      t.classList.add('vuela');
    };
  }

  /* ---------- Papá Noel ---------- */
  N.santaSVG = function () {
    return '<svg viewBox="0 0 200 262" aria-hidden="true"><g class="santa-todo">' +
      /* piernas */
      '<g class="pierna pierna-d"><rect x="106" y="196" width="24" height="40" fill="#b30f27"/><rect x="104" y="226" width="28" height="8" fill="#fff"/><path d="M100 234 H134 Q146 234 146 246 V250 H100 Z" fill="#1d1d1d"/></g>' +
      '<g class="pierna pierna-i"><rect x="70" y="196" width="24" height="40" fill="#c4122b"/><rect x="68" y="226" width="28" height="8" fill="#fff"/><path d="M54 246 Q54 234 66 234 H98 V250 H54 Z" fill="#262626"/></g>' +
      /* brazo derecho (saluda) — detrás del cuerpo */
      '<g class="brazo-d"><path d="M144 132 Q158 160 156 188" stroke="#b30f27" stroke-width="20" stroke-linecap="round" fill="none"/><rect x="146" y="182" width="21" height="8" rx="3" fill="#fff"/><circle cx="156" cy="196" r="10" fill="#1d1d1d"/></g>' +
      /* cuerpo */
      '<path d="M48 122 Q100 94 152 122 Q170 168 158 206 Q100 222 42 206 Q30 168 48 122 Z" fill="#d0142c"/>' +
      '<path d="M42 200 Q100 216 158 200 L160 214 Q100 232 40 214 Z" fill="#fff"/>' +
      '<rect x="96" y="118" width="9" height="86" fill="#fff"/>' +
      '<rect x="38" y="162" width="124" height="15" fill="#1d1d1d"/>' +
      '<rect x="86" y="158" width="28" height="23" rx="3" fill="none" stroke="#f5c542" stroke-width="4.5"/>' +
      /* cabeza */
      '<circle cx="100" cy="82" r="30" fill="#f7cfae"/>' +
      '<path d="M64 80 Q58 132 100 146 Q142 132 136 80 Q128 100 100 100 Q72 100 64 80 Z" fill="#fff"/>' +
      '<path d="M70 92 Q60 112 72 124 M130 92 Q140 112 128 124" stroke="#e8eef6" stroke-width="4" fill="none"/>' +
      '<circle cx="78" cy="88" r="6" fill="#f49ca6" opacity=".55"/><circle cx="122" cy="88" r="6" fill="#f49ca6" opacity=".55"/>' +
      '<ellipse class="ojo" cx="88" cy="78" rx="3.4" ry="4" fill="#2b1a10"/><ellipse class="ojo" cx="112" cy="78" rx="3.4" ry="4" fill="#2b1a10"/>' +
      '<path d="M80 70 Q88 64 95 69 M105 69 Q112 64 120 70" stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none"/>' +
      '<path d="M90 108 Q100 116 110 108 Q100 112 90 108 Z" fill="#8e1b22"/>' +
      '<path d="M100 98 Q86 88 72 100 Q86 106 100 101 Q114 106 128 100 Q114 88 100 98 Z" fill="#f4f6fa" stroke="#dfe5ee" stroke-width="1.2"/>' +
      '<circle cx="100" cy="91" r="6.5" fill="#ea8f8f"/>' +
      /* gorro */
      '<path d="M70 62 Q70 22 104 18 Q140 18 156 58 L148 64 Q138 42 126 40 Q132 50 130 60 Z" fill="#d0142c"/>' +
      '<rect x="64" y="54" width="72" height="16" rx="8" fill="#fff"/>' +
      '<circle cx="154" cy="64" r="10" fill="#fff"/>' +
      /* brazo izquierdo (entrega la carta) — delante */
      '<g class="brazo-i"><path d="M56 132 Q42 160 44 188" stroke="#c4122b" stroke-width="20" stroke-linecap="round" fill="none"/><rect x="33" y="182" width="21" height="8" rx="3" fill="#fff"/>' +
      '<g class="sobre-mano"><g transform="translate(28 188) rotate(-12)"><rect x="-4" y="0" width="34" height="23" rx="2" fill="#efdcb1" stroke="#c9a96a"/><path d="M-4 0 L13 13 L30 0" stroke="#c9a96a" fill="none"/><circle cx="13" cy="13" r="4" fill="#b3122a"/></g></g>' +
      '<circle cx="44" cy="196" r="10" fill="#262626"/></g>' +
      '</g></svg>';
  };

  N.crearSanta = function () {
    var s = el('div', 'santa', N.santaSVG() + '<div class="globo"></div>');
    document.body.appendChild(s);
    return s;
  };

  N.globo = function (santa, texto, ms) {
    var g = santa.querySelector('.globo');
    g.textContent = texto;
    g.classList.add('ver');
    clearTimeout(g._t);
    if (ms) g._t = setTimeout(function () { g.classList.remove('ver'); }, ms);
  };

  N.esperar = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  N.montarEscena = function (op) {
    op = op || {};
    estrellas();
    trineo();
    paisaje();
    if (op.arbol !== false) arbol();
    nieve();
    guirnalda();
    if (op.trineoCadaSeg) {
      setInterval(function () { N.volarTrineo(); }, op.trineoCadaSeg * 1000);
    }
  };
})();
