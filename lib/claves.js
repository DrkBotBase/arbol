const crypto = require('crypto');

// Sin caracteres que se confunden entre sí (0/O, 1/I/L).
const ALFABETO_CLAVE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ALFABETO_SLUG = 'abcdefghjkmnpqrstuvwxyz23456789';

function generarClave(grupos = 2, longitudGrupo = 4) {
  const gruposClave = [];
  for (let g = 0; g < grupos; g += 1) {
    let grupo = '';
    for (let i = 0; i < longitudGrupo; i += 1) {
      grupo += ALFABETO_CLAVE[crypto.randomInt(0, ALFABETO_CLAVE.length)];
    }
    gruposClave.push(grupo);
  }
  return gruposClave.join('-');
}

function normalizarClave(valor = '') {
  return String(valor).toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function formatearClave(normalizada = '') {
  const grupos = String(normalizada).match(/.{1,4}/g);
  return grupos ? grupos.join('-') : '';
}

function generarSlug(longitud = 8) {
  let slug = '';
  for (let i = 0; i < longitud; i += 1) {
    slug += ALFABETO_SLUG[crypto.randomInt(0, ALFABETO_SLUG.length)];
  }
  return slug;
}

module.exports = {
  ALFABETO_CLAVE,
  generarClave,
  normalizarClave,
  formatearClave,
  generarSlug,
};
