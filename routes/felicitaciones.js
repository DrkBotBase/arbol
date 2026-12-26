const express = require('express');
const Felicitacion = require('../models/Felicitacion');
const {
  PLANTILLAS,
  CATEGORIAS,
  buscarPlantilla,
} = require('../data/plantillas');
const { generarSlug } = require('../lib/claves');
const { crearLimite } = require('../lib/limite');

const router = express.Router();
const limitarCreacion = crearLimite({ max: 4, ventanaMs: 10 * 60 * 1000 });
const PALETAS = ['original', 'calida', 'fria'];
const SEO_GALERIA = {
  seoTitulo: 'Felicitaciones',
  seoDescripcion:
    'Crea una felicitación con diseño, escribe tu mensaje y comparte un enlace único. 18 plantillas para cumpleaños, amor, logros y más.',
  seoImagen: '/og-felicitaciones.png',
};

function limpiar(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function noEncontrado(res) {
  return res
    .status(404)
    .render('404', { titulo: 'Tarjeta no encontrada', noindex: true });
}

function valoresIniciales(plantilla) {
  return {
    para: '',
    titulo: plantilla.ejemplo.titulo,
    mensaje: plantilla.ejemplo.mensaje,
    de: '',
    paleta: 'original',
    animacion: true,
  };
}

function urlTarjeta(req, slug) {
  const base = `${req.protocol}://${req.get('host')}`;
  return `${base}/t/${slug}`;
}

function urlWhatsapp(tarjeta, url) {
  const texto = `Te dejé una felicitación: «${tarjeta.titulo}». ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(texto)}`;
}

router.get('/felicitaciones', (req, res) => {
  const categoria = CATEGORIAS.some((c) => c.id === req.query.categoria)
    ? req.query.categoria
    : 'todas';

  const plantillas =
    categoria === 'todas'
      ? PLANTILLAS
      : PLANTILLAS.filter((p) => p.categoria === categoria);

  res.render('felicitaciones/galeria', {
    titulo: 'Felicitaciones',
    ...SEO_GALERIA,
    categorias: CATEGORIAS,
    categoriaActiva: categoria,
    plantillas,
  });
});

router.get('/felicitaciones/crear/:templateId', (req, res) => {
  const plantilla = buscarPlantilla(req.params.templateId);
  if (!plantilla) return noEncontrado(res);

  res.render('felicitaciones/editor', {
    titulo: `Crear ${plantilla.nombre}`,
    seoTitulo: `Crear ${plantilla.nombre}`,
    seoDescripcion: 'Personaliza tu felicitación y genera un enlace para compartirla.',
    noindex: true,
    plantilla,
    errores: [],
    valores: valoresIniciales(plantilla),
  });
});

router.post('/felicitaciones/crear', limitarCreacion, async (req, res, next) => {
  try {
    const plantilla = buscarPlantilla(limpiar(req.body.plantilla));
    if (!plantilla) return noEncontrado(res);

    const valores = {
      para: limpiar(req.body.para),
      titulo: limpiar(req.body.titulo),
      mensaje: limpiar(req.body.mensaje),
      de: limpiar(req.body.de),
      paleta: PALETAS.includes(req.body.paleta) ? req.body.paleta : 'original',
      animacion: req.body.animacion === '1',
    };

    const errores = [];
    if (valores.para.length > 40) {
      errores.push('El destinatario no puede superar los 40 caracteres.');
    }
    if (!valores.titulo) {
      errores.push('Escribe un título.');
    } else if (valores.titulo.length > plantilla.limiteTitulo) {
      errores.push(`El título no puede superar los ${plantilla.limiteTitulo} caracteres.`);
    }
    if (!valores.mensaje) {
      errores.push('Escribe un mensaje.');
    } else if (valores.mensaje.length > plantilla.limiteMensaje) {
      errores.push(`El mensaje no puede superar los ${plantilla.limiteMensaje} caracteres.`);
    }
    if (valores.de.length > 40) {
      errores.push('La firma no puede superar los 40 caracteres.');
    }

    if (errores.length) {
      return res.status(422).render('felicitaciones/editor', {
        titulo: `Crear ${plantilla.nombre}`,
        seoTitulo: `Crear ${plantilla.nombre}`,
        seoDescripcion: 'Personaliza tu felicitación y genera un enlace para compartirla.',
        noindex: true,
        plantilla,
        errores,
        valores,
      });
    }

    let tarjeta = null;
    for (let intento = 0; intento < 5 && !tarjeta; intento += 1) {
      try {
        tarjeta = await Felicitacion.create({
          slug: generarSlug(),
          plantilla: plantilla.id,
          categoria: plantilla.categoria,
          ...valores,
        });
      } catch (err) {
        if (err.code !== 11000) throw err;
      }
    }

    if (!tarjeta) {
      throw new Error('No se pudo generar un enlace único. Inténtalo de nuevo.');
    }

    res.redirect(`/t/${tarjeta.slug}?nueva=1`);
  } catch (err) {
    next(err);
  }
});

router.get('/t/:slug', async (req, res, next) => {
  try {
    const tarjeta = await Felicitacion.findOne({ slug: req.params.slug });
    if (!tarjeta) return noEncontrado(res);

    const plantilla =
      buscarPlantilla(tarjeta.plantilla) || PLANTILLAS[0];
    const url = urlTarjeta(req, tarjeta.slug);

    res.render('felicitaciones/tarjeta', {
      titulo: tarjeta.titulo,
      seoTitulo: tarjeta.para
        ? `${tarjeta.titulo} para ${tarjeta.para}`
        : tarjeta.titulo,
      seoDescripcion: tarjeta.mensaje.slice(0, 155),
      seoImagen: '/og-felicitaciones.png',
      plantilla,
      tarjeta: {
        para: tarjeta.para,
        titulo: tarjeta.titulo,
        mensaje: tarjeta.mensaje,
        de: tarjeta.de,
        paleta: tarjeta.paleta,
        animacion: tarjeta.animacion,
      },
      urlTarjeta: url,
      whatsappUrl: urlWhatsapp(tarjeta, url),
      nueva: req.query.nueva === '1',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
