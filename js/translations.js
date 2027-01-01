
const translations = {};

let currentLang = 'es';

const langMeta = {
  es: { label: 'ES', name: 'Español',   flag: 'Recursos/Im%C3%A1genes/spain-flag-png-large.webp' },
  en: { label: 'EN', name: 'English',   flag: 'Recursos/Im%C3%A1genes/united-states-of-america-flag-png-large.webp' },
};

const IDIOMAS = Object.keys(langMeta);

const SOLO_ES = document.documentElement.hasAttribute('data-solo-es');

const OG_LOCALE = { es: 'es_ES', en: 'en_US' };
const RESUMEN_DE_TEMA = {
  'sacerdocio': 'article1', 'por-que-creemos': 'article2', 'la-eucaristia': 'article3',
  'transubstanciacion': 'article4', 'los-santos': 'article5', 'la-santisima-trinidad': 'article6',
  'el-purgatorio': 'article7', 'la-nueva-ley': 'article8', 'la-primacia-de-pedro': 'article9',
  'recursos-recomendados': 'article10',
};

function ponerMeta(selector, valor) {
  const el = document.querySelector(selector);
  if (!el) return;
  if (el.dataset.es === undefined) el.dataset.es = el.getAttribute('content') || '';
  el.setAttribute('content', valor === null ? el.dataset.es : valor);
}

function actualizarMetasDePagina(lang) {
  const t = translations[lang];
  if (!t || SOLO_ES) return;
  ponerMeta('meta[property="og:locale"]', lang === 'es' ? null : OG_LOCALE[lang]);
  if (!document.querySelector('title[data-i18n]')) return;
  const titulo = lang === 'es' ? null : document.title;
  ponerMeta('meta[property="og:title"]', titulo);
  ponerMeta('meta[name="twitter:title"]', titulo);
  const m = location.pathname.match(/tema-([a-z-]+)\.html$/);
  const art = m && RESUMEN_DE_TEMA[m[1]];
  const parrafo = document.querySelector('[data-i18n$=".hero"] p');
  const resumen = lang === 'es' ? null
    : art && t[art] && t[art].excerpt ? t[art].excerpt.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ')
    : parrafo && parrafo.textContent.trim() ? parrafo.textContent.trim() : null;
  ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']
    .forEach(sel => ponerMeta(sel, resumen));
}

const ASSET_V = (function () {
  try {
    const src = document.currentScript && document.currentScript.src;
    const v = src && new URL(src, location.href).searchParams.get('v');
    return v ? '?v=' + v : '';
  } catch (_) {
    return '';
  }
})();

const cargasEnCurso = {};

function cargarIdioma(lang) {
  if (translations[lang]) return Promise.resolve(translations[lang]);
  if (cargasEnCurso[lang]) return cargasEnCurso[lang];

  const promesa = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'js/translations-' + lang + '.js' + ASSET_V;
    script.async = false;
    script.onload = () => {
      const dic = window['translations' + lang.toUpperCase()];
      if (!dic) {
        reject(new Error('translations-' + lang + '.js cargó pero no dejó el diccionario'));
        return;
      }
      translations[lang] = dic;
      resolve(dic);
    };
    script.onerror = () => reject(new Error('no se pudo cargar translations-' + lang + '.js'));
    (document.head || document.documentElement).appendChild(script);
  });

  cargasEnCurso[lang] = promesa;
  promesa.catch(() => { delete cargasEnCurso[lang]; });
  return promesa;
}

function idiomaPedido() {
  let pedido = null;
  try { pedido = new URLSearchParams(window.location.search).get('lang'); } catch (_) {}
  if (!pedido) {
    try { pedido = localStorage.getItem('language'); } catch (_) {}
  }
  return IDIOMAS.indexOf(pedido) !== -1 ? pedido : 'es';
}

cargarIdioma(idiomaPedido()).catch(() => {});

window.cargarIdioma = cargarIdioma;

function construirSelectorDeIdiomas() {
  const menu = document.querySelector('#lang-dropdown .lang-dropdown-menu');
  if (!menu || menu.querySelector('.lang-option')) return;

  const trozo = document.createDocumentFragment();
  IDIOMAS.forEach(code => {
    const meta = langMeta[code];
    if (!meta) return;

    const opcion = document.createElement('button');
    opcion.type = 'button';
    opcion.className = 'lang-option';
    opcion.setAttribute('data-lang', code);
    opcion.setAttribute('role', 'option');
    opcion.setAttribute('aria-selected', 'false');

    const bandera = document.createElement('img');
    bandera.src = meta.flag;
    bandera.alt = '';
    bandera.width = 22;
    bandera.height = 15;
    bandera.loading = 'lazy';

    const nombre = document.createElement('span');
    nombre.textContent = meta.name;

    opcion.append(bandera, nombre);
    trozo.appendChild(opcion);
  });

  menu.appendChild(trozo);
}

function getTranslationValue(lang, key) {
  const keys = key.split('.');
  let value = translations[lang];
  keys.forEach(k => {
    value = value && value[k];
  });
  return value;
}

function direccionLimpia(langCode) {
  const ruta = window.location.pathname.replace(/\/index\.html$/, '/');
  return window.location.origin + ruta + (langCode === 'es' ? '' : '?lang=' + langCode);
}

function updateHreflangTags() {
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(el => el.remove());

  (SOLO_ES ? ['es'] : IDIOMAS).concat('x-default').forEach(langCode => {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = langCode;
    link.href = direccionLimpia(langCode === 'x-default' ? 'es' : langCode);
    link.setAttribute('data-hreflang', 'true');
    document.head.appendChild(link);
  });
}

function setLanguage(lang) {
  if (IDIOMAS.indexOf(lang) === -1) lang = 'es';
  if (SOLO_ES && lang !== 'es') {
    try { localStorage.setItem('language', lang); } catch (_) {}
    window.location.replace('temas.html?lang=' + lang);
    return Promise.resolve();
  }

  return cargarIdioma(lang)
    .then(() => aplicarIdioma(lang))
    .catch(err => {
      console.warn('[i18n] ' + err.message);
      if (lang === 'es') return;
      return cargarIdioma('es')
        .then(() => aplicarIdioma('es'))
        .catch(() => {});
    });
}

function aplicarIdioma(lang) {
  currentLang = lang;

  document.documentElement.lang = lang;

  const url = new URL(window.location.href);
  const enLaUrl = url.searchParams.get('lang');
  if (lang === 'es' ? enLaUrl !== null : enLaUrl !== lang) {
    if (lang === 'es') url.searchParams.delete('lang');
    else url.searchParams.set('lang', lang);
    window.history.replaceState(window.history.state, '', url.toString());
  }

  updateHreflangTags();

  if ((typeof currentSlug === 'undefined' || !currentSlug) && !document.querySelector('title[data-i18n]') && !SOLO_ES) {
    const t = translations[lang];
    if (t) {
      document.title = t.siteTitle || `${t.logo || 'Fe y Razón'} | Apologética Católica`;
      const metaDesc = document.querySelector('meta[name="description"]');
      const ogDesc = document.querySelector('meta[property="og:description"]');
      const twDesc = document.querySelector('meta[name="twitter:description"]');
      const ogTitle = document.querySelector('meta[property="og:title"]');
      const twTitle = document.querySelector('meta[name="twitter:title"]');
      
      if (metaDesc && t.hero && t.hero.desc) metaDesc.setAttribute('content', t.hero.desc.replace(/<[^>]*>?/gm, ''));
      if (ogDesc && t.topics && t.topics.subtitle) ogDesc.setAttribute('content', t.topics.subtitle.replace(/&nbsp;/g, ' '));
      if (twDesc && t.topics && t.topics.subtitle) twDesc.setAttribute('content', t.topics.subtitle.replace(/&nbsp;/g, ' '));
      
      if (ogTitle) ogTitle.setAttribute('content', document.title);
      if (twTitle) twTitle.setAttribute('content', document.title);
    }
  }

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = direccionLimpia(lang);

  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    const value = getTranslationValue(lang, key);
    if (value) {
      element.innerHTML = value;
    }
  });

  actualizarMetasDePagina(lang);

  document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
    const key = element.getAttribute('data-i18n-placeholder');
    const value = getTranslationValue(lang, key);
    if (value) {
      element.placeholder = value;
      element.setAttribute('aria-label', value);
    }
  });

  document.querySelectorAll('[data-i18n-alt]').forEach(element => {
    const key = element.getAttribute('data-i18n-alt');
    const value = getTranslationValue(lang, key);
    if (value) {
      element.alt = value;
    }
  });

  document.querySelectorAll('[data-i18n-src]').forEach(element => {
    const key = element.getAttribute('data-i18n-src');
    const value = getTranslationValue(lang, key);
    if (value && element.getAttribute('src') !== value) {
      element.setAttribute('src', value);
    }
  });

  document.querySelectorAll('[data-i18n-href]').forEach(element => {
    const key = element.getAttribute('data-i18n-href');
    const value = getTranslationValue(lang, key);
    if (value) {
      element.setAttribute('href', value);
    }
  });

  document.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
    const key = element.getAttribute('data-i18n-aria-label');
    const value = getTranslationValue(lang, key);
    if (value) {
      element.setAttribute('aria-label', value);
    }
  });

  document.querySelectorAll('[data-complete-for]').forEach(function(el) {
    const completedLangs = el.getAttribute('data-complete-for').split(' ');
    el.style.display = completedLangs.includes(lang) ? 'none' : '';
  });

  const trigger   = document.getElementById('lang-dropdown-trigger');
  const flagImg   = trigger && trigger.querySelector('.lang-flag-img');
  const labelEl   = trigger && trigger.querySelector('.lang-trigger-label');
  if (flagImg && langMeta[lang]) flagImg.src = langMeta[lang].flag;
  if (labelEl && langMeta[lang]) labelEl.textContent = langMeta[lang].label;

  document.querySelectorAll('.lang-option').forEach(opt => {
    const active = opt.getAttribute('data-lang') === lang;
    opt.classList.toggle('active', active);
    opt.setAttribute('aria-selected', String(active));
  });

  injectTranslationDisclaimer(lang);

  try { localStorage.setItem('language', lang); } catch (_) {}
  document.dispatchEvent(new CustomEvent('langChange', { detail: { lang } }));
}

function injectTranslationDisclaimer(lang) {
  if (lang === 'es') return;
  var articleBody = document.querySelector('[data-i18n$=".article"]');
  if (!articleBody) return;
  var key = articleBody.getAttribute('data-i18n');
  var nonApologetic = [
    'topicPages.recursos-recomendados.article',
    'topicPages.sobre-este-sitio.article',
    'topicPages.privacidad.article'
  ];
  if (nonApologetic.indexOf(key) !== -1) return;
  var t = translations[lang];
  if (!t || !t.disclaimerHTML) return;
  var existing = articleBody.querySelector('.translation-disclaimer');
  if (existing) existing.remove();
  var div = document.createElement('div');
  div.className = 'translation-disclaimer';
  div.innerHTML = t.disclaimerHTML;
  articleBody.append(div);
}

document.addEventListener('DOMContentLoaded', () => {
  construirSelectorDeIdiomas();

  setLanguage(idiomaPedido());

  const dropdown = document.getElementById('lang-dropdown');
  const trigger  = document.getElementById('lang-dropdown-trigger');
  const menu = dropdown && dropdown.querySelector('.lang-dropdown-menu');

  if (dropdown && trigger && menu) {
    const opciones = () => Array.from(menu.querySelectorAll('.lang-option'));
    const abierto = () => dropdown.classList.contains('open');
    const abrir = (enfocar) => {
      dropdown.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
      if (!enfocar) return;
      const lista = opciones();
      const destino = enfocar === 'ultima' ? lista[lista.length - 1]
        : (lista.find(o => o.classList.contains('active')) || lista[0]);
      if (destino) destino.focus();
    };
    const cerrar = (devolverFoco) => {
      dropdown.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
      if (devolverFoco) trigger.focus();
    };

    trigger.addEventListener('click', e => {
      e.stopPropagation();
      if (abierto()) cerrar(false); else abrir(e.detail === 0 ? 'activa' : null);
    });

    trigger.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      e.stopPropagation();
      abrir(e.key === 'ArrowUp' ? 'ultima' : 'activa');
    });

    dropdown.addEventListener('keydown', e => {
      if (!abierto()) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        cerrar(true);
        return;
      }
      const lista = opciones();
      const i = lista.indexOf(document.activeElement);
      if (i === -1) return;
      let destino = null;
      if (e.key === 'ArrowDown') destino = lista[(i + 1) % lista.length];
      else if (e.key === 'ArrowUp') destino = lista[(i - 1 + lista.length) % lista.length];
      else if (e.key === 'Home') destino = lista[0];
      else if (e.key === 'End') destino = lista[lista.length - 1];
      if (!destino) return;
      e.preventDefault();
      destino.focus();
    });

    dropdown.addEventListener('focusout', e => {
      if (!abierto() || !e.relatedTarget || dropdown.contains(e.relatedTarget)) return;
      cerrar(false);
    });

    document.addEventListener('click', () => {
      cerrar(false);
    });

    menu.addEventListener('click', e => {
      e.stopPropagation();
      const opcion = e.target.closest('.lang-option');
      if (!opcion) return;
      const lang = opcion.getAttribute('data-lang');
      if (!lang) return;
      setLanguage(lang);
      cerrar(true);
    });
  }
});
