
const FYR_QUIETO =
  !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
  !!(navigator.connection && navigator.connection.saveData);

(function () {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  let dismissed = false;
  
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    preloader.classList.add('fade-out');
    setTimeout(() => preloader.remove(), 700);
  };

  if (FYR_QUIETO) { dismiss(); return; }

  const firstVideo = document.querySelector('.hero-video.active');
  if (firstVideo) {
    firstVideo.addEventListener('canplay', dismiss, { once: true });
  }

  setTimeout(dismiss, 2200);
})();

window.FYRVideo = (function () {
  const gestionados = [];

  function aquietar(video, conPoster = true) {
    if (!video) return;
    video.dataset.fyrCorriendo = '0';
    video.autoplay = false;
    video.preload = 'none';
    video.pause();
    const p = video.getAttribute('poster');
    if (conPoster && p && p.endsWith('-poster.webp')) {
      video.setAttribute('poster', p.replace(/-poster\.webp$/, '-poster-hd.webp'));
    }
    const fuentes = video.querySelectorAll('source[src]');
    if (fuentes.length || video.hasAttribute('src')) {
      fuentes.forEach(s => s.removeAttribute('src'));
      video.removeAttribute('src');
      video.load();
    }
  }

  function fondo(video) {
    const p = video.getAttribute('poster');
    if (!p) return;
    video.style.background = `url("${p}") ${getComputedStyle(video).objectPosition} / cover no-repeat`;
  }

  function reproducir(video) {
    if (!video) return;
    if (FYR_QUIETO) { aquietar(video); return; }
    fondo(video);
    video.dataset.fyrCorriendo = '1';
    video.preload = 'auto';
    video.autoplay = true;
    if (video.readyState === 0 && !video.currentSrc) video.load();
    video.play().catch(() => {});

    if (video.dataset.fyrReintento) return;
    video.dataset.fyrReintento = '1';
    gestionados.push(video);

    const reintentar = () => {
      if (video.dataset.fyrCorriendo === '1' && video.paused) video.play().catch(() => {});
    };
    ['loadeddata', 'canplay', 'canplaythrough'].forEach(ev => video.addEventListener(ev, reintentar));
  }

  function detener(video) {
    if (!video) return;
    video.dataset.fyrCorriendo = '0';
    video.autoplay = false;
    video.pause();
  }

  function reanudar() {
    if (FYR_QUIETO) return;
    gestionados.forEach(v => {
      if (v.dataset.fyrCorriendo === '1' && v.paused) v.play().catch(() => {});
    });
  }

  ['touchstart', 'click'].forEach(ev =>
    document.addEventListener(ev, reanudar, { passive: true })
  );

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') reanudar();
  });

  if (FYR_QUIETO) {
    document.querySelectorAll('video[autoplay], video[preload="auto"]').forEach(v => {
      aquietar(v, v.classList.contains('active'));
    });
  }

  function listo(video) {
    if (!video || video.error || !video.duration) return false;
    if (completo(video)) return video.readyState >= 2;
    return video.readyState >= 4 && bajado(video) >= video.duration * 0.6;
  }

  function bajado(video) {
    const b = video.buffered;
    return b.length ? b.end(b.length - 1) : 0;
  }

  function completo(video) {
    return !!video.duration && bajado(video) >= video.duration - 0.5;
  }

  function repetir(video) {
    video.currentTime = 0;
    reproducir(video);
  }

  return { reproducir, detener, reanudar, aquietar, listo, bajado, completo, repetir, quieto: FYR_QUIETO };
})();

document.addEventListener('DOMContentLoaded', function () {

  if (FYR_QUIETO) document.querySelectorAll('video').forEach(v => window.FYRVideo.aquietar(v, false));

  const header = document.getElementById('header');

  const hamburger = document.getElementById('hamburger');
  const navList   = document.querySelector('.nav-links');

  const A11Y = {
    es: {
      saltar: 'Saltar al contenido',
      abrirMenu: 'Abrir menú',
      cerrarMenu: 'Cerrar menú',
      subir: 'Volver arriba',
      idioma: 'Seleccionar idioma',
      progreso: 'Progreso de lectura',
      cita: 'Meditación',
      pausar: 'Pausar las citas',
      reanudar: 'Reanudar las citas'
    },
    en: {
      saltar: 'Skip to content',
      abrirMenu: 'Open menu',
      cerrarMenu: 'Close menu',
      subir: 'Back to top',
      idioma: 'Select language',
      progreso: 'Reading progress',
      cita: 'Meditation',
      pausar: 'Pause the quotes',
      reanudar: 'Resume the quotes'
    }
  };
  const textoA11y = (clave) => {
    const lang = (typeof currentLang !== 'undefined' && A11Y[currentLang]) ? currentLang : 'es';
    return A11Y[lang][clave];
  };
  const SIN_MOVIMIENTO = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const SUAVE = SIN_MOVIMIENTO ? 'auto' : 'smooth';

  const saltar = document.createElement('a');
  saltar.className = 'saltar-contenido';
  saltar.href = '#contenido';
  saltar.textContent = textoA11y('saltar');
  saltar.addEventListener('click', (e) => {
    e.preventDefault();
    const destino = document.querySelector('#article-overlay:not([hidden]) #overlay-article-page') ||
      document.querySelector('main');
    if (!destino) return;
    destino.setAttribute('tabindex', '-1');
    destino.focus({ preventScroll: true });
    const arriba = destino.getBoundingClientRect().top + window.scrollY - (header ? header.offsetHeight : 0);
    window.scrollTo({ top: Math.max(0, arriba), behavior: 'auto' });
  });
  const principal = document.querySelector('main');
  if (principal) {
    if (!principal.id) principal.id = 'contenido';
    saltar.href = '#' + principal.id;
    document.body.prepend(saltar);
  }

  const MENU_MS = 400;
  let cierreMenu = 0;
  const abrirMenu = () => {
    clearTimeout(cierreMenu);
    navList.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', textoA11y('cerrarMenu'));
    document.body.classList.add('no-scroll');
    header.classList.add('nav-open');
  };
  const cerrarMenu = () => {
    if (!navList.classList.contains('open')) return;
    navList.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', textoA11y('abrirMenu'));
    document.body.classList.remove('no-scroll');
    clearTimeout(cierreMenu);
    cierreMenu = setTimeout(() => {
      header.classList.remove('nav-open');
      window.dispatchEvent(new Event('resize'));
    }, MENU_MS);
  };

  if (hamburger && navList) {
    hamburger.addEventListener('click', () => {
      if (navList.classList.contains('open')) cerrarMenu(); else abrirMenu();
    });
    navList.querySelectorAll('a').forEach(link => link.addEventListener('click', cerrarMenu));

    const enMenu = () => [
      ...navList.querySelectorAll('a'),
      ...header.querySelectorAll('#lang-dropdown-trigger, #lang-dropdown.open .lang-option'),
      hamburger
    ].filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');

    document.addEventListener('keydown', (e) => {
      if (!navList.classList.contains('open')) return;
      if (e.key === 'Escape') {
        cerrarMenu();
        hamburger.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const lista = enMenu();
      if (!lista.length) return;
      const i = lista.indexOf(document.activeElement);
      const primero = lista[0];
      const ultimo = lista[lista.length - 1];
      if (i === -1) {
        e.preventDefault();
        (e.shiftKey ? ultimo : primero).focus();
      } else if (e.shiftKey && i === 0) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && i === lista.length - 1) {
        e.preventDefault();
        primero.focus();
      }
    });
  }

  const etiquetar = () => {
    saltar.textContent = textoA11y('saltar');
    if (hamburger) {
      const abierto = !!(navList && navList.classList.contains('open'));
      hamburger.setAttribute('aria-label', textoA11y(abierto ? 'cerrarMenu' : 'abrirMenu'));
    }
    const poner = (selector, clave) => {
      document.querySelectorAll(selector).forEach(el => el.setAttribute('aria-label', textoA11y(clave)));
    };
    poner('#scroll-top', 'subir');
    poner('.lang-dropdown-menu', 'idioma');
    poner('#reading-progress, #overlay-reading-progress', 'progreso');
    poner('.cita-mini, .meditacion-section', 'cita');
    document.querySelectorAll('.cita-pausa').forEach(b => {
      b.setAttribute('aria-label', textoA11y(b.classList.contains('en-pausa') ? 'reanudar' : 'pausar'));
    });
  };
  etiquetar();
  document.addEventListener('langChange', etiquetar);

  const botonPausa = (alCambiar) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cita-pausa';
    b.innerHTML = '<svg class="cita-pausa-parar" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><rect x="2" y="1" width="3.5" height="12"/><rect x="8.5" y="1" width="3.5" height="12"/></svg>' +
      '<svg class="cita-pausa-seguir" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M3 1l10 6-10 6z"/></svg>';
    const pintar = (enPausa) => {
      b.classList.toggle('en-pausa', enPausa);
      b.setAttribute('aria-label', textoA11y(enPausa ? 'reanudar' : 'pausar'));
    };
    pintar(SIN_MOVIMIENTO);
    b.addEventListener('click', () => {
      const enPausa = !b.classList.contains('en-pausa');
      pintar(enPausa);
      alCambiar(enPausa);
    });
    return b;
  };

  if (hamburger && navList) {
    const logo = header.querySelector('.logo');
    const idioma = document.getElementById('lang-dropdown');
    const GAP = 32;
    const AIRE = 24;
    const ajustarMenu = () => {
      if (header.classList.contains('nav-open')) return;
      let compacto = false;
      if (window.innerWidth > 900 && logo && idioma) {
        const items = [...navList.children].filter(li => getComputedStyle(li).display !== 'none');
        const necesita = items.reduce((s, li) => s + li.getBoundingClientRect().width, 0) + GAP * (items.length - 1);
        const cs = getComputedStyle(header);
        const disponible = header.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
          - logo.getBoundingClientRect().width - idioma.getBoundingClientRect().width - 2 * AIRE;
        compacto = necesita > disponible;
      }
      if (!compacto && header.classList.contains('nav-compact')) cerrarMenu();
      header.classList.toggle('nav-compact', compacto);
    };
    let pendiente = 0;
    const pedirAjuste = () => { cancelAnimationFrame(pendiente); pendiente = requestAnimationFrame(ajustarMenu); };
    ajustarMenu();
    window.addEventListener('resize', pedirAjuste);
    document.addEventListener('langChange', pedirAjuste);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(pedirAjuste);
  }


  function VideoManager(selector) {
    const videos = Array.from(document.querySelectorAll(selector))
      .filter(v => !v.closest('#article-overlay'));
    if (!videos.length) return;

    if (FYR_QUIETO) {
      videos.forEach((v, i) => {
        window.FYRVideo.aquietar(v, i === 0);
        v.classList.toggle('active', i === 0);
      });
      return;
    }

    let currentIndex = 0;
    let isTransitioning = false;
    let vigilante = null;
    const TRANSITION_MS = 1200;
    const ESPERA_ARRANQUE = 8000;

    function vigilar() {
      clearTimeout(vigilante);
      const actual = videos[currentIndex];
      const marca = actual.currentTime;
      const bajado = window.FYRVideo.bajado(actual);
      vigilante = setTimeout(() => {
        if (!actual.classList.contains('active')) actual.classList.add('active');
        const atascado = actual.paused || actual.currentTime === marca || actual.error;
        if (atascado && !actual.error && window.FYRVideo.bajado(actual) > bajado) {
          vigilar();
        } else if (atascado && videos.length > 1) {
          isTransitioning = false;
          precargarSiguiente();
          if (!advance()) vigilar();
        }
      }, ESPERA_ARRANQUE);
    }

    function precargarSiguiente() {
      if (videos.length < 2) return;
      const siguiente = videos[(currentIndex + 1) % videos.length];
      if (siguiente.preload !== 'auto') siguiente.preload = 'auto';
      if (siguiente.readyState === 0 && !siguiente.currentSrc) siguiente.load();
    }

    function show(index) {
      const prevVideo = videos[currentIndex];
      const nextVideo = videos[index];
      if (prevVideo === nextVideo) {
        isTransitioning = false;
        return;
      }

      currentIndex = index;
      if (nextVideo.currentTime) nextVideo.currentTime = 0;
      window.FYRVideo.reproducir(nextVideo);
      nextVideo.classList.add('active');
      vigilar();

      setTimeout(() => {
        const actual = videos[currentIndex];
        videos.forEach(v => {
          if (v === actual) return;
          v.classList.remove('active');
          window.FYRVideo.detener(v);
          v.currentTime = 0;
        });
        actual.classList.add('active');
        isTransitioning = false;
      }, TRANSITION_MS);
    }

    function advance() {
      if (isTransitioning) return true;
      const indice = (currentIndex + 1) % videos.length;
      if (!window.FYRVideo.listo(videos[indice])) {
        window.FYRVideo.reproducir(videos[indice]);
        return false;
      }
      isTransitioning = true;
      show(indice);
      return true;
    }

    videos.forEach(video => {
      video.addEventListener('timeupdate', function () {
        if (isTransitioning || !this.duration || videos[currentIndex] !== this) return;
        if (window.FYRVideo.completo(this) || this.currentTime >= this.duration - 6) precargarSiguiente();
        if (this.currentTime >= this.duration - 1.3) advance();
      });
      video.addEventListener('ended', function () {
        if (videos[currentIndex] !== this || isTransitioning) return;
        if (videos.length < 2 || !advance()) window.FYRVideo.repetir(this);
      });
      video.addEventListener('error', function () {
        if (videos[currentIndex] === this) {
          isTransitioning = false;
          precargarSiguiente();
          advance();
        }
      });
    });

    window.FYRVideo.reproducir(videos[0]);
    vigilar();
  }

  VideoManager('.hero-video');

  const contactSection = document.getElementById('contacto');
  if (contactSection) {
    let contactStarted = false;
    new IntersectionObserver((entries, obs) => {
      if (!entries[0].isIntersecting || contactStarted) return;
      contactStarted = true;
      const first = document.querySelector('.contact-video.active');
      if (first) first.preload = 'auto';
      VideoManager('.contact-video');
      obs.disconnect();
    }, { rootMargin: '300px' }).observe(contactSection);
  }

  const meditacionVid = document.querySelector('.meditacion-video');
  if (meditacionVid) {
    new IntersectionObserver((entries, obs) => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      window.FYRVideo.reproducir(meditacionVid);
    }, { rootMargin: '-1px' }).observe(meditacionVid);
  }



  const hero = document.getElementById('hero');

  function updateHeaderScroll() {
    header.classList.toggle('scrolled', window.scrollY > 50);
  }

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  
  const revealElements = document.querySelectorAll('.reveal, .reveal-left');

  function revealOnScroll() {
    revealElements.forEach(el => {
      const elementTop = el.getBoundingClientRect().top;
      const elementBottom = el.getBoundingClientRect().bottom;
      const viewportHeight = window.innerHeight;

      if (elementBottom > 0 && elementTop < viewportHeight * 0.85) {
        el.classList.add('visible');
      }
    });
  }

  window.addEventListener('scroll', revealOnScroll, { passive: true });
  revealOnScroll();

  
  const navLinks = document.querySelectorAll('nav a');

  const hayAnclas = [...navLinks].some(a => (a.getAttribute('href') || '').startsWith('#'));

  function updateActiveLink() {
    if (!hayAnclas) return;
    let currentSection = '';
    const sections = document.querySelectorAll('section[id]');

    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();


  const meditInner = document.getElementById('meditacion-inner');
  const meditRef   = document.getElementById('meditacion-ref');
  const meditText  = document.getElementById('meditacion-text');

  if (meditInner && meditRef && meditText) {
    let quoteIndex = 0;
    let quoteTimer = null;

    function getQuotes() {
      const lang = (typeof currentLang !== 'undefined') ? currentLang : 'es';
      const t = (typeof translations !== 'undefined') ? translations[lang] : null;
      return (t && t.meditacion && t.meditacion.quotes) ? t.meditacion.quotes : null;
    }

    function showQuote(quotes, idx) {
      meditRef.textContent  = quotes[idx].ref;
      meditText.textContent = '“' + quotes[idx].text + '”';
    }

    function cycleQuote() {
      const quotes = getQuotes();
      if (!quotes) return;

      meditInner.classList.add('meditacion-fading');
      setTimeout(() => {
        quoteIndex = (quoteIndex + 1) % quotes.length;
        showQuote(quotes, quoteIndex);
        meditInner.classList.remove('meditacion-fading');
      }, 750);
    }

    let quotePausada = SIN_MOVIMIENTO;

    function startCycle() {
      clearInterval(quoteTimer);
      if (quotePausada) return;
      quoteTimer = setInterval(cycleQuote, 11000);
    }

    meditInner.appendChild(botonPausa((enPausa) => {
      quotePausada = enPausa;
      startCycle();
    }));

    document.addEventListener('langChange', (e) => {
      const quotes = getQuotes();
      if (!quotes) return;
      quoteIndex = 0;
      showQuote(quotes, quoteIndex);
      startCycle();
    });

    startCycle();
  }

  const miniSec   = document.querySelector('.cita-mini');
  const miniTexto = document.getElementById('cita-mini-texto');
  const miniRef   = document.getElementById('cita-mini-ref');
  const miniBarra = document.getElementById('cita-mini-barra');

  if (miniSec && miniTexto && miniRef) {
    const MINI_MS = 11000;
    let miniIdx = -1;
    let miniTimer = null;

    const citasMini = () => {
      const t = (typeof translations !== 'undefined') ? translations[currentLang] : null;
      return (t && t.meditacion && t.meditacion.quotes) ? t.meditacion.quotes : null;
    };

    let miniPausada = SIN_MOVIMIENTO;
    miniSec.classList.toggle('en-pausa', miniPausada);

    const correrBarra = () => {
      if (!miniBarra) return;
      miniBarra.style.setProperty('--cita-mini-ms', MINI_MS + 'ms');
      miniBarra.classList.remove('corre');
      if (miniPausada) return;
      void miniBarra.offsetWidth;
      miniBarra.classList.add('corre');
    };

    const cicloMini = () => {
      clearInterval(miniTimer);
      if (miniPausada) return;
      miniTimer = setInterval(() => siguienteMini(true), MINI_MS);
    };

    const pintarMini = (q) => {
      miniRef.textContent   = q.ref;
      miniTexto.textContent = '“' + q.text + '”';
      correrBarra();
    };

    const siguienteMini = (animar) => {
      const qs = citasMini();
      if (!qs || !qs.length) return;
      miniIdx = miniIdx < 0 ? Math.floor(Math.random() * qs.length) : (miniIdx + 1) % qs.length;
      if (!animar) { pintarMini(qs[miniIdx]); return; }
      miniSec.classList.add('cambiando');
      setTimeout(() => {
        pintarMini(qs[miniIdx]);
        miniSec.classList.remove('cambiando');
      }, 600);
    };

    const arrancarMini = () => {
      siguienteMini(false);
      cicloMini();
    };

    const tarjetaMini = document.getElementById('cita-mini') || miniSec;
    tarjetaMini.appendChild(botonPausa((enPausa) => {
      miniPausada = enPausa;
      miniSec.classList.toggle('en-pausa', enPausa);
      correrBarra();
      cicloMini();
    }));

    document.addEventListener('langChange', () => {
      const qs = citasMini();
      if (miniIdx < 0 || !qs) { arrancarMini(); return; }
      miniIdx = miniIdx % qs.length;
      pintarMini(qs[miniIdx]);
      cicloMini();
    });
    if (citasMini()) arrancarMini();
  }

  const filtroCaja = document.getElementById('temas-filtro');
  if (filtroCaja) {
    const tarjetas = [...document.querySelectorAll('#temas .article-card')];
    const buscador = document.getElementById('temas-buscar');
    const vacio    = document.getElementById('temas-vacio');
    const cuenta   = document.getElementById('temas-cuenta');
    let grupo = 'todos';
    let terminos = [];

    const TXT = {
      es: {
        campo: 'Buscar en los temas',
        abre: '«',
        cierra: '»',
        temas: n => n === 1 ? '1 tema' : n + ' temas',
        mencionan: n => n === 1 ? '1 tema menciona ' : n + ' temas mencionan ',
        enTexto: n => n === 1 ? '1 mención en el texto' : n + ' menciones en el texto',
        ninguno: 'Ningún tema menciona ',
        proponer: ['. Se puede proponer un tema por el ', 'formulario de contacto', '.'],
        ningunoGrupo: 'Ningún tema de este grupo menciona ',
        todos: 'Buscar en todos los temas'
      },
      en: {
        campo: 'Search the topics',
        abre: '“',
        cierra: '”',
        temas: n => n === 1 ? '1 topic' : n + ' topics',
        mencionan: n => n === 1 ? '1 topic mentions ' : n + ' topics mention ',
        enTexto: n => n === 1 ? '1 mention in the text' : n + ' mentions in the text',
        ninguno: 'No topic mentions ',
        proponer: ['. You can suggest a topic through the ', 'contact form', '.'],
        ningunoGrupo: 'No topic in this group mentions ',
        todos: 'Search all topics'
      }
    };

    const idioma = () => (typeof currentLang !== 'undefined' && TXT[currentLang]) ? currentLang : 'es';
    const plano = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

    const BLOQUE = 'p,h1,h2,h3,h4,h5,h6,li,blockquote,div,section,td,th,dt,dd,figcaption';
    const FUERA  = 'style,script,sup.vn,.translation-disclaimer,.preliminary-warning,.indice-tema,.fyr-plegar,.pasaje-enlace';

    const leer = raiz => {
      const tramos = [];
      const mapa = [];
      const letras = [];
      let orig = '', bloque = null, corte = false, nodo;
      const paso = document.createTreeWalker(raiz, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      while ((nodo = paso.nextNode())) {
        if (nodo.nodeType === 1) {
          if (nodo.tagName === 'BR') corte = true;
          continue;
        }
        const padre = nodo.parentElement;
        if (padre && padre.closest(FUERA)) continue;
        const b = padre ? padre.closest(BLOQUE) : null;
        if ((b !== bloque || corte) && orig) orig += '\n';
        bloque = b;
        corte = false;
        tramos.push({ nodo, desde: orig.length });
        orig += nodo.data;
      }
      for (let i = 0; i < orig.length; i++) {
        const c = orig[i];
        if (c === '\u00ad') continue;
        if (/\s/.test(c)) {
          if (letras.length && letras[letras.length - 1] !== ' ') { letras.push(' '); mapa.push(i); }
          continue;
        }
        const p = c < '\u0080' ? c.toLowerCase() : plano(c);
        for (let k = 0; k < p.length; k++) { letras.push(p[k]); mapa.push(i); }
      }
      return { orig, norm: letras.join(''), mapa, tramos };
    };

    const indices = {};
    const indiceDe = lang => {
      if (indices[lang]) return indices[lang];
      const dic = (typeof translations !== 'undefined') ? translations[lang] : null;
      if (!dic || !dic.topicPages) return null;
      const idx = {};
      tarjetas.forEach(card => {
        const link = card.querySelector('.article-link[data-article]');
        const t = link && dic.topicPages[link.dataset.article];
        if (!t || !t.article) return;
        const molde = document.createElement('template');
        molde.innerHTML = t.article;
        const l = leer(molde.content);
        idx[link.dataset.article] = { orig: l.orig, norm: l.norm, mapa: l.mapa };
      });
      indices[lang] = idx;
      return idx;
    };

    const apariciones = (texto, t) => {
      const r = [];
      let i = texto.indexOf(t);
      while (i !== -1) {
        r.push(i);
        i = texto.indexOf(t, i + t.length);
      }
      return r;
    };

    const ANTES = 40;
    const LARGO = 120;

    const pintarHallazgo = (card, cuerpo, T) => {
      if (!cuerpo) return;
      const rangos = [];
      terminos.forEach(t => apariciones(cuerpo.norm, t).forEach(a =>
        rangos.push([cuerpo.mapa[a], cuerpo.mapa[a + t.length - 1] + 1])));
      if (!rangos.length) return;
      rangos.sort((x, y) => x[0] - y[0]);

      const o = cuerpo.orig;
      const ma = rangos[0][0];
      const mb = rangos[0][1];
      let ini = Math.max(0, ma - ANTES);
      let puntosIni = false;
      const salto = ma > 0 ? o.lastIndexOf('\n', ma - 1) : -1;
      if (salto >= ini) {
        ini = salto + 1;
      } else if (ini > 0) {
        const previo = o.slice(ini, ma);
        const oracion = previo.match(/^[\s\S]*[.!?…][»”"')\]]*\s+/);
        if (oracion) {
          ini += oracion[0].length;
        } else {
          const e = previo.search(/\s/);
          ini = e === -1 ? ma : ini + e + 1;
          puntosIni = true;
        }
      }
      let fin = Math.min(o.length, Math.max(mb, ini + LARGO));
      if (fin < o.length && !/\s/.test(o[fin])) {
        const e = o.slice(mb, fin).search(/\s\S*$/);
        fin = e === -1 ? mb : mb + e;
      }
      while (ini < ma && /\s/.test(o[ini])) ini++;
      while (fin > mb && /\s/.test(o[fin - 1])) fin--;
      const puntosFin = fin < o.length && !/[.!?…][»”"')\]]*$/.test(o.slice(ini, fin));

      const frase = document.createElement('span');
      frase.className = 'hallazgo-frase';
      const trozo = s => document.createTextNode(s.replace(/\s*\n\s*/g, ' · '));
      if (puntosIni) frase.appendChild(document.createTextNode('… '));
      let pos = ini;
      rangos.forEach(r => {
        if (r[0] < pos || r[1] > fin) return;
        if (r[0] > pos) frase.appendChild(trozo(o.slice(pos, r[0])));
        const m = document.createElement('mark');
        m.textContent = o.slice(r[0], r[1]);
        frase.appendChild(m);
        pos = r[1];
      });
      if (pos < fin) frase.appendChild(trozo(o.slice(pos, fin)));
      if (puntosFin) frase.appendChild(document.createTextNode('…'));

      const veces = document.createElement('span');
      veces.className = 'hallazgo-cuenta';
      veces.textContent = T.enTexto(rangos.length);

      const caja = document.createElement('p');
      caja.className = 'article-hallazgo';
      caja.appendChild(frase);
      caja.appendChild(veces);
      const resumen = card.querySelector('.article-excerpt');
      if (resumen) resumen.after(caja);
    };

    const pintarEstado = (T, crudo, activa, visibles, fuera) => {
      const palabra = T.abre + crudo + T.cierra;
      if (cuenta) {
        cuenta.textContent = !visibles ? '' :
          activa ? T.mencionan(visibles) + palabra :
          grupo !== 'todos' ? T.temas(visibles) : '';
      }
      if (!vacio) return;
      const sinNada = activa && visibles === 0;
      vacio.hidden = !sinNada;
      vacio.textContent = '';
      if (!sinNada) return;
      if (fuera) {
        vacio.textContent = T.ningunoGrupo + palabra + '. ';
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'temas-todos';
        b.textContent = T.todos;
        vacio.appendChild(b);
      } else {
        vacio.textContent = T.ninguno + palabra + T.proponer[0];
        const a = document.createElement('a');
        a.href = '/#contacto';
        a.textContent = T.proponer[1];
        vacio.appendChild(a);
        vacio.appendChild(document.createTextNode(T.proponer[2]));
      }
    };

    const aplicarFiltro = () => {
      const lang = idioma();
      const T = TXT[lang];
      const crudo = buscador ? buscador.value.trim().replace(/\s+/g, ' ') : '';
      const q = plano(crudo);
      const activa = q.length >= 2;
      const idx = activa ? indiceDe(lang) : null;
      const fichas = tarjetas.map(card => {
        const link = card.querySelector('.article-link');
        const titulo = card.querySelector('.article-title');
        const resumen = card.querySelector('.article-excerpt');
        return {
          card,
          cat: link ? link.dataset.cat : '',
          cabeza: plano((titulo ? titulo.textContent : '') + ' ' + (resumen ? resumen.textContent : '')).replace(/\s+/g, ' '),
          cuerpo: (idx && link && idx[link.dataset.article]) || null
        };
      });
      const tiene = (f, t) => f.cabeza.includes(t) || (!!f.cuerpo && f.cuerpo.norm.includes(t));

      terminos = [];
      if (activa) {
        terminos = [q];
        if (q.includes(' ') && !fichas.some(f => tiene(f, q))) {
          const palabras = [...new Set(q.split(' ').filter(p => p.length >= 2))];
          if (palabras.length) terminos = palabras;
        }
      }

      let visibles = 0;
      let fuera = 0;
      fichas.forEach(f => {
        const coincide = !activa || terminos.every(t => tiene(f, t));
        const enGrupo = grupo === 'todos' || f.cat === grupo;
        const ok = coincide && enGrupo;
        if (coincide && !enGrupo) fuera++;
        f.card.hidden = !ok;
        const viejo = f.card.querySelector('.article-hallazgo');
        if (viejo) viejo.remove();
        if (ok) {
          visibles++;
          f.card.classList.add('visible');
          if (activa) pintarHallazgo(f.card, f.cuerpo, T);
        }
      });
      pintarEstado(T, crudo, activa, visibles, fuera);
    };

    const marcarEnTema = () => {
      const capa = document.getElementById('article-overlay');
      const cuerpo = document.getElementById('overlay-article-body');
      if (!capa || capa.hasAttribute('hidden') || !cuerpo || !terminos.length) return;
      if (cuerpo.querySelector('.busqueda-marca')) return;
      const l = leer(cuerpo);
      let donde = -1;
      let largo = 0;
      terminos.forEach(t => {
        const i = l.norm.indexOf(t);
        if (i !== -1 && (donde === -1 || i < donde)) { donde = i; largo = t.length; }
      });
      if (donde === -1) return;
      const a = l.mapa[donde];
      const b = l.mapa[donde + largo - 1] + 1;
      let primera = null;
      l.tramos.forEach(t => {
        const x = Math.max(a, t.desde) - t.desde;
        const y = Math.min(b, t.desde + t.nodo.data.length) - t.desde;
        if (x >= y || !t.nodo.data.slice(x, y).trim()) return;
        const r = document.createRange();
        r.setStart(t.nodo, x);
        r.setEnd(t.nodo, y);
        const m = document.createElement('mark');
        m.className = 'busqueda-marca';
        r.surroundContents(m);
        if (!primera) primera = m;
      });
      if (!primera) return;
      const plegada = primera.closest('.scripture-block.fyr-plegada');
      const abrir = plegada && plegada.nextElementSibling;
      if (abrir && abrir.classList.contains('fyr-plegar')) abrir.click();
      primera.scrollIntoView({ block: 'center', behavior: FYR_QUIETO ? 'instant' : 'smooth' });
    };

    const ponerCampo = () => {
      if (!buscador) return;
      const c = TXT[idioma()].campo;
      buscador.placeholder = c;
      buscador.setAttribute('aria-label', c);
    };

    filtroCaja.addEventListener('click', e => {
      const chip = e.target.closest('[data-grupo]');
      if (!chip) return;
      grupo = chip.dataset.grupo;
      filtroCaja.querySelectorAll('[data-grupo]').forEach(b =>
        b.setAttribute('aria-pressed', String(b === chip)));
      aplicarFiltro();
    });
    if (vacio) {
      vacio.addEventListener('click', e => {
        if (!e.target.closest('.temas-todos')) return;
        const todos = filtroCaja.querySelector('[data-grupo="todos"]');
        if (!todos) return;
        todos.click();
        todos.focus();
      });
    }
    if (buscador) buscador.addEventListener('input', aplicarFiltro);
    ponerCampo();
    document.addEventListener('langChange', () => {
      ponerCampo();
      setTimeout(aplicarFiltro, 30);
    });
    document.addEventListener('articleShown', () => setTimeout(marcarEnTema, 150));
  }

  const contactForm    = document.getElementById('contact-form');
  const contactSuccess = document.getElementById('contact-success');
  const contactSubmit  = document.getElementById('contact-submit');
  const contactDesc    = document.getElementById('contact-desc');

  const contactError   = document.getElementById('contact-error');
  const contactBack    = document.getElementById('contact-back');

  function textoContacto(clave, respaldo) {
    try {
      const lang = (typeof currentLang !== 'undefined' && currentLang) ? currentLang : 'es';
      if (typeof getTranslationValue === 'function') {
        return getTranslationValue(lang, clave) || respaldo;
      }
    } catch {  }
    return respaldo;
  }

  function limpiarErrorContacto() {
    if (contactError) {
      contactError.hidden = true;
      contactError.textContent = '';
    }
    if (contactForm) {
      contactForm.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    }
  }

  function mostrarErrorContacto(mensaje, nombreCampo) {
    if (!contactError) { alert(mensaje); return; }
    contactError.textContent = mensaje;
    contactError.hidden = false;
    const campo = nombreCampo && contactForm.querySelector('[name="' + nombreCampo + '"]');
    if (campo) {
      campo.classList.add('input-error');
      campo.focus({ preventScroll: true });
    }
    contactError.scrollIntoView({ behavior: SUAVE, block: 'center' });
  }

  function restaurarBotonContacto() {
    contactSubmit.disabled = false;
    contactSubmit.textContent = textoContacto('contact.submit', 'Enviar mensaje');
  }

  function correoCompleto(valor) {
    return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(valor.trim());
  }

  if (contactForm && contactSuccess) {
    contactForm.addEventListener('input', limpiarErrorContacto);

    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      limpiarErrorContacto();

      const campoEmail = contactForm.querySelector('[name="email"]');
      if (campoEmail && !correoCompleto(campoEmail.value)) {
        mostrarErrorContacto(
          textoContacto('contact.errors.email',
            'La dirección de correo parece incompleta: fíjate que no le falte el final, como «.com».'),
          'email'
        );
        return;
      }

      contactSubmit.disabled = true;
      contactSubmit.textContent = '...';

      try {
        const res = await fetch('https://formspree.io/f/xrejklra', {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: new FormData(contactForm)
        });

        if (res.ok) {
          contactForm.style.display = 'none';
          contactForm.hidden = true;
          if (contactDesc) { contactDesc.style.display = 'none'; }
          contactSuccess.removeAttribute('hidden');
          contactSuccess.style.display = 'block';
          contactSuccess.scrollIntoView({ behavior: SUAVE, block: 'center' });
        } else {
          let campoMal = '';
          let motivo = '';
          try {
            const datos = await res.json();
            if (datos.errors && datos.errors.length) {
              campoMal = datos.errors[0].field || '';
              motivo = datos.errors.map(x => x.message).join('; ');
            } else {
              motivo = datos.error || '';
            }
          } catch {  }
          console.error('[contacto] Formspree respondió ' + res.status + (motivo ? ': ' + motivo : ''));

          restaurarBotonContacto();
          if (campoMal === 'email') {
            mostrarErrorContacto(
              textoContacto('contact.errors.email',
                'La dirección de correo parece incompleta: fíjate que no le falte el final, como «.com».'),
              'email'
            );
          } else {
            mostrarErrorContacto(
              textoContacto('contact.errors.send',
                'No se pudo enviar el mensaje. Vuelve a intentarlo en unos minutos.'),
              campoMal
            );
          }
        }
      } catch {
        restaurarBotonContacto();
        mostrarErrorContacto(
          textoContacto('contact.errors.offline',
            'No hay conexión con el servidor. Revisa tu conexión a internet e inténtalo de nuevo.'),
          ''
        );
      }
    });
  }

  if (contactBack && contactForm && contactSuccess) {
    contactBack.addEventListener('click', function () {
      contactSuccess.setAttribute('hidden', '');
      contactSuccess.style.display = 'none';
      contactForm.reset();
      limpiarErrorContacto();
      contactForm.hidden = false;
      contactForm.style.display = '';
      if (contactDesc) { contactDesc.style.display = ''; }
      restaurarBotonContacto();
      contactForm.scrollIntoView({ behavior: SUAVE, block: 'center' });
      const primero = contactForm.querySelector('[name="name"]');
      if (primero) { primero.focus({ preventScroll: true }); }
    });
  }

  const isTouchDevice = window.matchMedia('(hover: none)').matches;

  const INDICE_TITULO = { es: 'En este tema', en: 'In this topic' };
  function armarIndice(art) {
    if (art.querySelector('.indice-tema')) return;
    const esRecursos = (art.dataset.i18n || '').includes('recursos-recomendados') ||
      (art.id === 'overlay-article-body' && typeof currentSlug !== 'undefined' && currentSlug === 'recursos-recomendados');
    if (esRecursos) return;
    const h2s = [...art.querySelectorAll(':scope > h2')];
    if (h2s.length < 3) return;
    const lang = (typeof currentLang !== 'undefined' && currentLang) || 'es';
    const nav = document.createElement('nav');
    nav.className = 'indice-tema';
    const titulo = document.createElement('div');
    titulo.className = 'indice-titulo';
    titulo.textContent = INDICE_TITULO[lang] || INDICE_TITULO.es;
    nav.setAttribute('aria-label', titulo.textContent);
    const ol = document.createElement('ol');
    h2s.forEach((h, i) => {
      h.id = h.id || 'seccion-' + (i + 1);
      const partes = h.innerHTML.split(/<br\s*\/?>/i);
      const a = document.createElement('a');
      a.href = '#' + h.id;
      a.innerHTML = partes[0] + (partes[1] ? ' <span>' + partes[1] + '</span>' : '');
      a.addEventListener('click', e => {
        e.preventDefault();
        const quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        h.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
      });
      const li = document.createElement('li');
      li.appendChild(a);
      ol.appendChild(li);
    });
    nav.append(titulo, ol);
    h2s[0].before(nav);
  }
  document.querySelectorAll('.article-body').forEach(art => {
    armarIndice(art);
    new MutationObserver(() => armarIndice(art)).observe(art, { childList: true });
  });
  document.addEventListener('langChange', () => {
    document.querySelectorAll('.indice-tema').forEach(n => n.remove());
    document.querySelectorAll('.article-body').forEach(armarIndice);
  });

  document.querySelectorAll('.article-card').forEach(card => {
    const vid  = card.querySelector('.card-bg-video');
    const link = card.querySelector('.article-link');

    if (vid && !isTouchDevice && !FYR_QUIETO) {
      card.addEventListener('mouseenter', () => vid.play().catch(() => {}));
      card.addEventListener('mouseleave', () => { vid.pause(); vid.currentTime = 0; });
    }


    if (link) {
      card.style.cursor = 'pointer';

      const openCard = () => {
        const slug = link.getAttribute('data-article');
        if (typeof window.openArticle === 'function' && slug) {
          window.openArticle(slug);
        } else {
          window.location.href = link.href;
        }
      };

      card.addEventListener('click', e => {
        if (!e.target.closest('.article-link')) openCard();
      });
    }
  });

  const LEER_TEMA = { es: 'Leer: ', en: 'Read: ' };
  const nombrarEnlaces = lang => {
    const prefijo = LEER_TEMA[lang] || LEER_TEMA.es;
    document.querySelectorAll('.article-card .article-link[data-article]').forEach(link => {
      const titulo = link.closest('.article-card').querySelector('.article-title');
      const texto = titulo ? titulo.textContent.trim() : '';
      if (texto) link.setAttribute('aria-label', prefijo + texto);
    });
  };
  nombrarEnlaces(document.documentElement.lang === 'en' ? 'en' : 'es');
  document.addEventListener('langChange', e => nombrarEnlaces(e.detail && e.detail.lang));

  const progressBar = document.getElementById('reading-progress');

  if (progressBar) {
    window.addEventListener('scroll', () => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
      progressBar.style.width = pct + '%';
      progressBar.setAttribute('aria-valuenow', Math.round(pct));
    }, { passive: true });
  }


  function textoCompartir(clave, porDefecto) {
    const t = translations[currentLang];
    return (t && t.share && t.share[clave]) || porDefecto;
  }

  function urlParaCompartir() {
    if (currentLang === 'en') {
      return new URL('en/' + (location.pathname.split('/').pop() || 'index.html'), location.href).toString();
    }
    const u = new URL(location.href);
    u.hash = '';
    u.searchParams.delete('lang');
    return u.toString();
  }

  async function copiarAlPortapapeles(texto) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(texto);
        return true;
      }
    } catch (err) {  }
    try {
      const ta = document.createElement('textarea');
      ta.value = texto;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  async function alCompartir(btn, url = urlParaCompartir(), titulo = document.title) {
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, url: url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const copiado = await copiarAlPortapapeles(url);
    if (!copiado) return;
    const etiqueta = btn.querySelector('.share-label');
    if (!etiqueta || btn.dataset.avisando === '1') return;
    const original = etiqueta.textContent;
    btn.dataset.avisando = '1';
    etiqueta.textContent = textoCompartir('copied', 'Enlace copiado');
    btn.classList.add('copiado');
    setTimeout(() => {
      etiqueta.textContent = original;
      btn.classList.remove('copiado');
      btn.dataset.avisando = '0';
    }, 2200);
  }

  const ICONO_COMPARTIR =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle>' +
    '<circle cx="18" cy="19" r="3"></circle><line x1="8.6" y1="10.5" x2="15.4" y2="6.5"></line>' +
    '<line x1="8.6" y1="13.5" x2="15.4" y2="17.5"></line></svg>';

  function montarBotonCompartir() {
    document.querySelectorAll('.article-hero-inner, #overlay-hero-content').forEach(hero => {
      const volver = hero.querySelector('.btn-outline-white');
      if (!volver) return;

      const esTema = hero.id === 'overlay-hero-content' ||
                     /(^|\/)tema-[^/]*\.html$/.test(location.pathname);
      if (!esTema) return;

      let btn = hero.querySelector('.btn-share');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-outline-white btn-share';
        btn.innerHTML = ICONO_COMPARTIR + '<span class="share-label"></span>';
        btn.addEventListener('click', e => {
          e.preventDefault();
          alCompartir(btn);
        });
        volver.insertAdjacentElement('afterend', btn);
      }
      if (btn.dataset.avisando !== '1') {
        btn.querySelector('.share-label').textContent = textoCompartir('button', 'Compartir este tema');
      }
      btn.setAttribute('aria-label', textoCompartir('ariaLabel', 'Compartir este tema'));
    });
  }

  montarBotonCompartir();
  document.addEventListener('langChange', () => setTimeout(montarBotonCompartir, 30));

  const TEXTOS_IMPRIMIR = {
    es: { boton: 'Imprimir', pasajes: 'Imprimir solo los pasajes y la conclusión' },
    en: { boton: 'Print', pasajes: 'Print only the passages and the conclusion' }
  };

  const ICONO_IMPRIMIR =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M7 8V3h10v5"></path><rect x="3" y="8" width="18" height="9" rx="1.5"></rect>' +
    '<rect x="7" y="14" width="10" height="7"></rect></svg>';

  function textoImprimir(clave) {
    return (TEXTOS_IMPRIMIR[currentLang] || TEXTOS_IMPRIMIR.es)[clave];
  }

  function ponerDireccionAlPie() {
    const pie = document.querySelector('body > footer');
    if (!pie) return;
    const u = new URL(location.href);
    u.hash = '';
    u.searchParams.delete('tema');
    if (currentLang === 'en') u.searchParams.set('lang', 'en');
    else u.searchParams.delete('lang');
    pie.setAttribute('data-direccion', u.toString());
  }

  function imprimirTema(soloPasajes) {
    document.documentElement.classList.toggle('solo-pasajes', soloPasajes);
    ponerDireccionAlPie();
    window.print();
  }

  function montarBotonImprimir() {
    document.querySelectorAll('.article-hero-inner, #overlay-hero-content').forEach(hero => {
      const volver = hero.querySelector('.btn-outline-white');
      if (!volver) return;

      const enCapa = hero.id === 'overlay-hero-content';
      const esTema = enCapa || /(^|\/)tema-[^/]*\.html$/.test(location.pathname);
      if (!esTema) return;

      let btn = hero.querySelector('.btn-print');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-outline-white btn-print';
        btn.innerHTML = ICONO_IMPRIMIR + '<span class="print-label"></span>';
        btn.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          imprimirTema(false);
        });
        (hero.querySelector('.btn-share') || volver).insertAdjacentElement('afterend', btn);
      }
      btn.querySelector('.print-label').textContent = textoImprimir('boton');

      const cuerpo = enCapa
        ? document.getElementById('overlay-article-body')
        : document.querySelector('.article-page .article-body');
      const hayPasajes = !!(cuerpo && cuerpo.querySelector('.scripture-block'));
      let fila = hero.querySelector('.print-pasajes');
      if (!hayPasajes) {
        if (fila) fila.remove();
        return;
      }
      if (!fila) {
        fila = document.createElement('div');
        fila.className = 'print-pasajes';
        const enlace = document.createElement('button');
        enlace.type = 'button';
        enlace.className = 'print-pasajes-link';
        enlace.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          imprimirTema(true);
        });
        fila.appendChild(enlace);
        btn.insertAdjacentElement('afterend', fila);
      }
      fila.querySelector('.print-pasajes-link').textContent = textoImprimir('pasajes');
    });
  }

  montarBotonImprimir();
  ponerDireccionAlPie();
  document.addEventListener('langChange', () => setTimeout(() => {
    montarBotonImprimir();
    ponerDireccionAlPie();
  }, 40));
  document.addEventListener('articleShown', () => setTimeout(() => {
    montarBotonImprimir();
    ponerDireccionAlPie();
  }, 0));
  window.addEventListener('beforeprint', ponerDireccionAlPie);
  window.addEventListener('afterprint', () => {
    document.documentElement.classList.remove('solo-pasajes');
  });

  const librosConEnlace = document.querySelectorAll('#libros-lista > .rec-book[id]');

  function montarCompartirLibros() {
    librosConEnlace.forEach(libro => {
      const compra = libro.querySelector('.rec-book-buy');
      const h = libro.querySelector('h2, h3');
      if (!compra || !h) return;
      const nombre = () => h.firstChild.textContent.trim();
      let btn = compra.querySelector('.rec-book-share');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rec-book-share';
        btn.innerHTML = ICONO_COMPARTIR + '<span class="share-label"></span>';
        btn.addEventListener('click', () => {
          const u = new URL('libro/' + (currentLang === 'en' ? 'en/' : '') + libro.id + '.html', location.href);
          alCompartir(btn, u.toString(), nombre());
        });
        compra.appendChild(btn);
      }
      if (btn.dataset.avisando !== '1') {
        btn.querySelector('.share-label').textContent = textoCompartir('book', 'Compartir');
      }
      btn.setAttribute('aria-label', textoCompartir('bookAria', 'Compartir') + ': ' + nombre());
    });
  }

  const coleccionesConEnlace = document.querySelectorAll('#libros-lista > .rec-linea[id]');

  function montarCompartirColecciones() {
    coleccionesConEnlace.forEach(linea => {
      const etiqueta = linea.dataset.etiquetas;
      const filtro = document.querySelector('#libros-filtro [data-etiqueta="' + etiqueta + '"]');
      const nombre = () => (filtro ? filtro.textContent.trim() : '');
      let btn = linea.querySelector('.rec-book-share');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rec-book-share';
        btn.innerHTML = ICONO_COMPARTIR + '<span class="share-label"></span>';
        btn.addEventListener('click', () => {
          const u = new URL('libro/' + (currentLang === 'en' ? 'en/' : '') + linea.id + '.html', location.href);
          alCompartir(btn, u.toString(), nombre());
        });
        linea.appendChild(btn);
      }
      const texto = etiqueta === 'propia' ? textoCompartir('books', 'Compartir estos libros')
                                          : textoCompartir('collection', 'Compartir la colección');
      if (btn.dataset.avisando !== '1') btn.querySelector('.share-label').textContent = texto;
      btn.setAttribute('aria-label', texto + ': ' + nombre());
    });
  }

  function abrirColeccionDelEnlace() {
    const linea = [...coleccionesConEnlace].find(x => '#' + x.id === location.hash);
    const filtro = linea && document.querySelector('#libros-filtro [data-etiqueta="' + linea.dataset.etiquetas + '"]');
    if (!filtro) return;
    filtro.click();
    document.getElementById('libros-filtro').scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  function abrirLibroDelEnlace() {
    abrirColeccionDelEnlace();
    const libro = [...librosConEnlace].find(x => '#' + x.id === location.hash);
    if (!libro) return;
    const unidad = libro.querySelector('.rec-libros-anterior') || libro;
    const ver = unidad.classList.contains('is-compacta') && unidad.querySelector('.rec-book-toggle');
    if (ver) ver.click();
    libro.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  if (librosConEnlace.length) {
    montarCompartirLibros();
    montarCompartirColecciones();
    document.addEventListener('langChange', () => setTimeout(montarCompartirColecciones, 30));
    document.addEventListener('langChange', () => setTimeout(montarCompartirLibros, 30));
    window.addEventListener('hashchange', abrirLibroDelEnlace);
    if (document.readyState === 'complete') setTimeout(abrirLibroDelEnlace, 60);
    else window.addEventListener('load', () => setTimeout(abrirLibroDelEnlace, 60));
  }
  document.addEventListener('articleShown', montarBotonCompartir);

  const btnSerie = document.getElementById('mm-compartir');
  if (btnSerie) {
    btnSerie.insertAdjacentHTML('afterbegin', ICONO_COMPARTIR);
    btnSerie.addEventListener('click', () => {
      alCompartir(btnSerie, new URL('video/' + btnSerie.dataset.serie + '.html', location.href).toString(), btnSerie.dataset.titulo);
    });
  }

  const scrollTopBtn = document.getElementById('scroll-top');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: SUAVE });
    });
  }

});
