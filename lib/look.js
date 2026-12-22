const OPCIONES = {
  color: [
    { valor: 'pino', etiqueta: 'Pino', hex: '#14603f' },
    { valor: 'salvia', etiqueta: 'Salvia', hex: '#64806c' },
    { valor: 'tinta', etiqueta: 'Azul tinta', hex: '#2f506b' },
    { valor: 'lacre', etiqueta: 'Lacre', hex: '#8a3636' },
    { valor: 'nevado', etiqueta: 'Nevado', hex: '#b5c4b9' },
  ],
  remate: [
    { valor: 'estrella', etiqueta: 'Estrella' },
    { valor: 'rombo', etiqueta: 'Rombo' },
    { valor: 'corazon', etiqueta: 'Corazón' },
  ],
  luces: [
    { valor: 'calidas', etiqueta: 'Cálidas' },
    { valor: 'colores', etiqueta: 'De colores' },
    { valor: 'ninguna', etiqueta: 'Sin luces' },
  ],
  adornos: [
    { valor: 'clasicos', etiqueta: 'Clásicos' },
    { valor: 'dorados', etiqueta: 'Dorados' },
    { valor: 'ninguno', etiqueta: 'Sin adornos' },
  ],
  suelo: [
    { valor: 'nieve', etiqueta: 'Nieve' },
    { valor: 'madera', etiqueta: 'Madera' },
    { valor: 'cesped', etiqueta: 'Césped' },
  ],
};

const ETIQUETAS = {
  color: 'Color del árbol',
  remate: 'Remate',
  luces: 'Luces',
  adornos: 'Adornos',
  suelo: 'Suelo',
};

const DEFECTO = Object.fromEntries(
  Object.entries(OPCIONES).map(([campo, lista]) => [campo, lista[0].valor])
);

/** Devuelve un look completo y válido, usando `base` para lo que falte. */
function normalizarLook(candidato = {}, base = DEFECTO) {
  const resultado = { ...DEFECTO, ...base };

  for (const [campo, opciones] of Object.entries(OPCIONES)) {
    const valor = candidato ? candidato[campo] : undefined;
    const valido = opciones.some((opcion) => opcion.valor === valor);
    if (valido) {
      resultado[campo] = valor;
    } else if (!opciones.some((opcion) => opcion.valor === resultado[campo])) {
      resultado[campo] = DEFECTO[campo];
    }
  }

  return resultado;
}

module.exports = { OPCIONES, ETIQUETAS, DEFECTO, normalizarLook };
