/* Cuenta regresiva al intercambio de regalos: miércoles 23/12/2026, 12:00 (hora de Paraguay, UTC-3).
   Uso: <div class="cuenta-regalos" data-cuenta-regalos></div> (agregar data-compacto para la versión chica)
   y <script src="js/cuenta.js"></script>. La frase cambia según cuánto falte. */
(function () {
  'use strict';
  var OBJETIVO = Date.parse('2026-12-23T12:00:00-03:00');
  var FIN_ALMUERZO = OBJETIVO + 3 * 36e5;   // hasta las 15:00 se considera «está pasando»
  var DIA = 864e5, HORA = 36e5;

  /* Tramos por días calendario que faltan (en hora de Paraguay). `cada` = cada cuánto rota la frase (ms). */
  var TRAMOS = [
    { desde: 15, cada: DIA, frases: [
      'Faltan {d}. Los duendes ya se enteraron. Vos todavía no compraste nada, ¿verdad?',
      'Quedan {d}. Tiempo de sobra… dijo toda la gente que terminó comprando el 22 a la noche.',
      '{D} para el intercambio. Santa sigue sin perdonarles, pero el regalo no se va a comprar solo.',
      'Faltan {d}. Es el momento ideal para buscar el regalo con calma. En realidad es el único momento.'
    ] },
    { desde: 8, cada: DIA, frases: [
      'Faltan {d}. Los duendes preguntaron en el grupo quién ya compró. Nadie contestó. Sospechoso.',
      'Faltan {d}. Si tu plan es «lo compro en el camino», el Polo Norte ya te abrió un expediente.',
      '{D}. Ya hay gente con el regalo envuelto. No vamos a decir quién. (Rolando.)',
      'Faltan {d}. Ya se siente el olor a pan dulce… y a pánico.'
    ] }
  ];
  var ULTIMA_SEMANA = {
    7: 'Una semana. 168 horas. Los duendes cuentan en horas porque son así de intensos.',
    6: '6 días. Si todavía no compraste, este es el momento de fingir que sí.',
    5: '5 días. Los renos ya están calentando. Vos deberías estar en el shopping.',
    4: '4 días. Se terminaron los «ya voy». Ahora es «ya fui».',
    3: '3 días. Envolvé ese regalo. Sí, con cinta. No, la bolsa del súper no cuenta.',
    2: 'Pasado mañana. Revisá la lista. Revisala otra vez. Santa lo hace dos veces, vos también.',
    1: 'MAÑANA. Dejá el regalo al lado de las llaves, del celular, de la puerta. Donde sea imposible olvidarlo.'
  };
  var HOY = [
    'ES HOY. Hoy descubrís quién te regaló, y vos descubrís si tu regalo pegó.',
    'Hoy es el día. Los duendes ya están en la oficina. Uno está escondido en la heladera.',
    'Faltan {h}. Que nadie diga «me lo olvidé en casa». NADIE.'
  ];
  var ULTIMA_HORA = [
    'Falta menos de una hora. Silencio en la sala. Que alguien ponga villancicos.',
    'Últimos minutos. Si escuchás cascabeles, no es tu celular.'
  ];
  var AHORA = '¡ES AHORA! Soltá el celular y andá a entregar ese regalo. 🎁';
  var DESPUES = 'Misión cumplida. El Team Almuerzo sobrevivió a otra Navidad. Santa lo está reconsiderando para 2027.';

  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  /* Días calendario entre hoy y el 23/12 en hora de Paraguay (UTC-3, sin horario de verano). */
  function diasCalendario(ahora) {
    var dia = function (t) { return Math.floor((t - 3 * HORA) / DIA); };
    return dia(OBJETIVO) - dia(ahora);
  }
  function elegir(lista, cada, ahora) { return lista[Math.floor(ahora / cada) % lista.length]; }

  function frase(ahora) {
    var ms = OBJETIVO - ahora;
    if (ahora >= FIN_ALMUERZO) return DESPUES;
    if (ms <= 0) return AHORA;
    var dc = diasCalendario(ahora), d = Math.floor(ms / DIA), h = Math.floor(ms / HORA);
    var f;
    if (ms < HORA) f = elegir(ULTIMA_HORA, 10 * 6e4, ahora);
    else if (dc <= 0) f = elegir(HOY, HORA, ahora);
    else if (ULTIMA_SEMANA[dc]) f = ULTIMA_SEMANA[dc];
    else {
      for (var i = 0; i < TRAMOS.length; i++) if (dc >= TRAMOS[i].desde) { f = elegir(TRAMOS[i].frases, TRAMOS[i].cada, ahora); break; }
    }
    var dias = plural(d, 'día', 'días');
    return f.replace('{d}', dias).replace('{D}', dias.charAt(0).toUpperCase() + dias.slice(1))
      .replace('{h}', plural(h, 'hora', 'horas'));
  }

  function dos(n) { return (n < 10 ? '0' : '') + n; }

  function montar(el) {
    var compacto = el.hasAttribute('data-compacto');
    el.classList.add('cuenta-regalos');
    if (compacto) el.classList.add('compacto');
    el.innerHTML =
      '<p class="cr-titulo">🎁 Intercambio de regalos · <b>miércoles 23 de diciembre, 12:00</b></p>' +
      '<div class="cuenta cr-reloj" aria-hidden="true"></div>' +
      '<p class="cr-frase" aria-live="polite"></p>';
    var reloj = el.querySelector('.cr-reloj'), txt = el.querySelector('.cr-frase');
    var ultima = '';
    function tic() {
      var ahora = Date.now(), ms = OBJETIVO - ahora;
      if (ms > 0) {
        var d = Math.floor(ms / DIA), h = Math.floor(ms / HORA) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
        reloj.hidden = false;
        reloj.innerHTML = [[d, d === 1 ? 'día' : 'días'], [dos(h), 'horas'], [dos(m), 'min'], [dos(s), 'seg']].map(function (x) {
          return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>';
        }).join('');
        el.classList.toggle('urgente', ms < 7 * DIA);
      } else {
        reloj.hidden = true;
        el.classList.remove('urgente');
      }
      var f = frase(ahora);
      if (f !== ultima) { txt.textContent = f; ultima = f; }
    }
    tic();
    setInterval(tic, 1000);
  }

  function iniciar() {
    var els = document.querySelectorAll('[data-cuenta-regalos]');
    for (var i = 0; i < els.length; i++) montar(els[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();

  window.CuentaRegalos = { frase: frase, OBJETIVO: OBJETIVO };
})();
