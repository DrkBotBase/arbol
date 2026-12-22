const Arbol = require('../models/Arbol');

/**
 * Limpieza de temporadas pasadas: borra los árboles creados antes del 1 de
 * enero del año actual. Al ejecutarse el 1 de enero elimina toda la temporada
 * anterior; más tarde no toca los árboles nuevos.
 */
async function limpiarTemporadasAnteriores(ahora = new Date()) {
  const corte = new Date(ahora.getFullYear(), 0, 1, 0, 0, 0, 0);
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
