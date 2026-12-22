/**
 * Fechas de la temporada navideña.
 *
 * - Los árboles se pueden crear hasta el 25 de diciembre.
 * - Del 26 al 31 de diciembre no se crean árboles.
 * - Desde el 1 de enero se pueden volver a crear.
 * - Los regalos de un árbol se abren el 25 de diciembre y se pueden ver
 *   hasta el 31; el 1 de enero se cierra la temporada y se limpia lo antiguo.
 *
 * Todo usa la hora local del servidor. ARBOL_FECHA_SIMULADA permite fijar la
 * fecha en los tests sin depender del día en que se ejecuten.
 */
function fechaActual() {
  const fijada = process.env.ARBOL_FECHA_SIMULADA;
  if (fijada) {
    const fecha = new Date(fijada);
    if (!Number.isNaN(fecha.getTime())) return fecha;
  }
  return new Date();
}

function calcularFechaApertura(ahora = fechaActual()) {
  const anio = ahora.getFullYear();
  const apertura = new Date(anio, 11, 25, 0, 0, 0, 0);
  const finDelDia = new Date(anio, 11, 26, 0, 0, 0, 0);
  // Si ya pasó el 25, el árbol es para la Navidad siguiente.
  if (ahora.getTime() >= finDelDia.getTime()) {
    return new Date(anio + 1, 11, 25, 0, 0, 0, 0);
  }
  return apertura;
}

function puedeAbrirse(fechaApertura, ahora = fechaActual()) {
  if (!fechaApertura) return false;
  return ahora.getTime() >= new Date(fechaApertura).getTime();
}

function finTemporada(fechaApertura) {
  const inicio = new Date(fechaApertura);
  if (Number.isNaN(inicio.getTime())) return null;
  return new Date(inicio.getFullYear() + 1, 0, 1, 0, 0, 0, 0);
}

/** Contenido visible solo entre el 25 de diciembre y el 31 de diciembre. */
function temporadaAbierta(fechaApertura, ahora = fechaActual()) {
  const inicio = new Date(fechaApertura);
  const fin = finTemporada(fechaApertura);
  if (!fin || Number.isNaN(inicio.getTime())) return false;
  return ahora.getTime() >= inicio.getTime() && ahora.getTime() < fin.getTime();
}

/** Del 26 al 31 de diciembre no se puede crear ningún árbol. */
function puedeCrearArbol(ahora = fechaActual()) {
  return !(ahora.getMonth() === 11 && ahora.getDate() >= 26);
}

const formateadorLargo = new Intl.DateTimeFormat('es', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const formateadorCorto = new Intl.DateTimeFormat('es', {
  day: '2-digit',
  month: 'short',
});

function formatearFecha(fecha) {
  return formateadorLargo.format(new Date(fecha));
}

function formatearFechaCorta(fecha) {
  return formateadorCorto.format(new Date(fecha));
}

module.exports = {
  fechaActual,
  calcularFechaApertura,
  puedeAbrirse,
  finTemporada,
  temporadaAbierta,
  puedeCrearArbol,
  formatearFecha,
  formatearFechaCorta,
};
