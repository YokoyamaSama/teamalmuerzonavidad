/* Villancicos de dominio público sintetizados con Web Audio (cajita musical + cascabeles + bajo).
   Jingle Bells (J. L. Pierpont, 1857) y We Wish You a Merry Christmas (tradicional). */
(function () {
  'use strict';
  var N = (window.Navidad = window.Navidad || {});
  var SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };

  function frec(n) {
    var m = /^([A-G]#?)(\d)$/.exec(n);
    var midi = 12 * (+m[2] + 1) + SEMI[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  function pista(s) {
    return s.trim().split(/\s+/).map(function (t) { var p = t.split(':'); return [p[0], parseFloat(p[1])]; });
  }
  function acordes(lista, compas) {
    /* cada acorde ocupa un compás: [fundamental, quinta] */
    var out = [];
    lista.trim().split(/\s+/).forEach(function (a) {
      var p = a.split('/');
      if (compas === 4) { out.push([p[0], 2], [p[1], 2]); } else { out.push([p[0], 2], [p[1], 1]); }
    });
    return out;
  }

  var JB_ESTROFA =
    'G4:1 E5:1 D5:1 C5:1 G4:3 G4:0.5 G4:0.5 G4:1 E5:1 D5:1 C5:1 A4:4 ' +
    'A4:1 F5:1 E5:1 D5:1 B4:4 G5:1 G5:1 F5:1 D5:1 E5:4 ' +
    'G4:1 E5:1 D5:1 C5:1 G4:4 G4:1 E5:1 D5:1 C5:1 A4:3 A4:1 ' +
    'A4:1 F5:1 E5:1 D5:1 G5:1 G5:1 G5:1 G5:1 A5:1 G5:1 F5:1 D5:1 C5:2 R:2';
  var JB_ESTRIBILLO =
    'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:0.5 E5:4 ' +
    'F5:1 F5:1 F5:1.5 F5:0.5 F5:1 E5:1 E5:1 E5:0.5 E5:0.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ' +
    'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:0.5 E5:4 ' +
    'F5:1 F5:1 F5:1.5 F5:0.5 F5:1 E5:1 E5:1 E5:0.5 E5:0.5 G5:1 G5:1 F5:1 D5:1 C5:4';
  var WW =
    'D5:1 G5:1 G5:0.5 A5:0.5 G5:0.5 F#5:0.5 E5:1 E5:1 E5:1 A5:1 A5:0.5 B5:0.5 A5:0.5 G5:0.5 F#5:1 D5:1 D5:1 ' +
    'B5:1 B5:0.5 C6:0.5 B5:0.5 A5:0.5 G5:1 E5:1 D5:0.5 D5:0.5 E5:1 A5:1 F#5:1 G5:2 R:1';

  var CANCIONES = [
    { bpm: 150, cascabeles: true, mel: pista(JB_ESTROFA),
      bajo: acordes('C3/G2 C3/G2 C3/G2 F2/C3 F2/C3 G2/D3 G2/D3 C3/G2 C3/G2 C3/G2 C3/G2 F2/C3 F2/C3 G2/D3 G2/D3 C3/G2', 4) },
    { bpm: 150, cascabeles: true, mel: pista(JB_ESTRIBILLO),
      bajo: acordes('C3/G2 C3/G2 C3/G2 C3/G2 F2/C3 C3/G2 D3/A2 G2/D3 C3/G2 C3/G2 C3/G2 C3/G2 F2/C3 C3/G2 G2/D3 C3/G2', 4) },
    { bpm: 132, cascabeles: false, anacrusa: 1, mel: pista(WW),
      bajo: [['R', 1]].concat(acordes('G2/D3 C3/G2 A2/E3 D3/A2 E3/B2 C3/G2 D3/A2 G2/D3', 3)) }
  ];

  /* compila todo a una lista de eventos en segundos */
  var EVENTOS = [], DURACION = 0;
  (function compilar() {
    var t0 = 0;
    CANCIONES.forEach(function (c) {
      var b = 60 / c.bpm, t = 0;
      c.mel.forEach(function (n) {
        if (n[0] !== 'R') EVENTOS.push({ t: t0 + t * b, f: frec(n[0]), d: n[1] * b, i: 'm' });
        t += n[1];
      });
      var largo = t, tb = 0;
      c.bajo.forEach(function (n) {
        if (n[0] !== 'R' && tb < largo) EVENTOS.push({ t: t0 + tb * b, f: frec(n[0]), d: n[1] * b, i: 'b' });
        tb += n[1];
      });
      if (c.cascabeles) {
        for (var k = 0; k < largo; k += 0.5) EVENTOS.push({ t: t0 + k * b, i: 'c', v: k % 1 === 0 ? 1 : 0.55 });
      }
      t0 += largo * b + 0.6;
    });
    EVENTOS.sort(function (a, b) { return a.t - b.t; });
    DURACION = t0 + 0.8;
  })();

  var ctx, master, reverb, ruido, timer, inicioLoop = 0, idx = 0, sonando = false;
  var preferencia = (function () { try { return localStorage.getItem('navidad-musica'); } catch (e) { return null; } })();

  function prepararAudio() {
    if (ctx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    var comp = ctx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(ctx.destination);
    /* reverb sencilla */
    reverb = ctx.createConvolver();
    var len = ctx.sampleRate * 2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = ir.getChannelData(ch);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    reverb.buffer = ir;
    var wet = ctx.createGain();
    wet.gain.value = 0.28;
    reverb.connect(wet);
    wet.connect(master);
    ruido = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
    var r = ruido.getChannelData(0);
    for (var j = 0; j < r.length; j++) r[j] = Math.random() * 2 - 1;
  }

  function salida(nodo) { nodo.connect(master); nodo.connect(reverb); }

  function campanita(t, f, dur) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(0.9, dur * 1.6));
    salida(g);
    [[1, 1], [2, 0.32], [3.98, 0.1], [6.1, 0.04]].forEach(function (p) {
      var o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f * p[0];
      og.gain.value = p[1];
      o.connect(og); og.connect(g);
      o.start(t); o.stop(t + Math.max(1, dur * 1.7));
    });
  }
  function bajo(t, f, dur) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.42, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.95);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur);
  }
  function cascabel(t, v) {
    [0, 0.018, 0.04].forEach(function (dt, i) {
      var s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = ruido;
      bp.type = 'bandpass'; bp.frequency.value = 7500 + i * 900; bp.Q.value = 2.2;
      g.gain.setValueAtTime(0.0001, t + dt);
      g.gain.exponentialRampToValueAtTime(0.16 * v, t + dt + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0005, t + dt + 0.09);
      s.connect(bp); bp.connect(g); salida(g);
      s.start(t + dt); s.stop(t + dt + 0.12);
    });
  }

  function programar() {
    var ahora = ctx.currentTime;
    while (true) {
      if (idx >= EVENTOS.length) { idx = 0; inicioLoop += DURACION; }
      var e = EVENTOS[idx], t = inicioLoop + e.t;
      if (t > ahora + 0.25) break;
      if (t >= ahora - 0.05) {
        if (e.i === 'm') campanita(t, e.f, e.d);
        else if (e.i === 'b') bajo(t, e.f, e.d);
        else cascabel(t, e.v);
      }
      idx++;
    }
  }

  function notificar() {
    document.querySelectorAll('.btn-musica').forEach(function (b) {
      b.textContent = sonando ? '🔊' : '🔇';
      b.classList.toggle('apagada', !sonando);
      b.setAttribute('aria-label', sonando ? 'Apagar música' : 'Prender música');
    });
  }

  function encender() {
    prepararAudio();
    if (!ctx || sonando) return;
    if (ctx.state === 'suspended') ctx.resume();
    sonando = true;
    idx = 0;
    inicioLoop = ctx.currentTime + 0.15;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 1.2);
    timer = setInterval(programar, 40);
    notificar();
  }
  function apagar() {
    if (!ctx || !sonando) return;
    sonando = false;
    clearInterval(timer);
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
    notificar();
  }
  function guardar(v) { try { localStorage.setItem('navidad-musica', v); } catch (e) { /* sin almacenamiento */ } }

  N.musica = {
    /* arranca salvo que la persona la haya apagado antes */
    iniciar: function () { if (preferencia !== 'off') encender(); },
    alternar: function () {
      if (sonando) { apagar(); preferencia = 'off'; guardar('off'); }
      else { preferencia = 'on'; guardar('on'); encender(); }
    },
    get sonando() { return sonando; }
  };

  /* botón flotante + arranque en la primera interacción */
  N.botonMusica = function () {
    var b = document.createElement('button');
    b.className = 'btn-musica apagada';
    b.type = 'button';
    b.textContent = '🔇';
    b.setAttribute('aria-label', 'Prender música');
    b.addEventListener('click', function (ev) { ev.stopPropagation(); N.musica.alternar(); });
    document.body.appendChild(b);
    function primera() {
      document.removeEventListener('pointerdown', primera, true);
      document.removeEventListener('keydown', primera, true);
      N.musica.iniciar();
    }
    document.addEventListener('pointerdown', primera, true);
    document.addEventListener('keydown', primera, true);
  };
})();
