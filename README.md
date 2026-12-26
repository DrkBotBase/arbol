# 🎄 Árbol de Regalos

Una web navideña donde cada persona crea su propio árbol, comparte un enlace y
recibe mensajes envueltos como regalos. Los mensajes solo se pueden leer del
**25 al 31 de diciembre**, con la clave secreta que se genera al crear el árbol.

## Cómo funciona

1. En la portada pulsas **“Crea tu árbol”** y escribes tu nombre.
2. El sistema crea tu árbol y te da:
   - un **enlace único** para compartir,
   - una **clave alfanumérica** (por ejemplo `K7QP-3MXD`) que se muestra
     **una sola vez**, con el aviso de guardarla segura. Puedes copiarla o
     guardarla como imagen PNG (se dibuja con canvas).
3. El enlace se guarda en `localStorage` de tu navegador. Si vuelves a la
   portada, verás **“Ya creaste tu árbol”** y tu enlace, en vez de otro
   formulario. **La clave nunca se guarda en localStorage.**
4. Quien abra el enlace ve las **cajas de regalo** que hay bajo el árbol (y
   cuántas), y puede dejar su propio mensaje-regalo. No ve quién los envió ni
   su contenido.
5. El dueño entra con su clave:
   - **antes del 25 de diciembre** ve **quién** le dejó cada regalo, pero no el
     contenido;
   - **del 25 al 31 de diciembre** ve también todos los mensajes, y puede
     compartir una captura de cada uno.
6. El árbol 3D muestra una caja por regalo, con cuatro estilos de caja
   elegidos al azar. Al tocar una caja, el dueño con la clave ve el nombre de
   quien la envía; los visitantes solo ven que existe.
7. El dueño puede **personalizar el árbol** (color, remate, luces, adornos y
   suelo) desde el panel que aparece al entrar con su clave. El look se guarda
   en MongoDB y lo ve todo el mundo que entre en el enlace.

## localStorage

Se usa únicamente en el navegador del usuario:

| Clave                 | Qué guarda                                                     |
| --------------------- | -------------------------------------------------------------- |
| `arbolRegalos:v1`     | El enlace del árbol que creaste (nunca la clave).                |
| `regaloEnviado:<slug>`| La fecha del envío y el índice de tu caja, para no repetir el formulario y poder iluminarla en el 3D desde el mismo navegador. |

**Todo el contenido va a MongoDB**: el árbol, el hash de la clave, el nombre de
quien regala y el mensaje. En `localStorage` no se guarda ningún nombre ni
mensaje. Ese registro es solo una ayuda contra envíos repetidos: si se borra,
el formulario vuelve a aparecer, pero los mensajes ya enviados siguen en la base
de datos. `localStorage` tampoco se comparte entre personas ni dispositivos.

## Temporada navideña

- Los árboles se pueden crear **hasta el 25 de diciembre**. Del 26 al 31 la
  creación está en pausa y vuelve el **1 de enero**.
- Los mensajes de un árbol se pueden leer **del 25 al 31 de diciembre**.
- El 1 de enero se limpian de MongoDB los árboles creados antes de ese día
  (la temporada anterior). Los árboles nuevos no se tocan.
- La hora que cuenta es la de **Colombia (`America/Bogota`)**, sin importar la zona horaria del servidor, usando `moment-timezone`.

## Personalización

El dueño, después de entrar con su clave, puede cambiar desde el panel “Personalizar árbol”:

- **Color**: pino, salvia, azul tinta, lacre o nevado.
- **Remate**: estrella, rombo o corazón.
- **Luces**: cálidas, de colores o ninguna.
- **Adornos**: clásicos, dorados o ninguno.
- **Suelo**: nieve, madera o césped.

Se guarda en el campo `look` del árbol en MongoDB. Los cambios se previsualizan al instante en el árbol 3D y se fijan al pulsar “Guardar cambios”. Los visitantes ven el resultado, pero no pueden cambiarlo.

## Felicitaciones

- **18 plantillas** (6 categorías × 3 estilos) definidas en `data/plantillas.js`.
- Galería filtrable en `/felicitaciones`.
- Editor con vista previa en vivo en `/felicitaciones/crear/:templateId`.
- Tarjeta pública en `/t/:slug`, con Open Graph, copiar enlace y compartir por WhatsApp.
- Límite de creación: **4 tarjetas cada 10 minutos por IP**.
- Las felicitaciones no se borran con la limpieza anual de los árboles.

## Stack

- **Express** (servidor y rutas)
- **EJS** (vistas)
- **MongoDB + Mongoose** (árboles, clave cifrada y regalos)
- **Three.js** (árbol 3D giratorio, adornos, nieve y regalos)
- **express-session** (acceso del dueño y clave mostrada una vez)
- **bcryptjs** (hash de la clave; funciona en Termux sin compilar bcrypt nativo)

## Puesta en marcha

Requisitos: Node 18+ y MongoDB en marcha.

```bash
npm install
cp .env.example .env
# edita .env si tu MongoDB está en otra dirección
npm start
```

Abre <http://localhost:3000>.

Desarrollo con recarga automática:

```bash
npm run dev
```

## Variables de entorno

| Variable         | Para qué sirve                                             |
| ---------------- | ---------------------------------------------------------- |
| `PORT`           | Puerto del servidor (por defecto 3000).                     |
| `MONGODB_URI`    | Cadena de conexión de MongoDB.                              |
| `SESSION_SECRET` | Firma de la cookie de sesión. Usa algo largo y aleatorio.   |
| `TRUST_PROXY`    | `1` si hay un proxy delante (para generar bien los enlaces). |
| `HTTPS`          | `1` para marcar la cookie como `secure` en producción HTTPS. |

## Estructura

```
server.js               arranque de Express y conexión a MongoDB
routes/arboles.js       crear árbol, verlo, dejar regalos y entrar como dueño
routes/felicitaciones.js galería, editor, creación y tarjeta pública
models/Arbol.js         esquema Mongoose (árbol, clave y regalos)
models/Felicitacion.js  esquema de las felicitaciones
data/plantillas.js      18 plantillas generadas desde categorías y estilos
lib/claves.js           generación y normalización de claves y slugs
lib/fechas.js           fechas de la temporada y su comprobación
lib/intentos.js         límite de intentos de clave por IP
lib/limpieza.js         borrado de temporadas anteriores
lib/limite.js           rate limit de creación por IP
lib/look.js             opciones y validación de la personalización del árbol
views/                  plantillas EJS
public/css/estilos.css  estilos
public/og-image.png     imagen para Open Graph y Twitter
public/og-felicitaciones.png  imagen OG de Felicitaciones
public/js/almacen.js    helpers de localStorage
public/js/portada.js    CTA, modales y "ya creaste tu árbol"
public/js/arbol3d.js    escena Three.js
public/js/felicitaciones.js  vista previa del editor de tarjetas
public/js/ui.js         copiar, capturas en canvas y estado local
test/                   tests de claves, fechas, look, límites e integración
```

## Privacidad y seguridad

- Los mensajes **no** se envían al navegador antes de abrir los regalos: la
  escena 3D recibe solo el índice de cada caja para los visitantes, y el nombre
  del remitente únicamente para el dueño que ha entrado con la clave.
- El contenido de los mensajes no llega al HTML hasta que el dueño entra con la
  clave **y** ha pasado el 25 de diciembre.
- La clave se guarda como hash bcrypt; no se puede recuperar si se pierde.
- Tras **8 intentos fallidos** desde una misma IP, la clave queda bloqueada
  **1 hora**. El contador vive en memoria y se reinicia al reiniciar el servidor.
- El nombre del árbol admite entre 3 y 40 letras y espacios.
- La fecha de apertura se valida en el servidor, no en el cliente.
- La sesión usa el almacén en memoria de Express por simplicidad. Para
  producción conviene un almacén persistente (por ejemplo `connect-mongo`) y
  servir la app por HTTPS.

## SEO

Cada árbol genera sus propias etiquetas: título «Árbol de Navidad de X»,
descripción «Déjale un regalo a X» y Open Graph/Twitter con la imagen
`public/og-image.png`. Las páginas de error se marcan como `noindex`.

## Tests

```bash
npm test
```

## Notas

- La hora de apertura es la del servidor (00:00 del 25 de diciembre).
- Si un árbol se crea a partir del 26 de diciembre, su apertura pasa al 25 del
  año siguiente.
- Cada árbol admite hasta 300 regalos, todos visibles como cajas.
- El árbol 3D usa Three.js servido desde `public/vendor/three`, así que funciona
  sin conexión a un CDN; necesita un navegador con WebGL.
