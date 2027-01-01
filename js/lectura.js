(function () {
  'use strict';

  var TEXTOS = {
    es: { abrir: 'Leer el pasaje completo', cerrar: 'Plegar el pasaje' },
    en: { abrir: 'Read the full passage', cerrar: 'Collapse the passage' }
  };
  var PALABRAS_POR_MINUTO = 200;
  var CLAVE_ARTICULO = /^topicPages\.([a-z0-9-]+)\.article$/;

  function idiomaActual() {
    return typeof currentLang === 'string' ? currentLang : 'es';
  }

  function diccionario() {
    if (typeof translations !== 'object' || !translations) return null;
    return translations[idiomaActual()] || null;
  }

  function textos() {
    return TEXTOS[idiomaActual()] || TEXTOS.es;
  }

  function conEstado(cambios) {
    try {
      history.replaceState(Object.assign({}, history.state, cambios), '', location.href);
    } catch (_) {}
  }

  function irA(y) {
    window.scrollTo({ top: Math.max(0, y), left: 0, behavior: 'instant' });
  }

  function slugDeLaPagina() {
    var cuerpo = document.querySelector('[data-i18n$=".article"]');
    var m = cuerpo && CLAVE_ARTICULO.exec(cuerpo.getAttribute('data-i18n'));
    return m ? m[1] : null;
  }

  function iniciarMinutos() {
    var cuentas = {};
    var slugEnCapa = null;

    function contarPalabras(html) {
      var limpio = String(html)
        .replace(/<[^>]*>/g, ' ')
        .replace(/&[a-z0-9#]+;/gi, ' ');
      var n = 0;
      limpio.split(/\s+/).forEach(function (p) {
        if (/[0-9A-Za-z\u00C0-\u024F]/.test(p)) n++;
      });
      return n;
    }

    function minutosDe(slug) {
      var d = diccionario();
      var tema = d && d.topicPages && d.topicPages[slug];
      if (!tema || !tema.article) return null;
      var clave = idiomaActual() + ':' + slug;
      if (!cuentas[clave]) {
        cuentas[clave] = Math.max(1, Math.round(contarPalabras(tema.article) / PALABRAS_POR_MINUTO));
      }
      return cuentas[clave];
    }

    function ponerNumero(el, slug) {
      if (!el || !slug) return;
      var n = minutosDe(slug);
      if (!n) return;
      var antes = el.textContent;
      var despues = antes.replace(/\d+/, String(n));
      if (despues !== antes) el.textContent = despues;
    }

    function actualizar() {
      document.querySelectorAll('.article-card').forEach(function (tarjeta) {
        var enlace = tarjeta.querySelector('.article-link[data-article]');
        if (enlace) ponerNumero(tarjeta.querySelector('.read-time'), enlace.dataset.article);
      });
      var slug = slugDeLaPagina();
      if (slug) ponerNumero(document.querySelector('.article-hero-inner .article-meta span'), slug);
      if (slugEnCapa) ponerNumero(document.querySelector('#overlay-hero-content .article-meta span'), slugEnCapa);
    }

    document.addEventListener('langChange', actualizar);
    document.addEventListener('articleShown', function (e) {
      slugEnCapa = (e.detail && e.detail.slug) || null;
      actualizar();
    });
    actualizar();
  }

  function iniciarCitasPlegables() {
    var angosta = window.matchMedia('(max-width: 640px)');
    var anchoVisto = window.innerWidth;
    var serie = 0;

    function bloques() {
      return Array.prototype.slice.call(document.querySelectorAll('.article-body .scripture-block'));
    }

    function botonDe(bloque) {
      var b = bloque.nextElementSibling;
      return b && b.classList.contains('fyr-plegar') ? b : null;
    }

    function estaAbierta(bloque) {
      return bloque.classList.contains('fyr-plegable') && !bloque.classList.contains('fyr-plegada');
    }

    function guardarAbiertas() {
      var lista = [];
      bloques().forEach(function (b, i) { if (estaAbierta(b)) lista.push(i); });
      conEstado({ fyrAbiertas: lista });
    }

    function pintar(bloque, boton, abierta) {
      bloque.classList.add('fyr-plegable');
      bloque.classList.toggle('fyr-plegada', !abierta);
      boton.setAttribute('aria-expanded', String(abierta));
      boton.firstChild.textContent = abierta ? textos().cerrar : textos().abrir;
      if (!abierta) bloque.scrollTop = 0;
    }

    function altoDeCabecera() {
      var cab = document.getElementById('header');
      if (!cab || getComputedStyle(cab).position !== 'fixed') return 0;
      return Math.max(0, cab.getBoundingClientRect().bottom);
    }

    function alternar(bloque, boton) {
      var abrir = !estaAbierta(bloque);
      pintar(bloque, boton, abrir);
      if (!abrir) irA(bloque.getBoundingClientRect().top + window.scrollY - altoDeCabecera() - 12);
      guardarAbiertas();
    }

    function crearBoton(bloque) {
      var boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'fyr-plegar';
      boton.appendChild(document.createElement('span'));
      if (!bloque.id) bloque.id = 'fyr-cita-' + (++serie);
      boton.setAttribute('aria-controls', bloque.id);
      var ref = bloque.querySelector('.scripture-ref');
      if (ref) {
        if (!ref.id) ref.id = bloque.id + '-ref';
        boton.setAttribute('aria-describedby', ref.id);
      }
      boton.addEventListener('click', function () { alternar(bloque, boton); });
      bloque.addEventListener('scroll', function () {
        if (!bloque.classList.contains('fyr-plegada') || bloque.scrollTop === 0) return;
        var corrido = bloque.scrollTop;
        pintar(bloque, boton, true);
        window.scrollBy({ top: corrido, left: 0, behavior: 'instant' });
        guardarAbiertas();
      });
      bloque.insertAdjacentElement('afterend', boton);
      return boton;
    }

    function abrirPorAncla() {
      var id = decodeURIComponent(location.hash.slice(1));
      var destino = id ? document.getElementById(id) : null;
      var bloque = destino && destino.closest('.scripture-block.fyr-plegada');
      if (!bloque) return;
      pintar(bloque, botonDe(bloque), true);
      destino.scrollIntoView({ block: 'start', behavior: 'instant' });
      guardarAbiertas();
    }

    function preparar() {
      document.querySelectorAll('.fyr-plegar').forEach(function (b) {
        var anterior = b.previousElementSibling;
        if (!anterior || !anterior.classList.contains('scripture-block')) b.remove();
      });

      var lista = bloques();
      var guardadas = (history.state && history.state.fyrAbiertas) || [];
      var abiertas = lista.map(function (b, i) {
        return b.classList.contains('fyr-plegable') ? estaAbierta(b) : guardadas.indexOf(i) !== -1;
      });

      lista.forEach(function (b) {
        b.classList.remove('fyr-plegable', 'fyr-plegada');
        var boton = botonDe(b);
        if (boton) boton.hidden = true;
      });

      var tope = window.innerHeight;
      var largas = lista.map(function (b) { return angosta.matches && b.offsetHeight > tope; });

      lista.forEach(function (b, i) {
        if (!largas[i]) return;
        var boton = botonDe(b) || crearBoton(b);
        boton.hidden = false;
        pintar(b, boton, abiertas[i]);
      });

      abrirPorAncla();
    }

    document.addEventListener('langChange', preparar);
    document.addEventListener('articleShown', preparar);
    window.addEventListener('hashchange', abrirPorAncla);
    window.addEventListener('load', preparar);
    window.addEventListener('resize', function () {
      if (window.innerWidth === anchoVisto) return;
      anchoVisto = window.innerWidth;
      preparar();
    });
    if (angosta.addEventListener) angosta.addEventListener('change', preparar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(preparar);
    preparar();
  }

  function iniciarVolverAlLugar() {
    if (!window.history || !history.replaceState) return;

    var reloj = null;
    var tocado = false;

    function guardar() {
      reloj = null;
      var y = Math.round(window.scrollY);
      if (history.state && history.state.fyrY === y) return;
      conEstado({ fyrY: y });
    }

    function guardarYa() {
      if (reloj === null) return;
      clearTimeout(reloj);
      guardar();
    }

    function restaurar(y) {
      var veces = 0;
      (function paso() {
        if (Math.abs(window.scrollY - y) > 2) irA(y);
        if (++veces < 3) setTimeout(paso, 60);
      })();
    }

    window.addEventListener('scroll', function () {
      clearTimeout(reloj);
      reloj = setTimeout(guardar, 150);
    }, { passive: true });
    document.addEventListener('click', guardarYa, true);
    window.addEventListener('pagehide', guardarYa);

    window.addEventListener('popstate', function (e) {
      clearTimeout(reloj);
      reloj = null;
      var y = e.state && typeof e.state.fyrY === 'number' ? e.state.fyrY : null;
      if (y === null) return;
      setTimeout(function () { restaurar(y); }, 0);
    });

    var entrada = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var inicial = history.state && typeof history.state.fyrY === 'number' ? history.state.fyrY : null;
    if (inicial !== null && entrada && entrada.type === 'back_forward') {
      ['wheel', 'touchstart', 'keydown'].forEach(function (tipo) {
        window.addEventListener(tipo, function () { tocado = true; }, { passive: true, once: true });
      });
      var hecho = false;
      document.addEventListener('langChange', function () {
        if (hecho) return;
        hecho = true;
        setTimeout(function () { if (!tocado) restaurar(inicial); }, 0);
      });
    }
  }

  iniciarMinutos();
  iniciarCitasPlegables();
  iniciarVolverAlLugar();
})();
