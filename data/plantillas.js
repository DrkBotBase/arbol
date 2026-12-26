const CATEGORIAS = [
  {
    id: 'cumpleanos',
    nombre: 'Cumpleaños',
    acento: '#e9c46a',
    decoracion: 'confeti',
    ejemplo: {
      titulo: 'Feliz cumpleaños',
      mensaje: 'Que este año venga lleno de cosas bonitas y de gente que te quiera.',
    },
  },
  {
    id: 'navidad',
    nombre: 'Navidad y Fin de Año',
    acento: '#2f7d5b',
    decoracion: 'nieve',
    ejemplo: {
      titulo: 'Feliz Navidad',
      mensaje: 'Que la magia de estos días te acompañe todo el año.',
    },
  },
  {
    id: 'amor',
    nombre: 'Amor y Aniversario',
    acento: '#c85151',
    decoracion: 'corazones',
    ejemplo: {
      titulo: 'Te quiero',
      mensaje: 'Gracias por ser mi persona favorita, incluso en los días grises.',
    },
  },
  {
    id: 'agradecimiento',
    nombre: 'Agradecimiento y Apoyo',
    acento: '#7fb69a',
    decoracion: 'hojas',
    ejemplo: {
      titulo: 'Gracias de verdad',
      mensaje: 'Por estar cuando hacía falta, sin que tuvieras que hacerlo.',
    },
  },
  {
    id: 'logros',
    nombre: 'Logros',
    acento: '#d9b45a',
    decoracion: 'destellos',
    ejemplo: {
      titulo: '¡Lo lograste!',
      mensaje: 'Mereces celebrar cada paso que te trajo hasta aquí.',
    },
  },
  {
    id: 'fechas',
    nombre: 'Fechas Especiales',
    acento: '#b06a8f',
    decoracion: 'flores',
    ejemplo: {
      titulo: 'Para ti',
      mensaje: 'Un detalle para recordarte lo especial que eres.',
    },
  },
];

const ESTILOS = [
  {
    id: 'minimalista',
    nombre: 'Minimalista',
    tipografia: 'serif',
    limiteTitulo: 54,
    limiteMensaje: 220,
    tema: (acento) => ({
      fondo: '#f7f1e3',
      texto: '#1c2a22',
      acento,
      borde: 'rgba(28, 42, 34, 0.18)',
    }),
  },
  {
    id: 'festiva',
    nombre: 'Festiva',
    tipografia: 'sans',
    limiteTitulo: 44,
    limiteMensaje: 180,
    tema: (acento) => ({
      fondo: `linear-gradient(150deg, ${acento} 0%, #10251c 100%)`,
      texto: '#fff8e8',
      acento: '#ffd166',
      borde: 'rgba(255, 248, 232, 0.25)',
    }),
  },
  {
    id: 'elegante',
    nombre: 'Elegante',
    tipografia: 'serif',
    limiteTitulo: 48,
    limiteMensaje: 200,
    tema: () => ({
      fondo: '#08140f',
      texto: '#f6efe1',
      acento: '#e9c46a',
      borde: 'rgba(233, 196, 106, 0.28)',
    }),
  },
];

const PLANTILLAS = [];

for (const categoria of CATEGORIAS) {
  for (const estilo of ESTILOS) {
    PLANTILLAS.push({
      id: `${categoria.id}-${estilo.id}`,
      categoria: categoria.id,
      categoriaNombre: categoria.nombre,
      estilo: estilo.id,
      estiloNombre: estilo.nombre,
      nombre: `${categoria.nombre} · ${estilo.nombre}`,
      tema: estilo.tema(categoria.acento),
      tipografia: estilo.tipografia,
      decoracion: categoria.decoracion,
      limiteTitulo: estilo.limiteTitulo,
      limiteMensaje: estilo.limiteMensaje,
      ejemplo: categoria.ejemplo,
    });
  }
}

function buscarPlantilla(id) {
  return PLANTILLAS.find((plantilla) => plantilla.id === id) || null;
}

module.exports = { CATEGORIAS, ESTILOS, PLANTILLAS, buscarPlantilla };
