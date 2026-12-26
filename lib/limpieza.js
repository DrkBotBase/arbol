const Arbol = require('../models/Arbol');
const { fechaActual, inicioDelAnio } = require('./fechas');

/**
 * Limpieza de temporadas pasadas: borra los árboles creados antes del 1 de
 * enero del año actual (hora de Colombia). Al ejecutarse el 1 de enero elimina
 * toda la temporada anterior; más tarde no toca los árboles nuevos.
 */
async function limpiarTemporadasAnteriores(ahora = fechaActual()) {
  const corte = inicioDelAnio(ahora);
  const resultado = await Arbol.deleteMany({ createdAt: { $lt: corte } });
  return resultado.deletedCount || 0;
}

/** Se ejecuta al arrancar y luego cada hora; el 1 de enero limpia la temporada. */
function programarLimpieza() {
  const ejecutar = () => {
    limpiarTemporadasAnteriores()
      .then((borrados) => {
        if (borrados > 0) {
          console.log(`Limpieza de temporada: ${borrados} árbol(es) antiguos eliminados.`);
        }
      })
      .catch((err) => {
        console.error('No se pudo limpiar la temporada anterior:', err.message);
      });
  };

  ejecutar();
  const intervalo = setInterval(ejecutar, 60 * 60 * 1000);
  intervalo.unref();
  return intervalo;
}

module.exports = { limpiarTemporadasAnteriores, programarLimpieza };
