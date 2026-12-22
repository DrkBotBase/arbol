const express = require('express');
const bcrypt = require('bcryptjs');
const Arbol = require('../models/Arbol');
const {
  generarClave,
  normalizarClave,
  generarSlug,
} = require('../lib/claves');
const {
  calcularFechaApertura,
  puedeAbrirse,
  puedeCrearArbol,
  temporadaAbierta,
  formatearFecha,
} = require('../lib/fechas');
const {
  estaBloqueado,
  registrarFallo,
  limpiarIntentos,
} = require('../lib/intentos');
const {
  OPCIONES: OPCIONES_LOOK,
  ETIQUETAS: ETIQUETAS_LOOK,
  normalizarLook,
} = require('../lib/look');

const router = express.Router();
const MAX_REGALOS = 300;
const NOMBRE_VALIDO = /^[\p{L} ]{3,40}$/u;
const AVISO_PAUSA =
  'La creación de árboles está en pausa del 26 al 31 de diciembre. Vuelve a partir del 1 de enero.';
const SEO_PRODUCTO = {
  titulo: 'Árbol de Regalos',
  seoTitulo: 'Árbol de Regalos',
  seoDescripcion:
    'Crea tu árbol de Navidad, comparte el enlace y recibe mensajes envueltos como regalos. Se abren el 25 de diciembre.',
};

function limpiar(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function ponerFlash(req, tipo, mensaje, zona = 'abrir') {
  req.session.flash = { tipo, mensaje, zona };
}

function leerFlash(req) {
  const flash = req.session.flash;
  delete req.session.flash;
  return flash || null;
}

function enlaceCompartir(req, slug) {
  return `${req.protocol}://${req.get('host')}/arbol/${slug}`;
}

function noEncontrado(res) {
  return res
    .status(404)
    .render('404', { titulo: 'Árbol no encontrado', noindex: true });
}

router.get('/', (req, res) => {
  res.render('index', { titulo: 'Tarjetas para regalar', esHome: true });
});

// Vista propia del producto Árbol de Regalos.
router.get('/arbol', (req, res) => {
  res.render('producto-arbol', {
    ...SEO_PRODUCTO,
    errores: [],
    valores: {},
    creacionCerrada: !puedeCrearArbol(),
    esProducto: true,
  });
});

router.post('/arboles', async (req, res, next) => {
  try {
    const nombre = limpiar(req.body.nombre).replace(/\s+/g, ' ');

    if (!puedeCrearArbol()) {
      return res.status(403).render('producto-arbol', {
        ...SEO_PRODUCTO,
        errores: [AVISO_PAUSA],
        valores: { nombre },
        creacionCerrada: true,
        esProducto: true,
      });
    }

    const errores = [];

    if (!NOMBRE_VALIDO.test(nombre)) {
      errores.push(
        'El nombre debe tener entre 3 y 40 caracteres y solo puede contener letras y espacios.'
      );
    }
    if (errores.length) {
      return res.status(422).render('producto-arbol', {
        ...SEO_PRODUCTO,
        errores,
        valores: { nombre },
        creacionCerrada: false,
        esProducto: true,
      });
    }

    const clave = generarClave();
    const claveHash = await bcrypt.hash(normalizarClave(clave), 10);
    const fechaApertura = calcularFechaApertura();

    let arbol = null;
    for (let intento = 0; intento < 5 && !arbol; intento += 1) {
      try {
        arbol = await Arbol.create({
          nombre,
          slug: generarSlug(),
          claveHash,
          fechaApertura,
        });
      } catch (err) {
        // Colisión (muy improbable) del slug: se prueba otro.
        if (err.code !== 11000) throw err;
      }
    }
    if (!arbol) {
      throw new Error('No se pudo generar un enlace único. Inténtalo de nuevo.');
    }

    // La clave en claro vive solo en la sesión hasta mostrarse una vez.
    req.session.nuevaClave = { slug: arbol.slug, clave };
    res.redirect(`/arbol/${arbol.slug}?nuevo=1`);
  } catch (err) {
    next(err);
  }
});

router.get('/arbol/:slug', async (req, res, next) => {
  try {
    const arbol = await Arbol.findOne({ slug: req.params.slug });
    if (!arbol) return noEncontrado(res);

    let nuevaClave = null;
    if (req.session.nuevaClave && req.session.nuevaClave.slug === arbol.slug) {
      nuevaClave = req.session.nuevaClave.clave;
      delete req.session.nuevaClave;
    }

    const dueno = Boolean(
      req.session.duenos && req.session.duenos[arbol.slug]
    );
    const contenidoAbierto = dueno && temporadaAbierta(arbol.fechaApertura);
    const temporadaTerminada =
      puedeAbrirse(arbol.fechaApertura) &&
      !temporadaAbierta(arbol.fechaApertura);
    const look = normalizarLook(arbol.look || {});

    res.render('arbol', {
      titulo: `El árbol de ${arbol.nombre}`,
      seoTitulo: `Árbol de Navidad de ${arbol.nombre}`,
      seoDescripcion: `Déjale un regalo a ${arbol.nombre}: un mensaje envuelto que se abrirá el 25 de diciembre.`,
      arbol,
      dueno,
      contenidoAbierto,
      look,
      opcionesLook: OPCIONES_LOOK,
      etiquetasLook: ETIQUETAS_LOOK,
      nuevaClave,
      esArbol: true,
      flash: leerFlash(req),
      enlaceCompartir: enlaceCompartir(req, arbol.slug),
      fechaAperturaTexto: formatearFecha(arbol.fechaApertura),
      puedeAbrirAhora: puedeAbrirse(arbol.fechaApertura),
      temporadaTerminada,
      mostrarCompartir: dueno || Boolean(nuevaClave),
      // Todos ven las cajas; solo el dueño con la clave recibe los nombres.
      regalosMeta: arbol.regalos.map((regalo, indice) =>
        dueno
          ? { de: regalo.de, i: indice }
          : { i: indice }
      ),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/arbol/:slug/regalos', async (req, res, next) => {
  try {
    const arbol = await Arbol.findOne({ slug: req.params.slug });
    if (!arbol) return noEncontrado(res);

    const de = limpiar(req.body.de);
    const mensaje = limpiar(req.body.mensaje);

    if (de.length < 2) {
      ponerFlash(
        req,
        'error',
        'Escribe tu nombre para firmar el regalo.',
        'regalos'
      );
      return res.redirect(`/arbol/${arbol.slug}#regalos`);
    }
    if (!mensaje) {
      ponerFlash(req, 'error', 'El regalo necesita un mensaje.', 'regalos');
      return res.redirect(`/arbol/${arbol.slug}#regalos`);
    }
    if (arbol.regalos.length >= MAX_REGALOS) {
      ponerFlash(
        req,
        'error',
        'Este árbol ya tiene muchísimos regalos. No caben más.',
        'regalos'
      );
      return res.redirect(`/arbol/${arbol.slug}#regalos`);
    }

    arbol.regalos.push({
      de: de.slice(0, 40),
      mensaje: mensaje.slice(0, 500),
    });
    await arbol.save();
    const indice = arbol.regalos.length - 1;

    ponerFlash(
      req,
      'exito',
      `Tu regalo ya está debajo del árbol. Se abrirá el ${formatearFecha(
        arbol.fechaApertura
      )}.`,
      'regalos'
    );
    res.redirect(`/arbol/${arbol.slug}?regalo=${indice}#regalos`);
  } catch (err) {
    next(err);
  }
});

router.post('/arbol/:slug/abrir', async (req, res, next) => {
  try {
    const arbol = await Arbol.findOne({ slug: req.params.slug });
    if (!arbol) return noEncontrado(res);

    const ip = req.ip || req.socket.remoteAddress || 'desconocida';
    const bloqueo = estaBloqueado(ip);
    if (bloqueo.bloqueado) {
      const minutos = Math.max(1, Math.ceil(bloqueo.restanteMs / 60000));
      ponerFlash(
        req,
        'error',
        `Demasiados intentos fallidos. Espera ${minutos} minuto(s) antes de volver a probar.`
      );
      return res.redirect(`/arbol/${arbol.slug}#abrir`);
    }

    const clave = normalizarClave(req.body.clave);
    const correcta =
      clave.length > 0 && (await bcrypt.compare(clave, arbol.claveHash));

    if (!correcta) {
      const resultado = registrarFallo(ip);
      if (resultado.bloqueado) {
        ponerFlash(
          req,
          'error',
          'Demasiados intentos fallidos. La clave queda bloqueada durante 1 hora.'
        );
      } else {
        ponerFlash(
          req,
          'error',
          `Esa clave no es correcta. Revisa las letras y los números. Te quedan ${resultado.restantes} intento(s).`
        );
      }
      return res.redirect(`/arbol/${arbol.slug}#abrir`);
    }

    limpiarIntentos(ip);

    req.session.duenos = {
      ...(req.session.duenos || {}),
      [arbol.slug]: true,
    };

    if (temporadaAbierta(arbol.fechaApertura)) {
      ponerFlash(req, 'exito', '¡Clave correcta! Los regalos están abiertos.');
    } else if (puedeAbrirse(arbol.fechaApertura)) {
      ponerFlash(
        req,
        'exito',
        'Clave correcta. La temporada de regalos de este árbol ya terminó.'
      );
    } else {
      ponerFlash(
        req,
        'exito',
        `Clave correcta. Ya puedes ver quién te ha dejado regalos. Los mensajes se abrirán el ${formatearFecha(
          arbol.fechaApertura
        )}.`
      );
    }
    res.redirect(`/arbol/${arbol.slug}#abrir`);
  } catch (err) {
    next(err);
  }
});

router.post('/arbol/:slug/cerrar', (req, res) => {
  if (req.session.duenos) {
    delete req.session.duenos[req.params.slug];
  }
  res.redirect(`/arbol/${req.params.slug}#abrir`);
});

router.post('/arbol/:slug/personalizar', async (req, res, next) => {
  try {
    const arbol = await Arbol.findOne({ slug: req.params.slug });
    if (!arbol) return noEncontrado(res);

    const esDueno = Boolean(
      req.session.duenos && req.session.duenos[arbol.slug]
    );
    if (!esDueno) {
      ponerFlash(
        req,
        'error',
        'Entra con tu clave para personalizar el árbol.',
        'abrir'
      );
      return res.redirect(`/arbol/${arbol.slug}#abrir`);
    }

    arbol.look = normalizarLook(req.body, arbol.look || {});
    await arbol.save();

    ponerFlash(req, 'exito', 'Árbol actualizado.', 'personalizar');
    res.redirect(`/arbol/${arbol.slug}#personalizar`);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
