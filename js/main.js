/** 
 * =========================================================================
 * FÉ Y RAZÓN — LÓGICA PRINCIPAL DE INTERFAZ
 * Controla animaciones, ciclos de video, UI global y formularios.
 * =========================================================================
 */

// 0. MODO QUIETO
// Quien pidió menos movimiento (prefers-reduced-motion) o ahorro de datos
// (navigator.connection.saveData: el ahorro de datos de Chrome en Android) ve
// los fondos como imagen fija y no descarga ningún video. La imagen es el
// póster en alta resolución, <nombre>-poster-hd.webp: el mismo fotograma que
// <nombre>-poster.webp, pero al tamaño del video y no a la mitad, porque acá no
// es un relleno de medio segundo sino lo que se ve todo el tiempo. Lo aplica
// FYRVideo.aquietar(); FYRVideo.quieto lo consultan router.js, adviento.js y
// multimedia.html.
const FYR_QUIETO =
  !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
  !!(navigator.connection && navigator.connection.saveData);

// 1. SISTEMA DE PRELOADER
// PRELOADER — Fade out cuando el primer video puede reproducir
(function () {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  let dismissed = false;
  
  // Función para ocultar y eliminar el preloader del DOM
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    preloader.classList.add('fade-out');
    setTimeout(() => preloader.remove(), 700); // Sincronizado con la transición CSS
  };

  // En modo quieto no hay video que esperar: el 'canplay' no llegaría nunca y
  // la pantalla quedaría tapada los 2,2 s del failsafe.
  if (FYR_QUIETO) { dismiss(); return; }

  // Estrategia 1: Quitar preloader cuando el video del Hero esté listo
  const firstVideo = document.querySelector('.hero-video.active');
  if (firstVideo) {
    firstVideo.addEventListener('canplay', dismiss, { once: true });
  }

  // Estrategia 2: Límite de tiempo por seguridad (Failsafe)
  setTimeout(dismiss, 2200);
})();

// 1b. ARRANQUE DE LOS VIDEOS DE FONDO
//
// Todos los videos del sitio son de fondo, mudos y en bucle, y los arranca el
// JavaScript: unos empiezan con preload="none" para no descargarlos en cada
// visita, y los del crossfade se van encadenando entre sí.
//
// Safari en el iPhone rechaza un play() pedido cuando el archivo todavía no
// tiene datos. El rechazo llega como una promesa fallida, fácil de tragarse con
// un catch vacío, y el video se queda congelado en el póster. Peor: como nunca
// empieza, tampoco dispara el 'ended' que encadenaría el siguiente, así que la
// sección entera se queda quieta. En Chrome no se notaba porque es más
// permisivo con el arranque automático.
//
// Estas funciones concentran el arranque y la parada de todos los videos del
// sitio, acá y en router.js. reproducir() pide la carga, marca autoplay —que es
// lo que Safari respeta de verdad, más que un play() a mano— y reintenta cada
// vez que llegan datos, mientras ese video siga siendo el que toca mostrar.
window.FYRVideo = (function () {
  const gestionados = [];

  // Modo quieto (ver 0.): el video queda parado en su póster y sin fuente. Con
  // preload="none" no alcanza: medido el 9-dic-2026 en Chrome, tras un load()
  // (el que hace tema.js al cambiar los videos del tema litúrgico) el video
  // bajó datos igual y llegó a readyState 4. Sin fuente no hay nada que pedir;
  // y si ya se estaba bajando (el hero trae preload="auto" en el HTML y lo pide
  // antes de que corra este script), load() corta la descarga y el elemento
  // vuelve a mostrar el póster.
  // conPoster: false para los que están ocultos (opacidad 0) y no hace falta
  // que bajen la imagen grande.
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

  function reproducir(video) {
    if (!video) return;
    if (FYR_QUIETO) { aquietar(video); return; }
    video.dataset.fyrCorriendo = '1';
    video.preload = 'auto';
    video.autoplay = true;
    // load() solo si el navegador todavía no eligió una fuente: con un video que
    // ya está cargando, volver a llamarlo reiniciaría la descarga.
    if (video.readyState === 0 && !video.currentSrc) video.load();
    video.play().catch(() => {});

    if (video.dataset.fyrReintento) return;
    video.dataset.fyrReintento = '1';
    gestionados.push(video);

    // Solo se insiste con el video que debe estar sonando: los que salen del
    // crossfade quedan marcados y no se resucitan solos.
    const reintentar = () => {
      if (video.dataset.fyrCorriendo === '1' && video.paused) video.play().catch(() => {});
    };
    ['loadeddata', 'canplay', 'canplaythrough'].forEach(ev => video.addEventListener(ev, reintentar));
  }

  function detener(video) {
    if (!video) return;
    video.dataset.fyrCorriendo = '0';
    // Se le saca el autoplay además de pausarlo: los videos del overlay se
    // reutilizan con otras fuentes al abrir el artículo siguiente, y con el
    // autoplay puesto arrancarían los tres a la vez en cuanto tuvieran datos.
    video.autoplay = false;
    video.pause();
  }

  function reanudar() {
    if (FYR_QUIETO) return;
    gestionados.forEach(v => {
      if (v.dataset.fyrCorriendo === '1' && v.paused) v.play().catch(() => {});
    });
  }

  // Último recurso: con el ahorro de energía de iOS activado, el sistema
  // bloquea todo arranque automático y solo lo permite tras un gesto.
  ['touchstart', 'click'].forEach(ev =>
    document.addEventListener(ev, reanudar, { passive: true })
  );

  // iOS también congela los videos al volver de segundo plano.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') reanudar();
  });

  // Lo que el HTML ya trae arrancando (autoplay o preload="auto": el hero de
  // cada página y el de multimedia.html) se para acá, antes de que llegue a
  // reproducirse. Los scripts van con defer, así que el documento ya está
  // completo. Los demás videos esperan con preload="none" y, si alguien los
  // pide, pasan por reproducir(), que los aquieta igual.
  if (FYR_QUIETO) {
    document.querySelectorAll('video[autoplay], video[preload="auto"]').forEach(v => {
      aquietar(v, v.classList.contains('active'));
    });
  }

  return { reproducir, detener, reanudar, aquietar, quieto: FYR_QUIETO };
})();

document.addEventListener('DOMContentLoaded', function () {

  // Modo quieto: tema.js acaba de devolverles la fuente a los videos del tema
  // litúrgico y de llamar a load() en su propio DOMContentLoaded, que corre antes
  // que este. Es la misma tarea y el navegador todavía no hizo el pedido, así que
  // quitar las fuentes acá evita la descarga entera. El póster grande lo ponen
  // después VideoManager y reproducir() en el que queda a la vista.
  if (FYR_QUIETO) document.querySelectorAll('video').forEach(v => window.FYRVideo.aquietar(v, false));

  const header = document.getElementById('header');

  // 2. MENÚ HAMBURGUESA (Móvil)
  const hamburger = document.getElementById('hamburger');
  const navList   = document.querySelector('.nav-links');

  if (hamburger && navList) {
    hamburger.addEventListener('click', () => {
      const isOpen = navList.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('no-scroll', isOpen);
      header.classList.toggle('nav-open', isOpen);
    });

    navList.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navList.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('no-scroll');
        header.classList.remove('nav-open');
      });
    });
  }

  // 2b. MENÚ COMPACTO. Si los ítems no entran en una línea (idiomas de palabras largas
  // en anchos intermedios), el encabezado usa el menú del celular: header.nav-compact en
  // style.css. Se mide al cargar, al cambiar el ancho o el idioma y cuando llegan las fuentes.
  if (hamburger && navList) {
    const logo = header.querySelector('.logo');
    const idioma = document.getElementById('lang-dropdown');
    const GAP = 32;        // nav ul { gap } de escritorio
    const AIRE = 24;       // mínimo entre el menú y el logo o el selector de idioma
    const cerrarMenu = () => {
      navList.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
      header.classList.remove('nav-open');
    };
    const ajustarMenu = () => {
      if (header.classList.contains('nav-open')) return;   // abierto, la letra es otra
      let compacto = false;
      if (window.innerWidth > 900 && logo && idioma) {
        // Sin los ítems ocultos (Multimedia fuera del español): no ocupan lugar.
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

  // 3 & 4. CICLO DE VIDEO (Hero y Contacto)
  // VideoManager encapsula el crossfade infinito reutilizable para cualquier grupo de videos.

  function VideoManager(selector) {
    // Los huecos del overlay de artículo (#article-overlay) llevan la MISMA clase
    // .hero-video, pero están vacíos hasta que se abre un tema: los rellena
    // router.js con las fuentes del artículo. Si entran en esta rotación, al
    // llegarles el turno no hay nada que reproducir y el hero se queda mostrando
    // el fondo, uno tras otro, hasta volver al principio. Se quedan fuera: de
    // ellos se ocupa el router con su propio ciclo.
    const videos = Array.from(document.querySelectorAll(selector))
      .filter(v => !v.closest('#article-overlay'));
    if (!videos.length) return;

    // Modo quieto: sin rotación. Queda el primero, fijo, con su póster grande;
    // el vigilante, si se armara, pasaría de un póster al siguiente cada 8 s.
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
    const TRANSITION_MS = 1200; // Debe coincidir con el transition de CSS
    const ESPERA_ARRANQUE = 8000; // margen para que un video descargue y arranque

    // La rotación vivía solo de los eventos 'timeupdate' y 'ended'. Si a un video
    // le tocaba el turno y no llegaba a reproducirse —con preload="none" hay que
    // descargarlo justo en ese momento— no disparaba ninguno de los dos, y la
    // cadena entera se quedaba clavada ahí. Con dos videos casi no se notaba; con
    // cinco, tarde o temprano uno falla y la sección se para.
    //
    // Este vigilante se arma en cada cambio: si el video que debería estar
    // corriendo no ha avanzado ni un fotograma pasado el margen, se salta al
    // siguiente en vez de dejar el hero congelado.
    function vigilar() {
      clearTimeout(vigilante);
      const actual = videos[currentIndex];
      const marca = actual.currentTime;
      vigilante = setTimeout(() => {
        // Salvavidas: si por lo que sea el que toca perdió la clase, devolvérsela.
        // Sin esto el hero se queda con el fondo a la vista y ya no vuelve.
        if (!actual.classList.contains('active')) actual.classList.add('active');
        const atascado = actual.paused || actual.currentTime === marca || actual.error;
        if (atascado && videos.length > 1) {
          isTransitioning = false; // por si quedó a medias
          advance();
        }
      }, ESPERA_ARRANQUE);
    }

    // Tener listo el siguiente evita el parón: mientras se ve uno, el que viene
    // ya se está descargando, así que al llegarle el turno arranca en el acto.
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
        // Un solo video: no hay a dónde pasar, pero hay que soltar el cerrojo o
        // la rotación no vuelve a moverse nunca.
        isTransitioning = false;
        return;
      }

      currentIndex = index;
      nextVideo.currentTime = 0;
      window.FYRVideo.reproducir(nextVideo);
      nextVideo.classList.add('active');
      vigilar();
      precargarSiguiente();

      // Se apaga TODO lo que no sea el video actual en este momento, en vez de
      // apagar la referencia guardada hace 1,2 s. Al cerrar la vuelta esa
      // referencia podía ser justo el video que acababa de volver a tocar, se le
      // quitaba la clase y el hero se quedaba en el fondo marrón sin retomar.
      // Así siempre queda exactamente uno encendido: el que corresponde.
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
      if (isTransitioning) return;
      isTransitioning = true;
      show((currentIndex + 1) % videos.length);
    }

    videos.forEach(video => {
      video.addEventListener('timeupdate', function () {
        if (isTransitioning || !this.duration) return;
        if (this.currentTime >= this.duration - 1.3) advance();
      });
      video.addEventListener('ended', advance);
      // Si un archivo falla del todo, no esperar al vigilante.
      video.addEventListener('error', function () {
        if (videos[currentIndex] === this) {
          isTransitioning = false;
          advance();
        }
      });
    });

    window.FYRVideo.reproducir(videos[0]);
    vigilar();
    precargarSiguiente();
  }

  VideoManager('.hero-video');

  // Lazy-init contact video cuando la sección entra al viewport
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

  // Lazy-init meditación cuando entra al viewport. Este es el único que no
  // forma parte de un crossfade: va solo y en bucle.
  const meditacionVid = document.querySelector('.meditacion-video');
  if (meditacionVid) {
    new IntersectionObserver((entries, obs) => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      window.FYRVideo.reproducir(meditacionVid);
    }, { rootMargin: '300px' }).observe(meditacionVid);
  }

  // De volver de segundo plano se encarga FYRVideo, que sabe cuáles son los
  // videos que tienen que estar corriendo en cada momento.

  // 5. EFECTOS DEL HEADER AL HACER SCROLL
  // Cambia la opacidad y colores del menú según la posición del scroll.

  const hero = document.getElementById('hero');

  // Cambia la apariencia del header (transparente -> sólido) al hacer scroll.
  // Los colores del selector de idioma se dejan al CSS a propósito: cuando se
  // fijaban acá con estilo inline, ganaban a toda regla posterior y el selector
  // quedaba negro sobre negro con el menú móvil abierto.
  function updateHeaderScroll() {
    header.classList.toggle('scrolled', window.scrollY > 50);
  }

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  // 6. ANIMACIONES DE REVEAL (Aparición gradual)
  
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
  revealOnScroll(); // Run on load

  // 7. INDICADOR DE SECCIÓN ACTIVA EN NAVEGACIÓN
  
  const navLinks = document.querySelectorAll('nav a');

  // Solo en la portada, donde el menú apunta a secciones (#hero, #mision…). En
  // temas.html y las demás páginas el menú lleva a otras páginas, y este
  // indicador le borraba la marca fija de «active» a la página actual.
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

  // 8. CICLO DE CITAS DE MEDITACIÓN
  // Rotación automática de textos bíblicos con soporte multi-idioma.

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

    // Actualiza el DOM con la cita específica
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

    function startCycle() {
      clearInterval(quoteTimer);
      quoteTimer = setInterval(cycleQuote, 11000);
    }

    document.addEventListener('langChange', (e) => {
      // Reinicia el ciclo al cambiar de idioma para mostrar la cita correcta de inmediato
      const quotes = getQuotes();
      if (!quotes) return;
      quoteIndex = 0;
      showQuote(quotes, quoteIndex);
      startCycle();
    });

    startCycle();
  }

  // 8b. CITA MINI DE temas.html
  // Las mismas citas de la meditación, en la tarjeta chica del final de la
  // página de temas. Arranca en una cita al azar para no repetir siempre la
  // primera, y la línea dorada marca el tiempo que falta para la siguiente.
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

    const pintarMini = (q) => {
      miniRef.textContent   = q.ref;
      miniTexto.textContent = '“' + q.text + '”';
      if (miniBarra) {
        miniBarra.style.setProperty('--cita-mini-ms', MINI_MS + 'ms');
        miniBarra.classList.remove('corre');
        void miniBarra.offsetWidth; // reinicia la animación de la línea
        miniBarra.classList.add('corre');
      }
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
      clearInterval(miniTimer);
      siguienteMini(false);
      miniTimer = setInterval(() => siguienteMini(true), MINI_MS);
    };

    // El diccionario puede llegar después de DOMContentLoaded: se arranca con el
    // primer langChange y se reinicia en cada cambio de idioma, conservando la cita.
    document.addEventListener('langChange', () => {
      const qs = citasMini();
      if (miniIdx < 0 || !qs) { arrancarMini(); return; }
      // Ya había una cita: la misma, en el idioma nuevo, y el reloj de nuevo a cero.
      clearInterval(miniTimer);
      miniIdx = miniIdx % qs.length;
      pintarMini(qs[miniIdx]);
      miniTimer = setInterval(() => siguienteMini(true), MINI_MS);
    });
    if (citasMini()) arrancarMini();
  }

  // 8c. FILTRO Y BUSCADOR DE temas.html
  // Cada tarjeta declara su grupo en el enlace (data-cat) y el filtro vive en
  // la misma página, así un tema nuevo se agrega en un solo lugar. La búsqueda
  // mira el título y el resumen ya traducidos, sin distinguir tildes.
  const filtroCaja = document.getElementById('temas-filtro');
  if (filtroCaja) {
    const tarjetas = [...document.querySelectorAll('#temas .article-card')];
    const buscador = document.getElementById('temas-buscar');
    const vacio    = document.getElementById('temas-vacio');
    let grupo = 'todos';

    const plano = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

    const aplicarFiltro = () => {
      const q = plano(buscador ? buscador.value.trim() : '');
      let visibles = 0;
      tarjetas.forEach(card => {
        const link = card.querySelector('.article-link');
        const cat  = link ? link.dataset.cat : '';
        const texto = plano(card.querySelector('.article-title')?.textContent + ' ' +
                            card.querySelector('.article-excerpt')?.textContent);
        const ok = (grupo === 'todos' || cat === grupo) && (!q || texto.includes(q));
        card.hidden = !ok;
        if (ok) {
          visibles++;
          card.classList.add('visible'); // por si el reveal todavía no la mostró
        }
      });
      if (vacio) vacio.hidden = visibles > 0;
    };

    filtroCaja.addEventListener('click', e => {
      const chip = e.target.closest('[data-grupo]');
      if (!chip) return;
      grupo = chip.dataset.grupo;
      filtroCaja.querySelectorAll('[data-grupo]').forEach(b =>
        b.setAttribute('aria-pressed', String(b === chip)));
      aplicarFiltro();
    });
    if (buscador) buscador.addEventListener('input', aplicarFiltro);
    // Al cambiar de idioma cambian los títulos: se vuelve a filtrar sobre el texto nuevo.
    document.addEventListener('langChange', () => setTimeout(aplicarFiltro, 30));
  }

  // 9. FORMULARIO DE CONTACTO (AJAX via Formspree)
  const contactForm    = document.getElementById('contact-form');
  const contactSuccess = document.getElementById('contact-success');
  const contactSubmit  = document.getElementById('contact-submit');
  const contactDesc    = document.getElementById('contact-desc');

  const contactError   = document.getElementById('contact-error');
  const contactBack    = document.getElementById('contact-back');

  // Texto traducido al idioma activo, con respaldo en español si la clave no existe
  // todavía (translations.js carga solo el idioma en uso, y puede no haber cargado).
  function textoContacto(clave, respaldo) {
    try {
      const lang = (typeof currentLang !== 'undefined' && currentLang) ? currentLang : 'es';
      if (typeof getTranslationValue === 'function') {
        return getTranslationValue(lang, clave) || respaldo;
      }
    } catch { /* i18n no disponible */ }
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

  // Muestra el motivo junto al formulario y lleva el foco al campo culpable, que es
  // lo que faltaba: antes el fallo se resumía en «hubo un error» y el visitante no
  // tenía cómo saber qué corregir.
  function mostrarErrorContacto(mensaje, nombreCampo) {
    if (!contactError) { alert(mensaje); return; }
    contactError.textContent = mensaje;
    contactError.hidden = false;
    const campo = nombreCampo && contactForm.querySelector('[name="' + nombreCampo + '"]');
    if (campo) {
      campo.classList.add('input-error');
      campo.focus({ preventScroll: true });
    }
    contactError.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function restaurarBotonContacto() {
    contactSubmit.disabled = false;
    contactSubmit.textContent = textoContacto('contact.submit', 'Enviar mensaje');
  }

  // `type="email"` da por buena una dirección sin punto final («ana@gmail»), que es
  // válida en una intranet pero que Formspree rechaza con 422 TYPE_EMAIL. Se exige
  // aquí el dominio con punto, para avisar antes de gastar el envío.
  function correoCompleto(valor) {
    return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(valor.trim());
  }

  if (contactForm && contactSuccess) {
    // El aviso se retira apenas el visitante corrige lo que sea que estaba mal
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

      contactSubmit.disabled = true; // Evita múltiples envíos
      contactSubmit.textContent = '...';

      try {
        // Envío mediante Formspree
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
          // Scroll suave hacia el mensaje de éxito
          contactSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          // Formspree contestó con un error y su cuerpo dice cuál: qué campo y por qué.
          // Se traduce al visitante en vez de descartarlo.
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
          } catch { /* la respuesta no era JSON */ }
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

  // Vuelve del acuse de recibo al formulario, en blanco y listo para otro mensaje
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
      contactForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const primero = contactForm.querySelector('[name="name"]');
      if (primero) { primero.focus({ preventScroll: true }); }
    });
  }

  const isTouchDevice = window.matchMedia('(hover: none)').matches;

  // 9b. ÍNDICE DE CADA TEMA (9-dic-2026)
  // Recuadro «En este tema» antes de la primera sección, armado con los <h2> del
  // artículo: no hay que escribir nada por idioma. El texto del artículo lo
  // reemplazan translations.js (al cambiar de idioma) y router.js (al abrir un
  // tema encima de temas.html), así que un MutationObserver lo vuelve a armar
  // cada vez que el índice desaparece. Recursos recomendados no es un tema.
  // Los enlaces no tocan location.hash: en Chrome un cambio de hash dispara
  // 'popstate', y el router lo tomaría como «volver» y cerraría el artículo.
  const INDICE_TITULO = {
    es: 'En este tema', en: 'In this topic', ja: 'このテーマの内容', tl: 'Sa paksang ito',
    da: 'I dette emne', la: 'In hoc argumento', fr: 'Dans ce thème', pt: 'Neste tema',
    sw: 'Katika mada hii', it: 'In questo tema', ln: 'Na likambo oyo', ig: "N'isiokwu a",
  };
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
      // «Título<br>Cita»: la cita va aparte, más chica.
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
  // El título del recuadro sigue al idioma aunque el artículo no se reemplace.
  document.addEventListener('langChange', () => {
    document.querySelectorAll('.indice-tema').forEach(n => n.remove());
    document.querySelectorAll('.article-body').forEach(armarIndice);
  });

  // 10. INTERACTIVIDAD DE TARJETAS DE ARTÍCULO
  document.querySelectorAll('.article-card').forEach(card => {
    const vid  = card.querySelector('.card-bg-video');
    const link = card.querySelector('.article-link');

    if (vid && !isTouchDevice && !FYR_QUIETO) {
      card.addEventListener('mouseenter', () => vid.play().catch(() => {}));
      card.addEventListener('mouseleave', () => { vid.pause(); vid.currentTime = 0; });
    }

    // Hacer que toda la tarjeta sea clickable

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

      // Soporte para iOS Safari: 
      // touchend es más fiable para elementos no interactivos nativamente.
      card.addEventListener('touchend', e => {
        if (e.target.closest('.article-link')) return;
        e.preventDefault();
        openCard();
      }, { passive: false });

      card.addEventListener('click', e => {
        if (!e.target.closest('.article-link')) openCard();
      });
    }
  });

  // 11. BARRA DE PROGRESO DE LECTURA
  const progressBar = document.getElementById('reading-progress');

  if (progressBar) {
    window.addEventListener('scroll', () => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
      progressBar.style.width = pct + '%';
      progressBar.setAttribute('aria-valuenow', Math.round(pct));
    }, { passive: true });
  }

  // 12. BOTÓN "COMPARTIR ESTE TEMA"
  //
  // Va al lado de "Volver a Temas", tanto en la página propia del tema como en
  // el overlay que se abre desde la portada. Se inyecta por JS y NO desde los
  // diccionarios a propósito: si el texto viviera en el `hero` de cada tema,
  // habría que escribirlo 11 temas x 12 idiomas. Así vive en una sola clave
  // `share` por idioma.
  //
  // La URL que comparte es la del tema con su etiqueta de idioma
  // (tema-<slug>.html?lang=xx), que es una página real del sitio: quien la
  // abra ve el artículo directamente, sin pasar por la portada.

  function textoCompartir(clave, porDefecto) {
    const t = translations[currentLang];
    return (t && t.share && t.share[clave]) || porDefecto;
  }

  function urlParaCompartir() {
    // Dentro del overlay la barra ya muestra la URL del tema (la pone
    // router.js), así que en los dos casos alcanza con la ruta actual; lo único
    // que se fuerza es que el idioma quede escrito. Salvo el español, que va sin
    // parámetro como su canónica (ver translations.js, paso 2 de aplicarIdioma).
    const u = new URL(location.href);
    u.hash = '';
    if (currentLang === 'es') u.searchParams.delete('lang');
    else u.searchParams.set('lang', currentLang);
    return u.toString();
  }

  async function copiarAlPortapapeles(texto) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(texto);
        return true;
      }
    } catch (err) { /* sigue por el camino viejo */ }
    // Respaldo para navegadores sin Clipboard API o fuera de HTTPS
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

  async function alCompartir(btn) {
    const url = urlParaCompartir();
    const titulo = document.title;
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, url: url });
        return;
      } catch (err) {
        // El usuario canceló el diálogo del sistema: no se copia nada.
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
    // Un botón por hero: el de la página propia y el del overlay.
    document.querySelectorAll('.article-hero-inner, #overlay-hero-content').forEach(hero => {
      const volver = hero.querySelector('.btn-outline-white');
      if (!volver) return;              // el overlay vacío, antes de abrir nada

      // Solo en los temas: las páginas tema-*.html y el overlay. Privacidad y
      // "Sobre este sitio" tienen el mismo hero pero no son temas, y ahí un
      // botón que dice "Compartir este tema" no querría decir nada.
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
  // El hero se vuelve a pintar al cambiar de idioma y al abrir un artículo en
  // el overlay: en los dos casos el botón hay que volver a ponerlo.
  document.addEventListener('langChange', () => setTimeout(montarBotonCompartir, 30));
  document.addEventListener('articleShown', montarBotonCompartir);

  // 13. BOTÓN "VOLVER ARRIBA"
  const scrollTopBtn = document.getElementById('scroll-top');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

});
