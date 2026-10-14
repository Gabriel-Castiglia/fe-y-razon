/** 
 * =========================================================================
 * FÉ Y RAZÓN — SISTEMA DE NAVEGACIÓN SPA
 * Controla el overlay de artículos, inyección de contenido y navegación interna.
 * =========================================================================
 */

// El arranque de los videos de fondo vive en main.js (FYRVideo), que es donde
// está explicado por qué no alcanza con un play() a secas. Esta reserva es por
// si alguna página cargara router.js sin main.js: sin ella, un artículo abierto
// se quedaría sin fondo.
window.FYRVideo = window.FYRVideo || {
  reproducir: v => { if (v) v.play().catch(() => {}); },
  detener:    v => { if (v) v.pause(); },
  reanudar:   () => {},
};

// 1. CONFIGURACIÓN DE RUTAS Y RECURSOS
// Configuración de artículos: videos asociados y punteros de navegación.
// provisional: true  → el artículo aún no está redactado en todos los idiomas.
// completedLangs     → lista de idiomas donde el artículo YA está completo.
//                      El aviso provisional NO se muestra para esos idiomas.
//                      Para marcar un nuevo idioma como completo, agregar su código:
//                      completedLangs: ['es', 'en']
const ARTICLES = {
  'sacerdocio':            { videos: ['conf04','sacerdote02'], prev: 'transubstanciacion', next: 'los-santos' },
  'por-que-creemos':       { videos: ['oracion01','conf01'],             prev: 'la-santisima-trinidad',           next: 'la-primacia-de-pedro' },
  'la-eucaristia':         { videos: ['calis01','ofertorio01'],               prev: 'la-primacia-de-pedro',      next: 'transubstanciacion' },
  'transubstanciacion':    { videos: ['custodia01','altar01'],                        prev: 'la-eucaristia',        next: 'sacerdocio' },
  'los-santos':            { videos: ['rosario01','retablo01'],       prev: 'sacerdocio',   next: 'el-purgatorio' },
  'la-santisima-trinidad': { videos: ['crucifijo01','roseton01'], prev: 'la-nueva-ley',           next: 'por-que-creemos' },
  'el-purgatorio':         { videos: ['velas01','cirio01'], prev: 'los-santos',next: 'la-nueva-ley' },
  'la-nueva-ley':          { videos: ['breviario01','conf02'], prev: 'el-purgatorio',        next: 'la-santisima-trinidad' },
  'la-primacia-de-pedro':  { videos: ['vaticano01','conf03'],                         prev: 'por-que-creemos',         next: 'la-eucaristia' },
  'recursos-recomendados': { videos: [],                                          prev: 'la-santisima-trinidad', next: 'por-que-creemos' },
};

const VIDEO_BASE = 'Recursos/Videos/';
const OV_TRANSITION = 1200;

// URL de la portada tal como se cargó. Al abrir un artículo la barra del
// navegador pasa a mostrar la URL propia del tema, así que hay que recordar a
// dónde se vuelve: `location.pathname` ya no sirve, porque para entonces es la
// del artículo.
const HOME_URL = location.pathname + location.search + location.hash;

// Si la página ya trae el menú en hero-mode (temas.html), cerrar un artículo no
// se lo quita. router.js se carga con defer, así que el header ya existe.
const HEADER_HERO_INICIAL = !!(document.getElementById('header') &&
  document.getElementById('header').classList.contains('hero-mode'));

/**
 * URL compartible de un tema, con su etiqueta de idioma.
 * Apunta a `tema-<slug>.html?lang=xx`, que es una página real del sitio: quien
 * reciba el enlace ve ese artículo directamente, sin pasar por la portada y en
 * el idioma en que se compartió. El español va sin etiqueta: es la canónica, y
 * `?lang=es` Google lo toma por un duplicado sin canónica.
 * @param {string} slug - ID del tema.
 * @returns {string}
 */
function articleUrl(slug) {
  return 'tema-' + slug + '.html' + (currentLang === 'es' ? '' : '?lang=' + currentLang);
}
window.articleUrl = articleUrl;

let currentSlug    = null;    // Identificador del artículo actual abierto
let ovIndex        = 0;       // Índice del video en reproducción dentro del overlay
let ovTransitioning = false;  // Flag para evitar conflictos durante el crossfade de videos

// 2. HELPERS DE DOM
/**
 * Retorna los elementos de video destinados al fondo del overlay.
 */
function ovVids() {
  return [
    document.getElementById('ov-vid-1'),
    document.getElementById('ov-vid-2'),
    document.getElementById('ov-vid-3'),
    document.getElementById('ov-vid-4'),
  ];
}

// 3. GESTIÓN DEL CICLO DE VIDA DE VIDEOS EN OVERLAY
/**
 * Detiene y limpia los videos del overlay para liberar memoria y recursos.
 */
function stopOverlayVideos() {
  ovTransitioning = false;
  ovIndex = 0;
  ovVids().forEach(v => {
    if (!v) return;
    if (v._ovTimeUpdate) v.removeEventListener('timeupdate', v._ovTimeUpdate);
    if (v._ovEnded)      v.removeEventListener('ended',      v._ovEnded);
    v._ovTimeUpdate = null;
    v._ovEnded      = null;
    window.FYRVideo.detener(v);
    v.removeAttribute('src');
    [...v.querySelectorAll('source')].forEach(s => s.remove());
    v.removeAttribute('poster');
    v.load();
  });
}

/**
 * Inicia el sistema de crossfade para los videos de fondo del artículo abierto.
 * @param {number} count - Cantidad de videos a ciclar.
 */
function initOverlayVideos(count) {
  ovIndex        = 0;
  ovTransitioning = false;
  const vids     = ovVids().slice(0, count);
  if (!vids.length) return;

  // Modo quieto (main.js, 0.): el fondo del artículo es el póster grande del
  // primero, sin rotación ni precarga. aquietar() corta además la descarga que
  // pudo haber empezado el load() de showArticle.
  if (window.FYRVideo.quieto) {
    vids.forEach((v, i) => {
      window.FYRVideo.aquietar(v, i === 0);
      v.classList.toggle('active', i === 0);
    });
    return;
  }

  // Mismo problema y misma cura que en el hero de main.js: la rotación dependía
  // solo de 'timeupdate' y 'ended', así que un video que no llegaba a arrancar
  // dejaba el fondo del artículo congelado para siempre. El vigilante salta al
  // siguiente si el que toca no avanza, y se precarga el que viene para que no
  // haya parón al cambiar.
  const OV_ESPERA = 8000;
  let ovVigilante = null;

  function vigilarOv() {
    clearTimeout(ovVigilante);
    const actual = vids[ovIndex];
    if (!actual) return;
    const marca = actual.currentTime;
    ovVigilante = setTimeout(() => {
      if (!actual.classList.contains('active')) actual.classList.add('active');
      const atascado = actual.paused || actual.currentTime === marca || actual.error;
      if (atascado && vids.length > 1) {
        ovTransitioning = false;
        advanceOv();
      }
    }, OV_ESPERA);
  }

  function precargarOv() {
    if (vids.length < 2) return;
    const siguiente = vids[(ovIndex + 1) % vids.length];
    if (siguiente.preload !== 'auto') siguiente.preload = 'auto';
    if (siguiente.readyState === 0 && !siguiente.currentSrc) siguiente.load();
  }

  function advanceOv() {
    if (ovTransitioning || vids.length <= 1) return;
    ovTransitioning = true;
    const prevIdx  = ovIndex;
    ovIndex        = (ovIndex + 1) % vids.length;
    const prev     = vids[prevIdx];
    const next     = vids[ovIndex];
    next.currentTime = 0;
    window.FYRVideo.reproducir(next);
    next.classList.add('active');
    vigilarOv();
    precargarOv();
    // Apagar lo que no sea el actual EN ESTE MOMENTO (ver la nota de main.js):
    // apagar la referencia guardada 1,2 s antes dejaba el fondo sin ningún video
    // encendido al cerrar la vuelta.
    setTimeout(() => {
      const actual = vids[ovIndex];
      vids.forEach(v => {
        if (v === actual) return;
        v.classList.remove('active');
        window.FYRVideo.detener(v);
        v.currentTime = 0;
      });
      actual.classList.add('active');
      ovTransitioning  = false;
    }, OV_TRANSITION);
  }

  vids.forEach((v, i) => {
    const onTime = function () {
      if (ovTransitioning) return;
      if (!this.duration || this.currentTime < this.duration - 1.3) return;
      advanceOv();
    };
    v._ovTimeUpdate = onTime;
    v._ovEnded      = advanceOv;
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('ended',      advanceOv);
    v.classList.toggle('active', i === 0);
  });

  vigilarOv();
  precargarOv();

  // El arranque va por FYRVideo (main.js): estos videos se acaban de crear con
  // load(), así que son justamente los que llegan sin datos al primer play() y
  // los que Safari dejaba congelados en el póster.
  window.FYRVideo.reproducir(vids[0]);
}

// 4. RENDERIZADO DINÁMICO
/**
 * Genera el HTML para los botones de navegación "Anterior" y "Siguiente".
 * @param {string} slug - ID del artículo actual.
 */
function buildOverlayNav(slug) {
  const cfg    = ARTICLES[slug];
  const tp     = translations[currentLang].topicPages;
  const common = tp.common || {};
  const tSlug  = tp[slug] || {};
  const tNav   = tSlug.nav || {};

  const prevLbl = common.prevLabel || 'Artículo anterior';
  const nextLbl = common.nextLabel || 'Siguiente artículo';
  const prevTit = tNav.prevTitle || cfg.prev;
  const nextTit = tNav.nextTitle || cfg.next;

  document.getElementById('overlay-article-nav').innerHTML =
    `<a href="#" class="article-nav-card prev" data-article="${cfg.prev}">` +
      `<span>${prevLbl}</span><h3>${prevTit}</h3>` +
    `</a>` +
    `<a href="#" class="article-nav-card next" data-article="${cfg.next}">` +
      `<span>${nextLbl}</span><h3>${nextTit}</h3>` +
    `</a>`;
}

/**
 * Ejecuta la animación de aparición de elementos dentro del overlay.
 */
function runOverlayReveal() {
  const ov = document.getElementById('article-overlay');
  if (!ov || ov.hasAttribute('hidden')) return;
  ov.querySelectorAll('.reveal, .reveal-left').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight * 0.85) el.classList.add('visible');
  });
}

// 5. API PÚBLICA DE NAVEGACIÓN
/**
 * Abre un artículo, inyecta su contenido y activa su fondo de video.
 * @param {string} slug - ID del tema a mostrar.
 */
function showArticle(slug, skipHistory = false) {
  const cfg = ARTICLES[slug];
  if (!cfg) return;

  // Los diccionarios se cargan de a uno (ver js/translations.js). En la práctica
  // el del idioma activo ya está para cuando se puede hacer clic, pero si alguien
  // llega antes —conexión lenta, clic inmediato— acá se esperaría a que llegue en
  // vez de reventar con "translations[currentLang] is undefined".
  if (!translations[currentLang]) {
    if (typeof window.cargarIdioma === 'function') {
      window.cargarIdioma(currentLang).then(() => showArticle(slug, skipHistory)).catch(() => {});
    }
    return;
  }

  const tp = translations[currentLang].topicPages;
  const t  = tp[slug];
  if (!t) return;

  currentSlug = slug;
  if (!skipHistory) history.pushState({ article: slug }, '', articleUrl(slug));


  // 5a. Configuración de recursos visuales
  // Si hay un tema litúrgico con vídeos propios para este artículo (js/tema.js),
  // mandan esos; si no, los de la tabla ARTICLES.
  const videosTema = (window.FYRTemaVideos && window.FYRTemaVideos('tema-' + slug)) || cfg.videos;
  stopOverlayVideos();
  const all = ovVids();
  videosTema.forEach((name, i) => {
    if (!all[i]) return;
    const v = all[i];
    v.poster = VIDEO_BASE + name + '-poster.webp';
    [...v.querySelectorAll('source')].forEach(s => s.remove());
    // Solo MP4. El WebM se eliminó el 6-ago-2026: no aportaba compatibilidad
    // (H.264 lo reproduce todo, y Safari es justo el que peor se lleva con
    // VP9), no ahorraba peso (en 9 de los 21 videos pesaba MÁS que el MP4) y
    // en cambio duplicaba el sitio, que es lo que hacía que la compilación de
    // GitHub Pages se pasara del límite de 10 minutos y no publicara nada.
    const mp4 = document.createElement('source');
    mp4.src = VIDEO_BASE + name + '.mp4';
    mp4.type = 'video/mp4';
    v.append(mp4);
    v.load();
    v.classList.toggle('active', i === 0);
  });
  all.forEach((v, i) => {
    if (i >= videosTema.length) {
      [...v.querySelectorAll('source')].forEach(s => s.remove());
      v.removeAttribute('poster');
      v.classList.remove('active');
    }
  });

  // 5b. Inyección de textos
  document.getElementById('overlay-hero-content').innerHTML  = t.hero    || '';

  let articleHtml = t.article || '';
  // Mostrar aviso provisional solo si el artículo no está completo en el idioma activo
  const isComplete = (cfg.completedLangs || []).includes(currentLang);
  if (cfg.provisional && !isComplete) {
    const warningText = translations[currentLang].provisional.preliminaryWarning;
    articleHtml = `<div class="preliminary-warning"><p>${warningText}</p></div>` + articleHtml;
  }
  // Disclaimer de traducción automática para idiomas no-español en artículos apologéticos
  if (currentLang !== 'es' && slug !== 'recursos-recomendados') {
    const dhtml = translations[currentLang] && translations[currentLang].disclaimerHTML;
    if (dhtml) articleHtml = `<div class="translation-disclaimer">${dhtml}</div>` + articleHtml;
  }
  document.getElementById('overlay-article-body').innerHTML = articleHtml;

  buildOverlayNav(slug);
  document.title = t.pageTitle || 'Fé y Razón';

  // 5c. Gestión de visibilidad
  const mainContent = document.getElementById('main-page-content');
  const overlay     = document.getElementById('article-overlay');
  if (mainContent) mainContent.style.display = 'none';
  overlay.removeAttribute('hidden');

  // Cambia el estilo del header para que sea transparente sobre el video oscuro
  document.getElementById('header').classList.add('hero-mode');
  document.body.style.overflow = '';

  // Reiniciar barra de progreso de lectura a 0% al abrir el artículo
  const bar = document.getElementById('overlay-reading-progress');
  if (bar) {
    bar.style.width = '0%';
    bar.setAttribute('aria-valuenow', '0');
  }

  window.scrollTo({ top: 0, behavior: 'instant' });

  // Start video crossfade
  initOverlayVideos(videosTema.length);

  // El hero se acaba de repintar: main.js vuelve a poner el botón de compartir.
  document.dispatchEvent(new CustomEvent('articleShown', { detail: { slug: slug } }));

  // Scroll reveal
  setTimeout(runOverlayReveal, 120);
}

/**
 * Cierra el artículo abierto y vuelve a la página de inicio.
 */
function hideArticle(skipHistory = false) {
  stopOverlayVideos();

  const overlay     = document.getElementById('article-overlay');
  const mainContent = document.getElementById('main-page-content');
  if (overlay)     overlay.setAttribute('hidden', '');
  if (mainContent) mainContent.style.display = '';

  // Se devuelve el menú a como venía la página: la portada no trae hero-mode,
  // temas.html sí, y quitárselo al cerrar un artículo le cambiaba los colores.
  if (!HEADER_HERO_INICIAL) document.getElementById('header').classList.remove('hero-mode');
  // Al cerrar el artículo se vuelve al título de la portada, EN EL IDIOMA ACTIVO:
  // antes acá había una cadena en español fija, así que cerrar un artículo en
  // japonés dejaba la pestaña en castellano.
  // En temas.html el título propio de la página sale de su <title data-i18n>;
  // en una página sin esa clave se vuelve al título general del sitio.
  const tActual = translations[currentLang];
  const claveTitulo = document.querySelector('title[data-i18n]');
  const tituloPagina = claveTitulo && tActual &&
    claveTitulo.dataset.i18n.split('.').reduce((o, k) => (o ? o[k] : undefined), tActual);
  document.title = tituloPagina || (tActual && tActual.siteTitle) || 'Fé y Razón | Apologética Católica';
  currentSlug = null;
  if (!skipHistory) history.pushState(null, '', HOME_URL);

}

// Exponer globalmente para ser invocado desde main.js u otros scripts
window.openArticle = showArticle;

// 6. MANEJO DE EVENTOS GLOBALES
document.addEventListener('DOMContentLoaded', () => {

  // Delegación de clics: Centraliza la lógica de navegación
  // Maneja todos los clics relacionados con la navegación SPA en un solo punto
  document.addEventListener('click', e => {
    // "Leer →" card links
    const artLink = e.target.closest('.article-link[data-article]');
    if (artLink) {
      e.preventDefault();
      showArticle(artLink.dataset.article);
      return;
    }

    // Prev / Next within overlay
    const navCard = e.target.closest('#article-overlay .article-nav-card[data-article]');
    if (navCard) {
      e.preventDefault();
      showArticle(navCard.dataset.article);
      return;
    }

    // "Volver a Temas" button inside overlay hero.
    // Se excluye .btn-share porque comparte la clase del botón: sin el :not(),
    // tocar "Compartir este tema" cerraba el artículo.
    const backBtn = e.target.closest('#article-overlay .btn-outline-white:not(.btn-share)');
    if (backBtn) {
      e.preventDefault();
      hideArticle();
      const temasEl = document.getElementById('temas');
      if (temasEl) temasEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // Header nav links while overlay is open → close overlay
    if (currentSlug) {
      const navA = e.target.closest('header nav a, .logo');
      if (navA) {
        hideArticle();
        // Let browser handle the anchor scroll
      }
    }
  });

  // Sincronización con el sistema de idiomas
  document.addEventListener('langChange', () => {
    if (!currentSlug) return;
    const tp = translations[currentLang].topicPages;
    const t  = tp[currentSlug];
    if (!t) return;
    document.getElementById('overlay-hero-content').innerHTML = t.hero    || '';

    const cfg = ARTICLES[currentSlug];
    let articleHtml = t.article || '';
    // Mismo criterio que al abrir: omitir aviso si el idioma ya está en completedLangs
    const isComplete = cfg && (cfg.completedLangs || []).includes(currentLang);
    if (cfg && cfg.provisional && !isComplete) {
      const warningText = translations[currentLang].provisional.preliminaryWarning;
      articleHtml = `<div class="preliminary-warning"><p>${warningText}</p></div>` + articleHtml;
    }
    // Disclaimer de traducción automática para idiomas no-español en artículos apologéticos
    if (currentLang !== 'es' && currentSlug !== 'recursos-recomendados') {
      const dhtml = translations[currentLang] && translations[currentLang].disclaimerHTML;
      if (dhtml) articleHtml = `<div class="translation-disclaimer">${dhtml}</div>` + articleHtml;
    }
    document.getElementById('overlay-article-body').innerHTML = articleHtml;

    buildOverlayNav(currentSlug);
    document.title = t.pageTitle || 'Fé y Razón';
    // La etiqueta de idioma de la URL sigue al idioma que se está viendo, para
    // que compartir después de cambiarlo comparta lo que el lector tiene delante.
    history.replaceState({ article: currentSlug }, '', articleUrl(currentSlug));
    document.dispatchEvent(new CustomEvent('articleShown', { detail: { slug: currentSlug } }));
    setTimeout(runOverlayReveal, 60);
  });

  // Barra de progreso y animaciones de scroll dentro del overlay
  window.addEventListener('scroll', () => {
    runOverlayReveal();

    const overlay = document.getElementById('article-overlay');
    if (!overlay || overlay.hasAttribute('hidden')) return;
    const bar  = document.getElementById('overlay-reading-progress');
    if (!bar) return;
    
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
    bar.style.width = pct + '%';
    bar.setAttribute('aria-valuenow', Math.round(pct));
  }, { passive: true });

    // Soporte para botón Atrás del navegador
  window.addEventListener('popstate', e => {
    if (e.state && e.state.article) {
      showArticle(e.state.article, true);
    } else {
      hideArticle(true);
    }
  });

});
