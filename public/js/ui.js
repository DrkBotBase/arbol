// Copiar enlaces y claves al portapapeles.
document.addEventListener('click', async (evento) => {
  const boton = evento.target.closest('[data-copiar]');
  if (!boton) return;

  const destino = document.querySelector(boton.dataset.copiar);
  if (!destino) return;

  const texto = 'value' in destino ? destino.value : destino.textContent.trim();
  const textoOriginal = boton.textContent;

  try {
    await copiar(texto);
    boton.textContent = 'Copiado ✓';
  } catch {
    boton.textContent = 'No se pudo copiar';
  }

  setTimeout(() => {
    boton.textContent = textoOriginal;
  }, 2200);
});

async function copiar(texto) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(texto);
    return;
  }

  // Alternativa para contextos sin HTTPS.
  const area = document.createElement('textarea');
  area.value = texto;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(area);
  if (!ok) throw new Error('No se pudo copiar');
}

// Si el árbol 3D no llega a cargar (sin conexión o navegador sin soporte),
// no dejamos un "Cargando…" eterno.
window.addEventListener('load', () => {
  const escena = document.getElementById('escena');
  if (!escena) return;
  setTimeout(() => {
    if (escena.querySelector('canvas')) return;
    const carga = escena.querySelector('.cargando-3d');
    if (carga) {
      carga.textContent =
        'No se pudo cargar el árbol en 3D. Revisa tu conexión: los regalos y los mensajes siguen funcionando.';
    }
  }, 6000);
});

// Guardar el enlace del árbol recién creado y recordar el regalo enviado.
// La clave NUNCA se guarda en localStorage.
(function () {
  if (!window.ArbolAlmacen) return;

  const nuevoArbol = document.getElementById('nuevo-arbol');
  if (nuevoArbol && nuevoArbol.dataset.slug && nuevoArbol.dataset.url) {
    window.ArbolAlmacen.guardarArbol({
      slug: nuevoArbol.dataset.slug,
      url: nuevoArbol.dataset.url,
    });
  }

  const formulario = document.getElementById('form-regalo');
  if (!formulario) return;

  const slug = formulario.dataset.slug;
  if (!slug) return;

  const confirmacion = document.getElementById('regalo-local');
  const detalle = document.getElementById('regalo-local-detalle');
  const botonOtro = document.getElementById('btn-otro-regalo');

  // El servidor añade ?regalo=N al volver de un envío correcto: guardamos
  // solo ese índice para poder iluminar la caja en el árbol 3D.
  const parametros = new URLSearchParams(window.location.search);
  const indiceNuevo = parametros.get('regalo');
  if (indiceNuevo !== null && /^\d+$/.test(indiceNuevo)) {
    window.ArbolAlmacen.guardarRegalo(slug, Number(indiceNuevo));
    const url = new URL(window.location.href);
    url.searchParams.delete('regalo');
    window.history.replaceState(
      null,
      '',
      `${url.pathname}${url.search}${url.hash}`
    );
  }

  function mostrar(registro) {
    if (registro) {
      formulario.hidden = true;
      if (confirmacion) {
        confirmacion.hidden = false;
        if (detalle) {
          detalle.textContent = Number.isInteger(registro.indice)
            ? 'Tu caja aparece iluminada en el árbol. El dueño lo leerá cuando se abran los regalos.'
            : 'El dueño lo leerá cuando se abran los regalos.';
        }
      }
    } else {
      formulario.hidden = false;
      if (confirmacion) confirmacion.hidden = true;
    }
  }

  if (formulario.dataset.flash === 'error') {
    mostrar(null);
  } else {
    mostrar(window.ArbolAlmacen.leerRegalo(slug));
  }

  if (botonOtro) {
    botonOtro.addEventListener('click', () => {
      window.ArbolAlmacen.borrarRegalo(slug);
      mostrar(null);
      const de = formulario.querySelector('[name="de"]');
      if (de) de.focus();
    });
  }
})();

// Compartir una captura de un mensaje concreto (solo cuando ya está abierto).
document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-captura]');
  if (boton) compartirCaptura(boton);
});

// Guardar la clave recién creada como imagen (canvas).
document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-captura-clave]');
  if (boton) guardarCapturaClave(boton);
});

function generadorAleatorio(semilla) {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado * 1664525 + 1013904223) >>> 0;
    return estado / 4294967296;
  };
}

function redondearRect(ctx, x, y, ancho, alto, radio) {
  ctx.beginPath();
  ctx.moveTo(x + radio, y);
  ctx.arcTo(x + ancho, y, x + ancho, y + alto, radio);
  ctx.arcTo(x + ancho, y + alto, x, y + alto, radio);
  ctx.arcTo(x, y + alto, x, y, radio);
  ctx.arcTo(x, y, x + ancho, y, radio);
  ctx.closePath();
}

function envolverTexto(ctx, texto, anchoMax) {
  const lineas = [];
  const parrafos = String(texto).split(/\n/);

  for (const parrafo of parrafos) {
    const palabras = parrafo.split(/\s+/).filter(Boolean);
    let actual = '';

    for (const palabra of palabras) {
      const prueba = actual ? `${actual} ${palabra}` : palabra;
      if (ctx.measureText(prueba).width <= anchoMax) {
        actual = prueba;
        continue;
      }

      if (actual) {
        lineas.push(actual);
        actual = '';
      }

      if (ctx.measureText(palabra).width <= anchoMax) {
        actual = palabra;
        continue;
      }

      // Palabra más larga que el ancho: se parte por letras.
      let trozo = '';
      for (const letra of palabra) {
        if (ctx.measureText(trozo + letra).width > anchoMax) {
          lineas.push(trozo);
          trozo = letra;
        } else {
          trozo += letra;
        }
      }
      actual = trozo;
    }

    if (actual) lineas.push(actual);
  }

  return lineas.filter((linea) => linea !== '');
}

function dibujarRegalo(ctx, x, y, tamano) {
  const ancho = tamano;
  const alto = tamano * 0.78;

  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = '#c85151';
  ctx.fillRect(-ancho / 2, -alto / 2, ancho, alto);

  ctx.fillStyle = '#e9c46a';
  ctx.fillRect(-ancho * 0.09, -alto / 2, ancho * 0.18, alto);
  ctx.fillRect(-ancho / 2, -alto * 0.12, ancho, alto * 0.18);

  ctx.beginPath();
  ctx.arc(-ancho * 0.14, -alto * 0.62, ancho * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ancho * 0.14, -alto * 0.62, ancho * 0.13, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function crearLienzoBase() {
  const ancho = 1080;
  const alto = 1350;
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');

  const fondo = ctx.createLinearGradient(0, 0, 0, alto);
  fondo.addColorStop(0, '#071811');
  fondo.addColorStop(1, '#020a07');
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, ancho, alto);

  const brillo = ctx.createRadialGradient(
    ancho / 2,
    760,
    40,
    ancho / 2,
    760,
    640
  );
  brillo.addColorStop(0, 'rgba(233, 196, 106, 0.18)');
  brillo.addColorStop(0.55, 'rgba(47, 125, 91, 0.16)');
  brillo.addColorStop(1, 'rgba(47, 125, 91, 0)');
  ctx.fillStyle = brillo;
  ctx.fillRect(0, 0, ancho, alto);

  const rnd = generadorAleatorio(2612);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  for (let i = 0; i < 70; i += 1) {
    ctx.beginPath();
    ctx.arc(rnd() * ancho, rnd() * alto, rnd() * 2 + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(233, 196, 106, 0.45)';
  ctx.lineWidth = 3;
  redondearRect(ctx, 44, 44, ancho - 88, alto - 88, 34);
  ctx.stroke();

  ctx.textAlign = 'center';

  ctx.fillStyle = '#e9c46a';
  ctx.font = '500 30px Georgia, serif';
  ctx.fillText('✦  ÁRBOL DE REGALOS  ✦', ancho / 2, 150);

  return { lienzo, ctx, ancho, alto };
}

function dibujarTarjeta({ de, mensaje, arbol, fecha }) {
  const { lienzo, ctx, ancho } = crearLienzoBase();

  dibujarRegalo(ctx, ancho / 2, 260, 96);

  ctx.fillStyle = 'rgba(232, 238, 232, 0.65)';
  ctx.font = '500 26px system-ui, sans-serif';
  ctx.fillText('DE', ancho / 2, 408);

  ctx.fillStyle = '#f6efe1';
  let tamanoNombre = 62;
  ctx.font = `600 ${tamanoNombre}px Georgia, serif`;
  while (ctx.measureText(de).width > 900 && tamanoNombre > 30) {
    tamanoNombre -= 4;
    ctx.font = `600 ${tamanoNombre}px Georgia, serif`;
  }
  ctx.fillText(de, ancho / 2, 480);

  let tamano = 52;
  let lineas = [];
  const anchoTexto = 860;
  while (tamano >= 26) {
    ctx.font = `italic 500 ${tamano}px Georgia, serif`;
    lineas = envolverTexto(ctx, mensaje, anchoTexto);
    if (lineas.length * tamano * 1.35 <= 520) break;
    tamano -= 4;
  }

  ctx.fillStyle = '#f6efe1';
  ctx.font = `italic 500 ${tamano}px Georgia, serif`;
  const alturaLinea = tamano * 1.35;
  const total = lineas.length * alturaLinea;
  let y = 800 - total / 2 + alturaLinea * 0.8;
  for (const linea of lineas) {
    ctx.fillText(linea, ancho / 2, y);
    y += alturaLinea;
  }

  ctx.strokeStyle = 'rgba(233, 196, 106, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ancho / 2 - 90, 1140);
  ctx.lineTo(ancho / 2 + 90, 1140);
  ctx.stroke();

  ctx.fillStyle = 'rgba(232, 238, 232, 0.72)';
  ctx.font = '400 28px system-ui, sans-serif';
  ctx.fillText(`Para el árbol de ${arbol}`, ancho / 2, 1196);

  ctx.fillStyle = 'rgba(233, 196, 106, 0.85)';
  ctx.font = '500 24px system-ui, sans-serif';
  ctx.fillText(fecha, ancho / 2, 1244);

  return new Promise((resolve, reject) => {
    lienzo.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('No se pudo crear la imagen'));
    }, 'image/png');
  });
}

async function exportarImagen(blob, nombreArchivo, { titulo, texto }) {
  let archivo = null;
  try {
    archivo = new File([blob], nombreArchivo, { type: 'image/png' });
  } catch {
    archivo = null;
  }

  if (
    archivo &&
    navigator.canShare &&
    navigator.canShare({ files: [archivo] })
  ) {
    try {
      await navigator.share({ files: [archivo], title: titulo, text: texto });
      return 'compartido';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelado';
    }
  }

  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'descargado';
}

async function compartirCaptura(boton) {
  const tarjeta = document.getElementById(boton.dataset.captura);
  if (!tarjeta) return;

  const textoOriginal = boton.textContent;
  boton.disabled = true;
  boton.textContent = 'Preparando…';

  try {
    const blob = await dibujarTarjeta({
      de: tarjeta.dataset.de || 'Alguien',
      mensaje: tarjeta.dataset.mensaje || '',
      arbol: tarjeta.dataset.arbol || '',
      fecha: tarjeta.dataset.fecha || '',
    });

    const resultado = await exportarImagen(
      blob,
      `regalo-${Date.now()}.png`,
      {
        titulo: 'Un regalo de mi árbol',
        texto: 'Mira este regalo de mi árbol de Navidad.',
      }
    );

    if (resultado === 'compartido') boton.textContent = 'Compartido ✓';
    else if (resultado === 'descargado') boton.textContent = 'Imagen descargada ✓';
    else boton.textContent = textoOriginal;
  } catch {
    boton.textContent = 'No se pudo crear';
  } finally {
    boton.disabled = false;
    setTimeout(() => {
      boton.textContent = textoOriginal;
    }, 2400);
  }
}

function dibujarLlave(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#e9c46a';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.arc(-30, 0, 26, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(78, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(56, 0);
  ctx.lineTo(56, 26);
  ctx.moveTo(74, 0);
  ctx.lineTo(74, 20);
  ctx.stroke();

  ctx.restore();
}

function dibujarTarjetaClave({ clave, arbol, enlace, fecha }) {
  const { lienzo, ctx, ancho } = crearLienzoBase();

  dibujarLlave(ctx, ancho / 2, 270);

  ctx.fillStyle = 'rgba(232, 238, 232, 0.65)';
  ctx.font = '500 28px system-ui, sans-serif';
  ctx.fillText('TU CLAVE SECRETA', ancho / 2, 400);

  ctx.fillStyle = '#f5d996';
  ctx.font = '700 78px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillText(clave, ancho / 2, 510);

  ctx.fillStyle = '#f6efe1';
  ctx.font = 'italic 500 38px Georgia, serif';
  const aviso = envolverTexto(
    ctx,
    'Guárdala segura: la necesitarás para abrir tus regalos.',
    820
  );
  let y = 610;
  for (const linea of aviso) {
    ctx.fillText(linea, ancho / 2, y);
    y += 54;
  }

  ctx.fillStyle = '#e9c46a';
  ctx.font = '500 30px system-ui, sans-serif';
  ctx.fillText(`Se abre el ${fecha}`, ancho / 2, y + 34);

  ctx.strokeStyle = 'rgba(233, 196, 106, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ancho / 2 - 90, 940);
  ctx.lineTo(ancho / 2 + 90, 940);
  ctx.stroke();

  ctx.fillStyle = '#f6efe1';
  ctx.font = '600 46px Georgia, serif';
  ctx.fillText(`Árbol de ${arbol}`, ancho / 2, 1020);

  ctx.fillStyle = 'rgba(232, 238, 232, 0.7)';
  ctx.font = '400 24px ui-monospace, Menlo, monospace';
  const lineasEnlace = envolverTexto(ctx, enlace, 880);
  let ye = 1080;
  for (const linea of lineasEnlace.slice(0, 4)) {
    ctx.fillText(linea, ancho / 2, ye);
    ye += 32;
  }

  ctx.fillStyle = '#e8a0a0';
  ctx.font = '500 26px system-ui, sans-serif';
  ctx.fillText(
    'No compartas esta imagen: contiene tu clave.',
    ancho / 2,
    1240
  );

  return new Promise((resolve, reject) => {
    lienzo.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('No se pudo crear la imagen'));
    }, 'image/png');
  });
}

async function guardarCapturaClave(boton) {
  const claveEl = document.getElementById('clave-nueva');
  if (!claveEl) return;

  const clave = claveEl.textContent.trim();
  const tituloArbol = document.querySelector('.cabecera-arbol h1');
  const arbol = tituloArbol ? tituloArbol.textContent.trim() : 'mi árbol';
  const enlaceInput = document.getElementById('enlace-compartir');
  const enlace = enlaceInput
    ? enlaceInput.value
    : `${window.location.origin}${window.location.pathname}`;
  const fecha = boton.dataset.fecha || '';

  const textoOriginal = boton.textContent;
  boton.disabled = true;
  boton.textContent = 'Preparando…';

  try {
    const blob = await dibujarTarjetaClave({ clave, arbol, enlace, fecha });
    const resultado = await exportarImagen(
      blob,
      `clave-${Date.now()}.png`,
      {
        titulo: 'Mi clave secreta',
        texto: 'Guarda esta imagen en un lugar seguro.',
      }
    );

    if (resultado === 'compartido') boton.textContent = 'Compartida ✓';
    else if (resultado === 'descargado') boton.textContent = 'Imagen descargada ✓';
    else boton.textContent = textoOriginal;
  } catch {
    boton.textContent = 'No se pudo crear';
  } finally {
    boton.disabled = false;
    setTimeout(() => {
      boton.textContent = textoOriginal;
    }, 2400);
  }
}
