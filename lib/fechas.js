const moment = require('moment-timezone');
require('moment/locale/es');

const ZONA_HORARIA = 'America/Bogota';
const FORMATO_LOCAL = 'YYYY-MM-DD HH:mm:ss';

/**
 * Fechas de la temporada navideña, siempre en hora de Colombia (America/Bogota).
 *
 * - Los árboles se pueden crear hasta el 25 de diciembre.
 * - Del 26 al 31 de diciembre no se crean árboles.
 * - Desde el 1 de enero se pueden volver a crear.
 * - Los regalos de un árbol se abren el 25 de diciembre a las 00:00 (hora
 *   colombiana) y se pueden ver hasta el 31; el 1 de enero se cierra la
 *   temporada y se limpia lo antiguo.
 *
 * ARBOL_FECHA_SIMULADA permite fijar la fecha en los tests; si no lleva zona,
 * se interpreta como hora de Colombia.
 */
function fechaActual() {
  const fijada = process.env.ARBOL_FECHA_SIMULADA;
  if (fijada) {
    const fecha = moment.tz(fijada, moment.ISO_8601, ZONA_HORARIA);
    if (fecha.isValid()) return fecha.toDate();
  }
  return new Date();
}

function inicioDelDia(textoLocal) {
  return moment.tz(textoLocal, FORMATO_LOCAL, ZONA_HORARIA);
}

function anioActual(ahora = fechaActual()) {
  return moment.tz(new Date(ahora), ZONA_HORARIA).year();
}

function calcularFechaApertura(ahora = fechaActual()) {
  const local = moment.tz(new Date(ahora), ZONA_HORARIA);
  const anio = local.year();
  const finDel25 = inicioDelDia(`${anio}-12-26 00:00:00`);
  // Si ya pasó el 25 (hora colombiana), el árbol es para la Navidad siguiente.
  const anioApertura = local.isBefore(finDel25) ? anio : anio + 1;
  return inicioDelDia(`${anioApertura}-12-25 00:00:00`).toDate();
}

function puedeAbrirse(fechaApertura, ahora = fechaActual()) {
  if (!fechaApertura) return false;
  const aperturaMs = new Date(fechaApertura).getTime();
  const ahoraMs = new Date(ahora).getTime();
  if (!Number.isFinite(aperturaMs) || !Number.isFinite(ahoraMs)) return false;
  return ahoraMs >= aperturaMs;
}

function finTemporada(fechaApertura) {
  if (!fechaApertura) return null;
  const inicio = moment.tz(new Date(fechaApertura), ZONA_HORARIA);
  if (!inicio.isValid()) return null;
  return inicioDelDia(`${inicio.year() + 1}-01-01 00:00:00`).toDate();
}

/** Contenido visible solo entre el 25 y el 31 de diciembre (hora colombiana). */
function temporadaAbierta(fechaApertura, ahora = fechaActual()) {
  if (!fechaApertura) return false;
  const inicioMs = new Date(fechaApertura).getTime();
  const ahoraMs = new Date(ahora).getTime();
  const fin = finTemporada(fechaApertura);
  if (!fin || !Number.isFinite(inicioMs) || !Number.isFinite(ahoraMs)) {
    return false;
  }
  return ahoraMs >= inicioMs && ahoraMs < fin.getTime();
}

/** Del 26 al 31 de diciembre no se puede crear ningún árbol (hora colombiana). */
function puedeCrearArbol(ahora = fechaActual()) {
  const local = moment.tz(new Date(ahora), ZONA_HORARIA);
  if (!local.isValid()) return false;
  return !(local.month() === 11 && local.date() >= 26);
}

function inicioDelAnio(ahora = fechaActual()) {
  const anio = anioActual(ahora);
  return inicioDelDia(`${anio}-01-01 00:00:00`).toDate();
}

function formatearFecha(fecha) {
  return moment
    .tz(new Date(fecha), ZONA_HORARIA)
    .locale('es')
    .format('D [de] MMMM [de] YYYY');
}

function formatearFechaCorta(fecha) {
  return moment
    .tz(new Date(fecha), ZONA_HORARIA)
    .locale('es')
    .format('DD MMM')
    .replace(/\.$/, '');
}

module.exports = {
  ZONA_HORARIA,
  fechaActual,
  anioActual,
  calcularFechaApertura,
  puedeAbrirse,
  finTemporada,
  temporadaAbierta,
  puedeCrearArbol,
  inicioDelAnio,
  formatearFecha,
  formatearFechaCorta,
};
