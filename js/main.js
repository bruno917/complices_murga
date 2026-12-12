(function () {
  'use strict';
  var WA = '59898598922';
  // URL oficial del Canal de WhatsApp: pegarla entre las comillas para mostrar el botón.
  var CANAL_URL = '';

  document.documentElement.classList.add('js');

  // Canal de WhatsApp (se muestra solo si hay URL)
  var canal = document.getElementById('canal');
  if (canal && CANAL_URL) { canal.href = CANAL_URL; canal.hidden = false; }

  // Menú responsive
  var burger = document.getElementById('burger'), nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });

  // Animaciones de aparición
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  // Galería: filtros
  var grid = document.getElementById('grid');
  var figs = [].slice.call(grid.querySelectorAll('figure'));
  var chips = document.querySelectorAll('.chip');
  chips.forEach(function (c) {
    if (c.dataset.f !== 'all' && !figs.some(function (f) { return f.dataset.cat === c.dataset.f; })) { c.hidden = true; return; }
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.remove('on'); });
      c.classList.add('on');
      figs.forEach(function (f) { f.hidden = c.dataset.f !== 'all' && f.dataset.cat !== c.dataset.f; });
    });
  });
  // Foto no disponible: se oculta la imagen y queda el recuadro bordó
  grid.querySelectorAll('img').forEach(function (img) {
    img.addEventListener('error', function () { img.style.visibility = 'hidden'; });
  });

  // Lightbox
  var lb = document.getElementById('lb'), lbImg = lb.querySelector('img'), lbCap = lb.querySelector('figcaption');
  var idx = 0, lastFocus = null;
  function visible() { return figs.filter(function (f) { return !f.hidden; }); }
  function show(i) {
    var v = visible(); if (!v.length) return;
    idx = (i + v.length) % v.length;
    var im = v[idx].querySelector('img');
    lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
    lbCap.textContent = v[idx].querySelector('figcaption').textContent;
  }
  function open(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus(); }
  function close() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.ph'); if (!b) return;
    open(visible().indexOf(b.parentNode));
  });
  lb.querySelector('.lb-x').addEventListener('click', close);
  lb.querySelector('.prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.next').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
  var sx = 0;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });

  // Formulario -> WhatsApp (sin backend, no se guarda nada)
  var form = document.getElementById('form');
  function check(field, msg) {
    var bad = !field.value.trim();
    field.setAttribute('aria-invalid', bad);
    field.parentNode.querySelector('.err').textContent = bad ? msg : '';
    return !bad;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var ok = [check(f.nombre, 'Ingresá tu nombre.'), check(f.tipo, 'Elegí el tipo de evento.'), check(f.mensaje, 'Escribí tu consulta.')];
    if (ok.indexOf(false) > -1) { form.querySelector('[aria-invalid=true]').focus(); return; }
    var fecha = f.fecha.value ? f.fecha.value.split('-').reverse().join('/') : '';
    var t = 'Hola, quisiera consultar por la contratación de la Murga Cómplices de la Farsa para un evento.\n\n' +
      'Nombre: ' + f.nombre.value.trim() + '\nTipo de evento: ' + f.tipo.value +
      (fecha ? '\nFecha estimada: ' + fecha : '') +
      (f.lugar.value.trim() ? '\nLugar: ' + f.lugar.value.trim() : '') +
      '\nMensaje: ' + f.mensaje.value.trim();
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) check(e.target, '');
  });
})();
