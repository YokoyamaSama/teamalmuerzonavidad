/* Descifrado en el navegador (WebCrypto): PBKDF2-SHA256 -> AES-GCM-256.
   Sin el código correcto (y el viernes, sin la palabra mágica) los datos son ilegibles. */
(function () {
  'use strict';
  var enc = new TextEncoder(), dec = new TextDecoder();

  function deB64(s) {
    var bin = atob(s), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  function normalizar(s) {
    return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  }
  function derivar(secreto, saltB64, iter) {
    return crypto.subtle.importKey('raw', enc.encode(secreto), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: deB64(saltB64), iterations: iter, hash: 'SHA-256' },
        base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    });
  }
  function abrir(llave, blob) {
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(blob.iv) }, llave, deB64(blob.ct))
      .then(function (pt) { return JSON.parse(dec.decode(pt)); })
      .catch(function () { return null; });
  }
  async function buscar(llave, blobs) {
    for (var i = 0; i < blobs.length; i++) {
      var r = await abrir(llave, blobs[i]);
      if (r) return r;
    }
    return null;
  }
  function llaveCruda(b64) {
    return crypto.subtle.importKey('raw', deB64(b64), 'AES-GCM', false, ['decrypt']);
  }

  window.Cripto = {
    disponible: !!(window.crypto && crypto.subtle),
    normalizar: normalizar,
    /* carta: la llave sale solo del código */
    abrirCarta: async function (codigo) {
      var D = window.DATOS;
      var k = await derivar(normalizar(codigo), D.saltCarta, D.iter);
      return buscar(k, D.cartas);
    },
    /* viernes: la llave sale del código + la palabra mágica */
    abrirViernes: async function (codigo, palabra) {
      var D = window.DATOS;
      var k = await derivar(normalizar(codigo) + ':' + normalizar(palabra), D.saltViernes, D.iter);
      var asignacion = await buscar(k, D.viernes);
      if (!asignacion) return null;
      var blobLista = D.listas[asignacion.lista];
      var lista = blobLista ? await abrir(await llaveCruda(asignacion.llave), blobLista) : null;
      return {
        de: asignacion.de, para: asignacion.para, items: lista ? lista.items : [],
        compras: lista && lista.compras ? lista.compras : [], fechaPrecios: lista ? lista.fechaPrecios : ''
      };
    }
  };
})();
