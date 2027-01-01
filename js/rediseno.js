(function () {
  'use strict';

  var LINEA = 140;
  var serie = 0;
  var pendiente = 0;
  var cuadro = 0;

  function quieto() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function indiceDe(art) {
    for (var i = 0; i < art.children.length; i++) {
      if (art.children[i].classList.contains('indice-tema')) return art.children[i];
    }
    return null;
  }

  function plegar(nav) {
    if (nav.classList.contains('rd-plegable')) return;
    var titulo = nav.querySelector('.indice-titulo');
    var lista = nav.querySelector('ol');
    if (!titulo || !lista) return;
    serie += 1;
    if (!lista.id) lista.id = 'rd-indice-lista-' + serie;
    var boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'rd-indice-boton';
    boton.textContent = titulo.textContent;
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-controls', lista.id);
    titulo.textContent = '';
    titulo.appendChild(boton);
    lista.hidden = true;
    boton.addEventListener('click', function () {
      var abierto = boton.getAttribute('aria-expanded') === 'true';
      boton.setAttribute('aria-expanded', abierto ? 'false' : 'true');
      lista.hidden = abierto;
    });
    nav.classList.add('rd-plegable');
  }

  function alLado(art, nav) {
    var caja = art.parentElement;
    if (!caja || !caja.classList.contains('article-page-inner')) return;
    var viejo = null;
    for (var i = 0; i < caja.children.length; i++) {
      if (caja.children[i].classList.contains('rd-indice-lado')) viejo = caja.children[i];
    }
    if (viejo && nav && viejo.rdOrigen === nav) return;
    if (viejo) viejo.remove();
    caja.classList.toggle('rd-con-indice', !!nav);
    art.rdActual = null;
    if (!nav) return;

    var nombre = nav.getAttribute('aria-label') || '';
    var copia = document.createElement('div');
    copia.className = 'rd-indice-lado';
    copia.setAttribute('role', 'navigation');
    copia.setAttribute('aria-label', nombre);
    copia.rdOrigen = nav;
    var titulo = document.createElement('div');
    titulo.className = 'indice-titulo';
    titulo.textContent = nombre;
    var lista = document.createElement('ol');
    var enlaces = nav.querySelectorAll('ol a');
    Array.prototype.forEach.call(enlaces, function (a) {
      var li = document.createElement('li');
      var b = a.cloneNode(true);
      b.removeAttribute('aria-current');
      b.addEventListener('click', function (e) {
        var destino = document.getElementById((a.getAttribute('href') || '').slice(1));
        if (!destino) return;
        e.preventDefault();
        destino.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth', block: 'start' });
      });
      li.appendChild(b);
      lista.appendChild(li);
    });
    copia.appendChild(titulo);
    copia.appendChild(lista);
    caja.insertBefore(copia, art);
  }

  function aLaVista(copia, a) {
    if (copia.scrollHeight <= copia.clientHeight) return;
    var arriba = a.offsetTop;
    var abajo = arriba + a.offsetHeight;
    if (arriba < copia.scrollTop) copia.scrollTop = arriba - 8;
    else if (abajo > copia.scrollTop + copia.clientHeight) copia.scrollTop = abajo - copia.clientHeight + 8;
  }

  function marcar() {
    cuadro = 0;
    var arts = document.querySelectorAll('.article-body');
    Array.prototype.forEach.call(arts, function (art) {
      var caja = art.parentElement;
      if (!caja || !caja.classList.contains('rd-con-indice')) return;
      if (!art.getClientRects().length) return;
      var id = '';
      for (var i = 0; i < art.children.length; i++) {
        var h = art.children[i];
        if (h.tagName !== 'H2' || !h.id) continue;
        if (h.getBoundingClientRect().top <= LINEA) id = h.id;
        else break;
      }
      if (art.rdActual === id) return;
      art.rdActual = id;
      var enlaces = caja.querySelectorAll('.indice-tema a, .rd-indice-lado a');
      Array.prototype.forEach.call(enlaces, function (a) {
        if (id && a.getAttribute('href') === '#' + id) {
          a.setAttribute('aria-current', 'true');
          var copia = a.closest('.rd-indice-lado');
          if (copia) aLaVista(copia, a);
        } else {
          a.removeAttribute('aria-current');
        }
      });
    });
  }

  function preparar() {
    pendiente = 0;
    var arts = document.querySelectorAll('.article-body');
    Array.prototype.forEach.call(arts, function (art) {
      var nav = indiceDe(art);
      if (nav) plegar(nav);
      alLado(art, nav);
    });
    marcar();
  }

  function pedir() {
    if (pendiente) return;
    pendiente = window.setTimeout(preparar, 0);
  }

  function alDesplazar() {
    if (cuadro) return;
    cuadro = window.requestAnimationFrame(marcar);
  }

  function iniciar() {
    var arts = document.querySelectorAll('.article-body');
    if (!arts.length) return;
    Array.prototype.forEach.call(arts, function (art) {
      new MutationObserver(pedir).observe(art, { childList: true });
    });
    document.addEventListener('langChange', preparar);
    document.addEventListener('articleShown', preparar);
    window.addEventListener('scroll', alDesplazar, { passive: true });
    window.addEventListener('resize', alDesplazar, { passive: true });
    preparar();
  }

  if (document.readyState === 'complete') iniciar();
  else document.addEventListener('DOMContentLoaded', iniciar);
})();
