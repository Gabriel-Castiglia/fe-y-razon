
window.FYRVideo = window.FYRVideo || {
  reproducir: v => { if (v) v.play().catch(() => {}); },
  detener:    v => { if (v) v.pause(); },
  reanudar:   () => {},
  listo:      v => !!v && v.readyState >= 4,
  bajado:     () => 0,
  completo:   () => false,
  repetir:    v => { v.currentTime = 0; v.play().catch(() => {}); },
};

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

const HOME_URL = location.pathname + location.search + location.hash;

const HEADER_HERO_INICIAL = !!(document.getElementById('header') &&
  document.getElementById('header').classList.contains('hero-mode'));

function articleUrl(slug) {
  return 'tema-' + slug + '.html' + (currentLang === 'es' ? '' : '?lang=' + currentLang);
}
window.articleUrl = articleUrl;

let currentSlug    = null;
let ovIndex        = 0;
let ovTransitioning = false;

function ovVids() {
  return [
    document.getElementById('ov-vid-1'),
    document.getElementById('ov-vid-2'),
    document.getElementById('ov-vid-3'),
    document.getElementById('ov-vid-4'),
  ];
}

function cargarOv(v) {
  if (!v._ovFuente) return;
  v.append(v._ovFuente);
  v._ovFuente = null;
  v.load();
}

function stopOverlayVideos() {
  ovTransitioning = false;
  ovIndex = 0;
  ovVids().forEach(v => {
    if (!v) return;
    if (v._ovTimeUpdate) v.removeEventListener('timeupdate', v._ovTimeUpdate);
    if (v._ovEnded)      v.removeEventListener('ended',      v._ovEnded);
    v._ovTimeUpdate = null;
    v._ovEnded      = null;
    v._ovFuente     = null;
    window.FYRVideo.detener(v);
    v.removeAttribute('src');
    [...v.querySelectorAll('source')].forEach(s => s.remove());
    v.removeAttribute('poster');
    v.load();
  });
}

function initOverlayVideos(count) {
  ovIndex        = 0;
  ovTransitioning = false;
  const vids     = ovVids().slice(0, count);
  if (!vids.length) return;

  if (window.FYRVideo.quieto) {
    vids.forEach((v, i) => {
      window.FYRVideo.aquietar(v, i === 0);
      v.classList.toggle('active', i === 0);
    });
    return;
  }

  const OV_ESPERA = 8000;
  let ovVigilante = null;

  function vigilarOv() {
    clearTimeout(ovVigilante);
    const actual = vids[ovIndex];
    if (!actual) return;
    const marca = actual.currentTime;
    const bajado = window.FYRVideo.bajado(actual);
    ovVigilante = setTimeout(() => {
      if (!actual.classList.contains('active')) actual.classList.add('active');
      const atascado = actual.paused || actual.currentTime === marca || actual.error;
      if (atascado && !actual.error && window.FYRVideo.bajado(actual) > bajado) {
        vigilarOv();
      } else if (atascado && vids.length > 1) {
        ovTransitioning = false;
        precargarOv();
        if (!advanceOv()) vigilarOv();
      }
    }, OV_ESPERA);
  }

  function precargarOv() {
    if (vids.length < 2) return;
    const siguiente = vids[(ovIndex + 1) % vids.length];
    if (siguiente.preload !== 'auto') siguiente.preload = 'auto';
    cargarOv(siguiente);
    if (siguiente.readyState === 0 && !siguiente.currentSrc) siguiente.load();
  }

  function advanceOv() {
    if (ovTransitioning) return true;
    if (vids.length <= 1) return false;
    const candidato = vids[(ovIndex + 1) % vids.length];
    if (!window.FYRVideo.listo(candidato)) {
      cargarOv(candidato);
      window.FYRVideo.reproducir(candidato);
      return false;
    }
    ovTransitioning = true;
    const prevIdx  = ovIndex;
    ovIndex        = (ovIndex + 1) % vids.length;
    const prev     = vids[prevIdx];
    const next     = vids[ovIndex];
    if (next.currentTime) next.currentTime = 0;
    window.FYRVideo.reproducir(next);
    next.classList.add('active');
    vigilarOv();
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
    return true;
  }

  vids.forEach((v, i) => {
    const onTime = function () {
      if (ovTransitioning || vids[ovIndex] !== this) return;
      if (this.duration && (window.FYRVideo.completo(this) || this.currentTime >= this.duration - 6)) precargarOv();
      if (!this.duration || this.currentTime < this.duration - 1.3) return;
      advanceOv();
    };
    v._ovTimeUpdate = onTime;
    v._ovEnded      = function () {
      if (ovTransitioning || vids[ovIndex] !== this) return;
      if (!advanceOv()) window.FYRVideo.repetir(this);
    };
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('ended',      v._ovEnded);
    v.classList.toggle('active', i === 0);
  });

  vigilarOv();

  window.FYRVideo.reproducir(vids[0]);
}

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

function runOverlayReveal() {
  const ov = document.getElementById('article-overlay');
  if (!ov || ov.hasAttribute('hidden')) return;
  ov.querySelectorAll('.reveal, .reveal-left').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight * 0.85) el.classList.add('visible');
  });
}

function showArticle(slug, skipHistory = false) {
  const cfg = ARTICLES[slug];
  if (!cfg) return;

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


  const videosTema = (window.FYRTemaVideos && window.FYRTemaVideos('tema-' + slug)) || cfg.videos;
  stopOverlayVideos();
  const all = ovVids();
  videosTema.forEach((name, i) => {
    if (!all[i]) return;
    const v = all[i];
    v.poster = VIDEO_BASE + name + '-poster.webp';
    [...v.querySelectorAll('source')].forEach(s => s.remove());
    const mp4 = document.createElement('source');
    mp4.src = VIDEO_BASE + name + '.mp4';
    mp4.type = 'video/mp4';
    v._ovFuente = mp4;
    if (i === 0) cargarOv(v);
    v.classList.toggle('active', i === 0);
  });
  all.forEach((v, i) => {
    if (i >= videosTema.length) {
      [...v.querySelectorAll('source')].forEach(s => s.remove());
      v.removeAttribute('poster');
      v.classList.remove('active');
    }
  });

  document.getElementById('overlay-hero-content').innerHTML  = t.hero    || '';

  let articleHtml = t.article || '';
  const isComplete = (cfg.completedLangs || []).includes(currentLang);
  if (cfg.provisional && !isComplete) {
    const warningText = translations[currentLang].provisional.preliminaryWarning;
    articleHtml = `<div class="preliminary-warning"><p>${warningText}</p></div>` + articleHtml;
  }
  if (currentLang !== 'es' && slug !== 'recursos-recomendados') {
    const dhtml = translations[currentLang] && translations[currentLang].disclaimerHTML;
    if (dhtml) articleHtml = `<div class="translation-disclaimer">${dhtml}</div>` + articleHtml;
  }
  document.getElementById('overlay-article-body').innerHTML = articleHtml;

  buildOverlayNav(slug);
  document.title = t.pageTitle || 'Fe y Razón';

  const mainContent = document.getElementById('main-page-content');
  const overlay     = document.getElementById('article-overlay');
  if (mainContent) mainContent.style.display = 'none';
  overlay.removeAttribute('hidden');

  document.getElementById('header').classList.add('hero-mode');
  document.body.style.overflow = '';

  const bar = document.getElementById('overlay-reading-progress');
  if (bar) {
    bar.style.width = '0%';
    bar.setAttribute('aria-valuenow', '0');
  }

  window.scrollTo({ top: 0, behavior: 'instant' });

  initOverlayVideos(videosTema.length);

  document.dispatchEvent(new CustomEvent('articleShown', { detail: { slug: slug } }));

  setTimeout(runOverlayReveal, 120);
}

function hideArticle(skipHistory = false) {
  stopOverlayVideos();

  const overlay     = document.getElementById('article-overlay');
  const mainContent = document.getElementById('main-page-content');
  if (overlay)     overlay.setAttribute('hidden', '');
  if (mainContent) mainContent.style.display = '';

  if (!HEADER_HERO_INICIAL) document.getElementById('header').classList.remove('hero-mode');
  const tActual = translations[currentLang];
  const claveTitulo = document.querySelector('title[data-i18n]');
  const tituloPagina = claveTitulo && tActual &&
    claveTitulo.dataset.i18n.split('.').reduce((o, k) => (o ? o[k] : undefined), tActual);
  document.title = tituloPagina || (tActual && tActual.siteTitle) || 'Fe y Razón | Apologética Católica';
  currentSlug = null;
  if (!skipHistory) history.pushState(null, '', HOME_URL);

}

window.openArticle = showArticle;

document.addEventListener('DOMContentLoaded', () => {

  document.addEventListener('click', e => {
    const artLink = e.target.closest('.article-link[data-article]');
    if (artLink) {
      e.preventDefault();
      showArticle(artLink.dataset.article);
      return;
    }

    const navCard = e.target.closest('#article-overlay .article-nav-card[data-article]');
    if (navCard) {
      e.preventDefault();
      showArticle(navCard.dataset.article);
      return;
    }

    const backBtn = e.target.closest('#article-overlay .btn-outline-white:not(.btn-share)');
    if (backBtn) {
      e.preventDefault();
      hideArticle();
      const temasEl = document.getElementById('temas');
      if (temasEl) temasEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (currentSlug) {
      const navA = e.target.closest('header nav a, .logo');
      if (navA) {
        hideArticle();
      }
    }
  });

  document.addEventListener('langChange', () => {
    if (!currentSlug) return;
    const tp = translations[currentLang].topicPages;
    const t  = tp[currentSlug];
    if (!t) return;
    document.getElementById('overlay-hero-content').innerHTML = t.hero    || '';

    const cfg = ARTICLES[currentSlug];
    let articleHtml = t.article || '';
    const isComplete = cfg && (cfg.completedLangs || []).includes(currentLang);
    if (cfg && cfg.provisional && !isComplete) {
      const warningText = translations[currentLang].provisional.preliminaryWarning;
      articleHtml = `<div class="preliminary-warning"><p>${warningText}</p></div>` + articleHtml;
    }
    if (currentLang !== 'es' && currentSlug !== 'recursos-recomendados') {
      const dhtml = translations[currentLang] && translations[currentLang].disclaimerHTML;
      if (dhtml) articleHtml = `<div class="translation-disclaimer">${dhtml}</div>` + articleHtml;
    }
    document.getElementById('overlay-article-body').innerHTML = articleHtml;

    buildOverlayNav(currentSlug);
    document.title = t.pageTitle || 'Fe y Razón';
    history.replaceState({ article: currentSlug }, '', articleUrl(currentSlug));
    document.dispatchEvent(new CustomEvent('articleShown', { detail: { slug: currentSlug } }));
    setTimeout(runOverlayReveal, 60);
  });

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

  window.addEventListener('popstate', e => {
    if (e.state && e.state.article) {
      showArticle(e.state.article, true);
    } else {
      hideArticle(true);
    }
  });

});
