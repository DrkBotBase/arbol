// Vista previa en vivo del editor de felicitaciones.
(function () {
  const editor = document.querySelector('.editor');
  const preview = document.querySelector('[data-tf-preview]');
  if (!editor || !preview) return;

  const paraInput = document.getElementById('para');
  const tituloInput = document.getElementById('titulo');
  const mensajeInput = document.getElementById('mensaje');
  const deInput = document.getElementById('de');
  const animacionInput = document.getElementById('animacion');

  function actualizar() {
    const para = paraInput ? paraInput.value.trim() : '';
    const titulo = tituloInput ? tituloInput.value.trim() : '';
    const mensaje = mensajeInput ? mensajeInput.value.trim() : '';
    const de = deInput ? deInput.value.trim() : '';

    const destinoPara = preview.querySelector('[data-tf="para"]');
    const destinoTitulo = preview.querySelector('[data-tf="titulo"]');
    const destinoMensaje = preview.querySelector('[data-tf="mensaje"]');
    const destinoFirma = preview.querySelector('[data-tf="firma"]');

    if (destinoPara) destinoPara.textContent = para ? `Para ${para}` : 'Para ti';
    if (destinoTitulo) {
      destinoTitulo.textContent = titulo || 'Tu título aquí';
    }
    if (destinoMensaje) {
      destinoMensaje.textContent = mensaje || 'Escribe tu mensaje…';
    }
    if (destinoFirma) {
      destinoFirma.textContent = de ? `— ${de}` : '';
      destinoFirma.hidden = !de;
    }

    document.querySelectorAll('[data-contador]').forEach((span) => {
      const input = document.getElementById(span.dataset.contador);
      if (input) span.textContent = input.value.length;
    });
  }

  [paraInput, tituloInput, mensajeInput, deInput].forEach((input) => {
    if (input) input.addEventListener('input', actualizar);
  });

  editor.querySelectorAll('input[name="paleta"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) preview.dataset.paleta = radio.value;
    });
  });

  if (animacionInput) {
    animacionInput.addEventListener('change', () => {
      preview.classList.toggle('tf-animada', animacionInput.checked);
    });
  }

  actualizar();
})();
