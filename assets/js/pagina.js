/* Systmatic — lo que pasa fuera de la torre: la barra y el formulario */
(function () {
  'use strict';
  var doc = document;

  /* la barra es transparente sobre la torre y sólida en el resto de la página */
  var barra = doc.querySelector('.barra'), journey = doc.querySelector('[data-journey]');
  var pintar = function () {
    if (!barra || !journey) return;
    barra.classList.toggle('es-solida', journey.getBoundingClientRect().bottom < barra.offsetHeight);
  };
  pintar();
  window.addEventListener('scroll', pintar, { passive: true });
  window.addEventListener('resize', pintar);

  /* formulario de demostración: valida y avisa que todavía no envía */
  var form = doc.querySelector('[data-form]');
  if (form) {
    var revisar = function (campo) {
      var input = campo.querySelector('input, textarea'), aviso = campo.querySelector('small');
      if (!input || !input.required) return true;
      var v = input.value.trim(), msg = '';
      if (!v) msg = 'Falta este dato.';
      else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Revisa el correo: le falta algo.';
      if (aviso) aviso.textContent = msg;
      input.setAttribute('aria-invalid', String(!!msg));
      return !msg;
    };
    form.querySelectorAll('.campo').forEach(function (c) {
      var input = c.querySelector('input, textarea');
      if (input) input.addEventListener('input', function () { if (input.getAttribute('aria-invalid') === 'true') revisar(c); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var primero = null;
      form.querySelectorAll('.campo').forEach(function (c) { if (!revisar(c) && !primero) primero = c.querySelector('input, textarea'); });
      if (primero) { primero.focus(); return; }
      var aviso = form.querySelector('.form__aviso');
      aviso.hidden = false; aviso.focus();
    });
  }
})();
