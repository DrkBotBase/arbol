// Pequeño ayudante para guardar en localStorage sin romper la página
// cuando el navegador lo bloquea (modo privado, permisos…).
(function () {
  const CLAVE_ARBOL = 'arbolRegalos:v1';
  const PREFIJO_REGALO = 'regaloEnviado:';

  function leerJSON(clave) {
    try {
      const bruto = window.localStorage.getItem(clave);
      return bruto ? JSON.parse(bruto) : null;
    } catch {
      return null;
    }
  }

  function guardarJSON(clave, valor) {
    try {
      window.localStorage.setItem(clave, JSON.stringify(valor));
      return true;
    } catch {
      return false;
    }
  }

  function borrar(clave) {
    try {
      window.localStorage.removeItem(clave);
    } catch {
      // Sin localStorage no hay nada que borrar.
    }
  }

  function leerArbol() {
    const datos = leerJSON(CLAVE_ARBOL);
    if (
      !datos ||
      typeof datos.slug !== 'string' ||
      typeof datos.url !== 'string'
    ) {
      return null;
    }
    return datos;
  }

  function guardarArbol(datos) {
    if (!datos || !datos.slug || !datos.url) return false;
    // Nunca guardamos la clave: solo el enlace del árbol.
    return guardarJSON(CLAVE_ARBOL, {
      slug: datos.slug,
      url: datos.url,
      fecha: Date.now(),
    });
  }

  function leerRegalo(slug) {
    const datos = leerJSON(PREFIJO_REGALO + slug);
    if (!datos || typeof datos.fecha !== 'number') return null;
    return datos;
  }

  function guardarRegalo(slug, indice) {
    // Registro mínimo para no repetir el formulario desde este navegador.
    // El nombre y el mensaje no se guardan aquí: viven en MongoDB.
    const registro = { fecha: Date.now() };
    if (Number.isInteger(indice) && indice >= 0) registro.indice = indice;
    return guardarJSON(PREFIJO_REGALO + slug, registro);
  }

  function borrarRegalo(slug) {
    borrar(PREFIJO_REGALO + slug);
  }

  window.ArbolAlmacen = {
    leerArbol,
    guardarArbol,
    leerRegalo,
    guardarRegalo,
    borrarRegalo,
  };
})();
