require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');

const arbolesRouter = require('./routes/arboles');
const felicitacionesRouter = require('./routes/felicitaciones');
const { programarLimpieza } = require('./lib/limpieza');
const { anioActual } = require('./lib/fechas');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/arbol_regalos';

if (!process.env.SESSION_SECRET) {
  console.warn(
    'Aviso: SESSION_SECRET no está definido. Usa una variable de entorno en producción.'
  );
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

app.use(
  session({
    secret:
      process.env.SESSION_SECRET || 'secreto-navideno-solo-para-desarrollo',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production' && process.env.HTTPS === '1',
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  })
);

app.use((req, res, next) => {
  res.locals.anio = anioActual();
  res.locals.baseUrl = `${req.protocol}://${req.get('host')}`;
  res.locals.rutaActual = req.originalUrl.split('?')[0];
  next();
});

app.use('/', arbolesRouter);
app.use('/', felicitacionesRouter);

app.get('/ping', (req, res) => {
  res.send('Pong');
});

app.use((req, res) => {
  res.status(404).render('404', { titulo: 'Página no encontrada', noindex: true });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return;
  res.status(500).render('error', {
    titulo: 'Algo salió mal',
    noindex: true,
    mensaje:
      process.env.NODE_ENV === 'production'
        ? 'Ha ocurrido un error inesperado. Inténtalo de nuevo.'
        : err.message,
  });
});

async function iniciar() {
  await mongoose.connect(MONGODB_URI);
  console.log('Conectado a MongoDB');
  programarLimpieza();
  app.listen(PORT, () => {
    console.log(`Árbol de Regalos escuchando en http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  iniciar().catch((err) => {
    console.error('No se pudo arrancar la aplicación:', err.message);
    console.error(
      '¿Está MongoDB en marcha? Puedes configurar MONGODB_URI en el archivo .env.'
    );
    process.exit(1);
  });
}

module.exports = app;
