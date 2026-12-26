/**
 * Rate limit básico en memoria por IP.
 * Por defecto: 4 peticiones cada 10 minutos.
 */
function crearLimite({ max = 4, ventanaMs = 10 * 60 * 1000 } = {}) {
  const registros = new Map();

  function middleware(req, res, next) {
    const ip = req.ip || req.socket.remoteAddress || 'desconocida';
    const ahora = Date.now();

    let entrada = registros.get(ip);
    if (!entrada) {
      entrada = { tiempos: [] };
      registros.set(ip, entrada);
    }

    entrada.tiempos = entrada.tiempos.filter(
      (instante) => ahora - instante < ventanaMs
    );

    if (entrada.tiempos.length >= max) {
      const esperaMs = ventanaMs - (ahora - entrada.tiempos[0]);
      const minutos = Math.max(1, Math.ceil(esperaMs / 60000));
      return res.status(429).render('error', {
        titulo: 'Demasiadas tarjetas',
        noindex: true,
        mensaje: `Has creado varias tarjetas seguidas. Espera ${minutos} minuto(s) y vuelve a intentarlo.`,
      });
    }

    entrada.tiempos.push(ahora);
    next();
  }

  middleware._reiniciar = () => registros.clear();
  return middleware;
}

module.exports = { crearLimite };
