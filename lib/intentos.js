/**
 * Límite de intentos de clave por IP.
 * 8 fallos dentro de una hora bloquean la IP durante 1 hora.
 * Se guarda en memoria: se reinicia al reiniciar el servidor.
 */
const MAX_INTENTOS = 8;
const VENTANA_MS = 60 * 60 * 1000;
const BLOQUEO_MS = 60 * 60 * 1000;

const registros = new Map();

function aMilisegundos(ahora) {
  return ahora instanceof Date ? ahora.getTime() : Number(ahora);
}

function datos(ip, ahora) {
  let registro = registros.get(ip);
  if (!registro) {
    registro = { fallos: [], bloqueadoHasta: 0 };
    registros.set(ip, registro);
  }

  if (registro.bloqueadoHasta && ahora >= registro.bloqueadoHasta) {
    registro.bloqueadoHasta = 0;
    registro.fallos = [];
  }

  if (!registro.bloqueadoHasta) {
    registro.fallos = registro.fallos.filter(
      (instante) => ahora - instante < VENTANA_MS
    );
  }

  return registro;
}

function estaBloqueado(ip, ahora = Date.now()) {
  const instante = aMilisegundos(ahora);
  const registro = datos(ip, instante);

  if (registro.bloqueadoHasta > instante) {
    return { bloqueado: true, restanteMs: registro.bloqueadoHasta - instante };
  }
  return { bloqueado: false, restanteMs: 0 };
}

function registrarFallo(ip, ahora = Date.now()) {
  const instante = aMilisegundos(ahora);
  const registro = datos(ip, instante);

  registro.fallos.push(instante);

  if (registro.fallos.length >= MAX_INTENTOS) {
    registro.bloqueadoHasta = instante + BLOQUEO_MS;
    registro.fallos = [];
    return { bloqueado: true, restanteMs: BLOQUEO_MS, restantes: 0 };
  }

  return {
    bloqueado: false,
    restanteMs: 0,
    restantes: MAX_INTENTOS - registro.fallos.length,
  };
}

function limpiarIntentos(ip) {
  registros.delete(ip);
}

function _reiniciar() {
  registros.clear();
}

module.exports = {
  MAX_INTENTOS,
  VENTANA_MS,
  BLOQUEO_MS,
  estaBloqueado,
  registrarFallo,
  limpiarIntentos,
  _reiniciar,
};
