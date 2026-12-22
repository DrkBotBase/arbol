// Portada: si ya creaste un árbol en este navegador, no dejamos crear otro.
(function () {
  const zonaCrear = document.getElementById('crear-zona');
  const yaCreado = document.getElementById('ya-creado');
  const botonAbrir = document.getElementById('mi-arbol-link');
  const botonCrear = document.getElementById('btn-crear');
  const formulario = document.getElementById('form-crear');
  const campoNombre = document.getElementById('nombre');

  if (!zonaCrear || !yaCreado || !window.ArbolAlmacen) return;

  // Solo letras y espacios, de 3 a 40 caracteres.
  if (campoNombre) {
    campoNombre.addEventListener('input', () => {
      const limpio = campoNombre.value
        .replace(/[^\p{L} ]/gu, '')
        .slice(0, 40);
      if (limpio !== campoNombre.value) campoNombre.value = limpio;
    });
  }

  const arbol = window.ArbolAlmacen.leerArbol();

  if (arbol) {
    zonaCrear.hidden = true;
    yaCreado.hidden = false;
    if (botonAbrir) {
      botonAbrir.href = `/arbol/${encodeURIComponent(arbol.slug)}`;
    }
    return;
  }

  if (!botonCrear || !formulario) return;

  // Si el formulario ya viene visible (por un error de validación), permitimos
  // scroll en pantallas muy pequeñas.
  if (!formulario.hidden) document.body.classList.add('con-formulario');

  botonCrear.addEventListener('click', () => {
    botonCrear.hidden = true;
    formulario.hidden = false;
    document.body.classList.add('con-formulario');
    if (campoNombre) campoNombre.focus();
  });
})();

// Modales: abrir, cerrar y auto-abrir el que traiga un aviso.
(function () {
  document.querySelectorAll('[data-abrir-modal]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const modal = document.getElementById(boton.dataset.abrirModal);
      if (!modal) return;

      document.querySelectorAll('dialog.modal[open]').forEach((abierto) => {
        if (abierto !== modal) abierto.close();
      });

      if (modal.id === 'modal-personalizar') {
        document.body.classList.add('personalizando');
      }

      if (typeof modal.showModal === 'function') modal.showModal();
      else modal.setAttribute('open', '');
    });
  });

  document.querySelectorAll('[data-cerrar-modal]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const modal = boton.closest('dialog');
      if (modal) modal.close();
    });
  });

  // Cerrar al tocar fuera de la tarjeta.
  document.querySelectorAll('dialog.modal').forEach((modal) => {
    modal.addEventListener('click', (evento) => {
      if (modal.hasAttribute('data-no-cerrar-fuera')) return;
      const rect = modal.getBoundingClientRect();
      const fuera =
        evento.clientX < rect.left ||
        evento.clientX > rect.right ||
        evento.clientY < rect.top ||
        evento.clientY > rect.bottom;
      if (fuera) modal.close();
    });

    modal.addEventListener('close', () => {
      if (modal.id === 'modal-personalizar') {
        document.body.classList.remove('personalizando');
      }
    });
  });

  // Tras crear el árbol, abrir la clave; tras una acción, el modal con el aviso.
  const automatico = document.querySelector('dialog[data-abrir-auto]');
  if (automatico && !automatico.open) {
    if (automatico.id === 'modal-personalizar') {
      document.body.classList.add('personalizando');
    }
    if (typeof automatico.showModal === 'function') automatico.showModal();
    else automatico.setAttribute('open', '');
  }
})();
