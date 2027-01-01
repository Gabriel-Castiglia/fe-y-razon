(function () {
  'use strict';

  const TEXTOS = {
    es: {
      pestana: 'Índice de pasajes | Fe y Razón',
      titulo: 'Índice de pasajes',
      bajada: 'Cada pasaje de la Escritura citado en los temas, con el lugar exacto donde se explica.',
      campo: 'Filtrar por libro o referencia',
      cuenta: '{n} pasajes en {t} temas',
      cuentaFiltro: '{m} de {n} pasajes',
      vacio: 'Ningún pasaje coincide.',
      at: 'Antiguo Testamento',
      nt: 'Nuevo Testamento',
      otros: 'Padres de la Iglesia y otras fuentes',
      copiar: 'Copiar enlace a este pasaje',
      copiado: '¡Enlace copiado!',
      enlaceTemas: 'Buscar por pasaje bíblico →'
    },
    en: {
      pestana: 'Passage Index | Faith and Reason',
      titulo: 'Passage index',
      bajada: 'Every Scripture passage quoted in the topics, with the exact place where it is explained.',
      campo: 'Filter by book or reference',
      cuenta: '{n} passages in {t} topics',
      cuentaFiltro: '{m} of {n} passages',
      vacio: 'No passage matches.',
      at: 'Old Testament',
      nt: 'New Testament',
      otros: 'Church Fathers and other sources',
      copiar: 'Copy link to this passage',
      copiado: 'Link copied!',
      enlaceTemas: 'Browse by Bible passage →'
    }
  };

  const LIBROS_AT = 46;
  const LIBROS = [
    ['Génesis', 'Genesis', 'Gn', 'Gen'],
    ['Éxodo', 'Exodus', 'Ex', 'Exod'],
    ['Levítico', 'Leviticus', 'Lv', 'Lev'],
    ['Números', 'Numbers', 'Nm', 'Num'],
    ['Deuteronomio', 'Deuteronomy', 'Dt', 'Deut'],
    ['Josué', 'Joshua', 'Jos', 'Josh'],
    ['Jueces', 'Judges', 'Jue', 'Judg'],
    ['Rut', 'Ruth', 'Rt'],
    ['1 Samuel', '1 Samuel', '1 Sm', '1 Sam'],
    ['2 Samuel', '2 Samuel', '2 Sm', '2 Sam'],
    ['1 Reyes', '1 Kings', '1 Re', '1 Kgs'],
    ['2 Reyes', '2 Kings', '2 Re', '2 Kgs'],
    ['1 Crónicas', '1 Chronicles', '1 Cr', '1 Chr'],
    ['2 Crónicas', '2 Chronicles', '2 Cr', '2 Chr'],
    ['Esdras', 'Ezra', 'Esd'],
    ['Nehemías', 'Nehemiah', 'Neh'],
    ['Tobías', 'Tobit', 'Tb', 'Tob'],
    ['Judit', 'Judith', 'Jdt'],
    ['Ester', 'Esther', 'Est', 'Esth'],
    ['1 Macabeos', '1 Maccabees', '1 Mac', '1 Macc'],
    ['2 Macabeos', '2 Maccabees', '2 Mac', '2 Macc'],
    ['Job', 'Job', 'Jb'],
    ['Salmos', 'Psalms', 'Sal', 'Ps', 'Salmo', 'Psalm'],
    ['Proverbios', 'Proverbs', 'Prov', 'Pr'],
    ['Eclesiastés', 'Ecclesiastes', 'Ecl', 'Eccl', 'Qohelet'],
    ['Cantar de los Cantares', 'Song of Songs', 'Cant', 'Song', 'Cantar'],
    ['Sabiduría', 'Wisdom', 'Sab', 'Wis'],
    ['Eclesiástico', 'Sirach', 'Eclo', 'Sir', 'Sirácida', 'Ecclesiasticus'],
    ['Isaías', 'Isaiah', 'Is', 'Isa'],
    ['Jeremías', 'Jeremiah', 'Jr', 'Jer'],
    ['Lamentaciones', 'Lamentations', 'Lam'],
    ['Baruc', 'Baruch', 'Bar'],
    ['Ezequiel', 'Ezekiel', 'Ez', 'Ezek'],
    ['Daniel', 'Daniel', 'Dn', 'Dan'],
    ['Oseas', 'Hosea', 'Os', 'Hos'],
    ['Joel', 'Joel', 'Jl'],
    ['Amós', 'Amos', 'Am'],
    ['Abdías', 'Obadiah', 'Abd', 'Obad'],
    ['Jonás', 'Jonah', 'Jon'],
    ['Miqueas', 'Micah', 'Miq', 'Mic'],
    ['Nahúm', 'Nahum', 'Nah'],
    ['Habacuc', 'Habakkuk', 'Hab'],
    ['Sofonías', 'Zephaniah', 'Sof', 'Zeph'],
    ['Ageo', 'Haggai', 'Ag', 'Hag'],
    ['Zacarías', 'Zechariah', 'Zac', 'Zech'],
    ['Malaquías', 'Malachi', 'Mal'],
    ['Mateo', 'Matthew', 'Mt', 'Matt'],
    ['Marcos', 'Mark', 'Mc', 'Mk'],
    ['Lucas', 'Luke', 'Lc', 'Lk'],
    ['Juan', 'John', 'Jn'],
    ['Hechos', 'Acts', 'Hch', 'Hechos de los Apóstoles', 'Acts of the Apostles'],
    ['Romanos', 'Romans', 'Rom', 'Rm'],
    ['1 Corintios', '1 Corinthians', '1 Cor', '1 Co'],
    ['2 Corintios', '2 Corinthians', '2 Cor', '2 Co'],
    ['Gálatas', 'Galatians', 'Gal', 'Ga'],
    ['Efesios', 'Ephesians', 'Ef', 'Eph'],
    ['Filipenses', 'Philippians', 'Flp', 'Phil'],
    ['Colosenses', 'Colossians', 'Col'],
    ['1 Tesalonicenses', '1 Thessalonians', '1 Tes', '1 Thess', '1 Ts'],
    ['2 Tesalonicenses', '2 Thessalonians', '2 Tes', '2 Thess', '2 Ts'],
    ['1 Timoteo', '1 Timothy', '1 Tim', '1 Tm'],
    ['2 Timoteo', '2 Timothy', '2 Tim', '2 Tm'],
    ['Tito', 'Titus', 'Tit'],
    ['Filemón', 'Philemon', 'Flm', 'Phlm'],
    ['Hebreos', 'Hebrews', 'Heb', 'Hb'],
    ['Santiago', 'James', 'Sant', 'Jas', 'Stgo'],
    ['1 Pedro', '1 Peter', '1 Pe', '1 Pet'],
    ['2 Pedro', '2 Peter', '2 Pe', '2 Pet'],
    ['1 Juan', '1 John', '1 Jn'],
    ['2 Juan', '2 John', '2 Jn'],
    ['3 Juan', '3 John', '3 Jn'],
    ['Judas', 'Jude', 'Jds'],
    ['Apocalipsis', 'Revelation', 'Ap', 'Rev', 'Apoc']
  ];

  const ICONO =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>' +
    '<path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>';

  function norm(s) {
    return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  const ALIAS = LIBROS.map(l => l.map(norm));
  const POR_NOMBRE = {};
  ALIAS.forEach((lista, i) => lista.forEach(a => { if (POR_NOMBRE[a] === undefined) POR_NOMBRE[a] = i; }));

  function idioma() {
    return typeof currentLang !== 'undefined' && TEXTOS[currentLang] ? currentLang : 'es';
  }

  function diccionario(lang) {
    return typeof translations !== 'undefined' ? translations[lang] : undefined;
  }

  function tx(clave) {
    return TEXTOS[idioma()][clave];
  }

  function textoCopiado() {
    const t = diccionario(idioma());
    return (t && t.share && t.share.copied) || tx('copiado');
  }

  function limpiar(ref) {
    return String(ref).replace(/\s+/g, ' ').replace(/^[^\p{L}\p{N}]+/u, '').trim();
  }

  function ancla(ref) {
    return norm(limpiar(ref)).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'pasaje';
  }

  function leer(raiz) {
    const usados = {};
    const lista = [];
    let h2 = null;
    let primero = true;
    raiz.querySelectorAll('h2, .scripture-block').forEach(el => {
      if (el.tagName === 'H2') {
        h2 = el;
        primero = true;
        return;
      }
      const refEl = el.querySelector('.scripture-ref');
      if (!refEl) return;
      const texto = limpiar(refEl.textContent);
      const base = ancla(texto);
      usados[base] = (usados[base] || 0) + 1;
      lista.push({
        bloque: el,
        refEl: refEl,
        texto: texto,
        id: usados[base] === 1 ? base : base + '-' + usados[base],
        h2: h2,
        primero: primero && !!h2
      });
      primero = false;
    });
    return lista;
  }

  function leerHtml(html) {
    const molde = document.createElement('template');
    molde.innerHTML = html || '';
    return leer(molde.content);
  }

  function tituloDeSeccion(h2) {
    if (!h2) return '';
    let texto = '';
    for (let n = h2.firstChild; n; n = n.nextSibling) {
      if (n.nodeName === 'BR') break;
      texto += n.textContent;
    }
    return texto.replace(/\s+/g, ' ').trim();
  }

  function rangos(resto) {
    const lista = [];
    const re = /(\d+)(?:\s*:\s*(\d+))?(?:\s*[-–—]\s*(?:(\d+)\s*:\s*)?(\d+))?/g;
    let m;
    let cap = null;
    let conVersiculo = false;
    while ((m = re.exec(resto))) {
      let c1, v1, c2, v2;
      if (m[2] !== undefined) {
        c1 = +m[1];
        v1 = +m[2];
        if (m[3] !== undefined) { c2 = +m[3]; v2 = +m[4]; }
        else { c2 = c1; v2 = m[4] !== undefined ? +m[4] : v1; }
        conVersiculo = true;
      } else if (conVersiculo && cap !== null && m[3] === undefined) {
        c1 = c2 = cap;
        v1 = +m[1];
        v2 = m[4] !== undefined ? +m[4] : v1;
      } else if (m[3] !== undefined) {
        c1 = +m[1]; v1 = 0; c2 = +m[3]; v2 = +m[4];
      } else {
        c1 = +m[1]; v1 = 0;
        c2 = m[4] !== undefined ? +m[4] : c1; v2 = 999;
      }
      cap = c2;
      lista.push([c1 * 1000 + v1, c2 * 1000 + v2]);
    }
    return lista;
  }

  function analizar(texto) {
    const n = norm(texto);
    const m = n.match(/^((?:[123] )?[^\d:]+?)\s+(\d.*)$/);
    const nombre = m ? m[1].trim() : n.trim();
    const libro = POR_NOMBRE[nombre];
    if (libro === undefined) return { libro: -1, rangos: [], norm: n };
    return { libro: libro, rangos: m ? rangos(m[2]) : [], norm: n };
  }

  function slugActual() {
    if (typeof currentSlug !== 'undefined' && currentSlug) return currentSlug;
    const m = location.pathname.match(/tema-([a-z-]+)\.html$/);
    return m ? m[1] : null;
  }

  function articuloVisible() {
    const capa = document.getElementById('article-overlay');
    if (capa) {
      return capa.hasAttribute('hidden') ? null : document.getElementById('overlay-article-body');
    }
    return /(^|\/)tema-[^/]*\.html$/.test(location.pathname) ? document.querySelector('.article-body') : null;
  }

  function ponerHash(id) {
    try {
      history.replaceState(history.state, '', location.pathname + location.search + '#' + encodeURIComponent(id));
    } catch (_) {}
  }

  function marcar(art) {
    if (!art) return [];
    const entradas = leer(art);
    entradas.forEach(e => {
      e.bloque.id = e.id;
      e.bloque.classList.add('con-enlace');
      let btn = e.bloque.querySelector('.pasaje-enlace');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pasaje-enlace';
        btn.innerHTML = ICONO + '<span class="pasaje-aviso" aria-hidden="true"></span>';
        e.refEl.after(btn);
      }
      btn.setAttribute('aria-label', tx('copiar'));
      btn.title = tx('copiar');
    });
    return entradas;
  }

  function marcarTodo() {
    document.querySelectorAll('.article-body').forEach(art => {
      const clave = art.getAttribute('data-i18n') || '';
      if (art.id !== 'overlay-article-body' && !/(^|\/)tema-[^/]*\.html$/.test(location.pathname)) return;
      if (clave.indexOf('recursos-recomendados') !== -1) return;
      marcar(art);
    });
  }

  let quitarDestino = null;
  let alturaAlLlegar = null;

  function irA(el, desplazar) {
    if (!desplazar) return;
    const art = articuloVisible();
    const entrada = (art ? leer(art) : []).find(e => e.bloque === el);
    let vista = el;
    if (entrada && entrada.primero) {
      const distancia = el.getBoundingClientRect().top - entrada.h2.getBoundingClientRect().top;
      if (distancia >= 0 && distancia < window.innerHeight * 0.6) vista = entrada.h2;
    }
    vista.scrollIntoView({ behavior: 'instant', block: 'start' });
    alturaAlLlegar = window.scrollY;
    if (!entrada) return;
    document.querySelectorAll('.pasaje-destino').forEach(x => x.classList.remove('pasaje-destino'));
    clearTimeout(quitarDestino);
    el.classList.add('pasaje-destino');
    quitarDestino = setTimeout(() => el.classList.remove('pasaje-destino'), 4000);
    el.setAttribute('tabindex', '-1');
    try { el.focus({ preventScroll: true }); } catch (_) {}
  }

  function hashActual() {
    let h = location.hash.slice(1);
    try { h = decodeURIComponent(h); } catch (_) {}
    return h;
  }

  function llegar(desplazar) {
    const h = hashActual();
    const art = articuloVisible();
    if (!h || !art) return;
    const el = document.getElementById(h);
    if (el && art.contains(el)) {
      irA(el, desplazar);
      return;
    }
    const slug = slugActual();
    const lang = idioma();
    const otro = lang === 'es' ? 'en' : 'es';
    if (!slug || typeof window.cargarIdioma !== 'function') return;
    window.cargarIdioma(otro).then(dic => {
      if (idioma() !== lang || hashActual() !== h) return;
      const tema = dic && dic.topicPages && dic.topicPages[slug];
      if (!tema) return;
      const i = leerHtml(tema.article).findIndex(e => e.id === h);
      const propias = leer(art);
      if (i < 0 || !propias[i]) return;
      ponerHash(propias[i].id);
      irA(propias[i].bloque, desplazar);
    }).catch(() => {});
  }

  function copiar(texto) {
    const porArea = () => {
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
      } catch (_) {
        return false;
      }
    };
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texto).then(() => true, porArea);
    }
    return Promise.resolve(porArea());
  }

  function anunciar(texto) {
    let caja = document.getElementById('pasaje-anuncio');
    if (!caja) {
      caja = document.createElement('div');
      caja.id = 'pasaje-anuncio';
      caja.className = 'pasaje-anuncio';
      caja.setAttribute('role', 'status');
      caja.setAttribute('aria-live', 'polite');
      document.body.appendChild(caja);
    }
    caja.textContent = '';
    setTimeout(() => { caja.textContent = texto; }, 50);
  }

  function enlaceDe(bloque) {
    const u = new URL(location.href);
    const lang = idioma();
    u.search = lang === 'es' ? '' : '?lang=' + lang;
    u.hash = bloque.id;
    return u.toString();
  }

  function alPulsarCopiar(btn) {
    const bloque = btn.closest('.scripture-block');
    if (!bloque || !bloque.id) return;
    const url = enlaceDe(bloque);
    ponerHash(bloque.id);
    copiar(url).then(ok => {
      if (!ok || btn.dataset.avisando === '1') return;
      const aviso = btn.querySelector('.pasaje-aviso');
      btn.dataset.avisando = '1';
      btn.classList.add('copiado');
      if (aviso) aviso.textContent = textoCopiado();
      anunciar(textoCopiado());
      setTimeout(() => {
        btn.classList.remove('copiado');
        btn.dataset.avisando = '0';
        if (aviso) aviso.textContent = '';
      }, 2200);
    });
  }

  function alComienzo(h2, bloque) {
    let n = h2.nextElementSibling;
    for (let i = 0; n && i < 3; i++, n = n.nextElementSibling) {
      if (n === bloque) return true;
    }
    return false;
  }

  function alPulsarIndice(a) {
    const art = a.closest('.article-body');
    const destino = (a.getAttribute('href') || '').slice(1);
    const h2 = destino && document.getElementById(destino);
    if (!art || !h2) return;
    const entrada = leer(art).find(e => e.h2 === h2 && e.primero && alComienzo(h2, e.bloque));
    ponerHash(entrada && entrada.bloque.id ? entrada.bloque.id : h2.id);
  }

  let filas = [];
  let temasConPasajes = 0;

  function crear(etiqueta, clase, texto) {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function textoPlano(html) {
    const molde = document.createElement('template');
    molde.innerHTML = html || '';
    return molde.content.textContent.replace(/\s+/g, ' ').trim();
  }

  function juntarFilas() {
    const lang = idioma();
    const t = diccionario(lang);
    const temas = typeof RESUMEN_DE_TEMA !== 'undefined' ? RESUMEN_DE_TEMA : {};
    const lista = [];
    temasConPasajes = 0;
    if (!t || !t.topicPages) return lista;
    Object.keys(temas).forEach((slug, orden) => {
      const pagina = t.topicPages[slug];
      if (!pagina || !pagina.article) return;
      const entradas = leerHtml(pagina.article);
      if (!entradas.length) return;
      temasConPasajes += 1;
      const resumen = t[temas[slug]];
      const nombre = textoPlano((resumen && resumen.title) || (pagina.pageTitle || slug).split(' | ')[0]);
      entradas.forEach((e, i) => {
        const a = analizar(e.texto);
        lista.push({
          texto: e.texto,
          href: 'tema-' + slug + '.html' + (lang === 'es' ? '' : '?lang=' + lang) + '#' + e.id,
          seccion: tituloDeSeccion(e.h2),
          tema: nombre,
          libro: a.libro,
          rangos: a.rangos,
          norm: a.norm,
          clave: [a.libro < 0 ? LIBROS.length : a.libro, a.rangos.length ? a.rangos[0][0] : 0, a.rangos.length ? a.rangos[0][1] : 0, orden, i]
        });
      });
    });
    lista.sort((x, y) => {
      for (let k = 0; k < x.clave.length; k++) {
        if (x.clave[k] !== y.clave[k]) return x.clave[k] - y.clave[k];
      }
      return 0;
    });
    return lista;
  }

  function armarLista() {
    const cont = document.getElementById('pasajes-lista');
    if (!cont) return;
    const lang = idioma();
    filas = juntarFilas();
    if (!filas.length) return;
    const trozo = document.createDocumentFragment();
    const grupos = [
      { titulo: tx('at'), filas: filas.filter(f => f.libro >= 0 && f.libro < LIBROS_AT) },
      { titulo: tx('nt'), filas: filas.filter(f => f.libro >= LIBROS_AT) },
      { titulo: tx('otros'), filas: filas.filter(f => f.libro < 0) }
    ];
    grupos.forEach(g => {
      if (!g.filas.length) return;
      const seccion = crear('section', 'pasajes-grupo');
      seccion.appendChild(crear('h2', 'pasajes-rotulo', g.titulo));
      let libro = null;
      let ul = null;
      g.filas.forEach(f => {
        if (f.libro !== libro || !ul) {
          libro = f.libro;
          const caja = crear('div', 'pasajes-libro');
          if (f.libro >= 0) caja.appendChild(crear('h3', 'pasajes-libro-nombre', LIBROS[f.libro][lang === 'en' ? 1 : 0]));
          ul = crear('ul', 'pasajes-filas');
          caja.appendChild(ul);
          seccion.appendChild(caja);
        }
        const li = crear('li', 'pasajes-fila');
        const a = crear('a');
        a.href = f.href;
        a.appendChild(crear('span', 'pasaje-ref', f.texto));
        a.appendChild(crear('span', 'pasaje-seccion', f.seccion));
        a.appendChild(crear('span', 'pasaje-tema', f.tema));
        li.appendChild(a);
        ul.appendChild(li);
        f.el = li;
      });
      trozo.appendChild(seccion);
    });
    cont.textContent = '';
    cont.appendChild(trozo);
    filtrar();
  }

  function consulta(valor) {
    const n = norm(valor)
      .replace(/(\d)\s*[,.]\s*(?=\d)/g, '$1:')
      .replace(/[.,;]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!n) return null;
    const m = n.match(/^((?:[123] ?)?[a-z][a-z ]*?)?\s*(\d.*)?$/);
    const nombre = m && m[1] ? m[1].replace(/^([123])(?=[a-z])/, '$1 ').trim() : '';
    return {
      literal: n,
      nombre: nombre,
      rangos: m && m[2] ? rangos(m[2]) : [],
      suelto: !m
    };
  }

  function libroCoincide(libro, nombre) {
    if (!nombre) return true;
    if (libro < 0) return false;
    return ALIAS[libro].some(a => a.indexOf(nombre) === 0 || a.replace(/^[123] /, '').indexOf(nombre) === 0);
  }

  function coincide(f, q) {
    if (q.suelto) return f.norm.indexOf(q.literal) !== -1;
    if (f.libro < 0) return f.norm.indexOf(q.literal) !== -1;
    if (!libroCoincide(f.libro, q.nombre)) return false;
    if (!q.rangos.length) return true;
    return q.rangos.some(r => f.rangos.some(x => x[0] <= r[1] && r[0] <= x[1]));
  }

  function filtrar() {
    const campo = document.getElementById('pasajes-filtro');
    const cuenta = document.getElementById('pasajes-cuenta');
    const vacio = document.getElementById('pasajes-vacio');
    if (!campo || !filas.length) return;
    const q = consulta(campo.value);
    let visibles = filas;
    if (q) {
      visibles = filas.filter(f => coincide(f, q));
      if (!visibles.length) visibles = filas.filter(f => f.norm.indexOf(q.literal) !== -1);
    }
    const marca = new Set(visibles);
    filas.forEach(f => { f.el.hidden = !marca.has(f); });
    document.querySelectorAll('#pasajes-lista .pasajes-libro, #pasajes-lista .pasajes-grupo').forEach(caja => {
      caja.hidden = !caja.querySelector('.pasajes-fila:not([hidden])');
    });
    if (vacio) vacio.hidden = visibles.length > 0;
    if (cuenta) {
      cuenta.textContent = (q ? tx('cuentaFiltro') : tx('cuenta'))
        .replace('{m}', visibles.length)
        .replace('{n}', filas.length)
        .replace('{t}', temasConPasajes);
    }
  }

  function ponerContenido(selector, valor) {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', valor);
  }

  function aplicarTextos() {
    const lang = idioma();
    document.querySelectorAll('[data-pasajes-texto]').forEach(el => {
      const valor = TEXTOS[lang][el.getAttribute('data-pasajes-texto')];
      if (valor) el.textContent = valor;
    });
    document.querySelectorAll('a[data-pasajes-enlace]').forEach(a => {
      a.setAttribute('href', a.getAttribute('data-pasajes-enlace') + (lang === 'es' ? '' : '?lang=' + lang));
    });
    const campo = document.getElementById('pasajes-filtro');
    if (campo) {
      campo.placeholder = tx('campo');
      campo.setAttribute('aria-label', tx('campo'));
    }
    if (document.getElementById('pasajes-lista')) {
      document.title = tx('pestana');
      ponerContenido('meta[name="description"]', tx('bajada'));
      ponerContenido('meta[property="og:description"]', tx('bajada'));
      ponerContenido('meta[name="twitter:description"]', tx('bajada'));
      ponerContenido('meta[property="og:title"]', tx('pestana'));
      ponerContenido('meta[name="twitter:title"]', tx('pestana'));
    }
  }

  let primeraVez = true;

  document.addEventListener('langChange', () => {
    aplicarTextos();
    armarLista();
    marcarTodo();
    const desplazar = primeraVez;
    primeraVez = false;
    setTimeout(() => llegar(desplazar), 0);
  });

  document.addEventListener('articleShown', () => {
    marcar(document.getElementById('overlay-article-body'));
  });

  document.addEventListener('click', e => {
    const objetivo = e.target instanceof Element ? e.target : null;
    if (!objetivo) return;
    const btn = objetivo.closest('.pasaje-enlace');
    if (btn) {
      e.preventDefault();
      alPulsarCopiar(btn);
      return;
    }
    const a = objetivo.closest('.indice-tema a');
    if (a) alPulsarIndice(a);
  });

  window.addEventListener('hashchange', () => llegar(true));

  window.addEventListener('load', () => {
    if (!location.hash) return;
    if (primeraVez || (alturaAlLlegar !== null && Math.abs(window.scrollY - alturaAlLlegar) < 2)) llegar(true);
  });

  function alCargar() {
    const campo = document.getElementById('pasajes-filtro');
    if (campo) campo.addEventListener('input', filtrar);
    marcarTodo();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', alCargar);
  else alCargar();
})();
