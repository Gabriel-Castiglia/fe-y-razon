(function () {
  document.documentElement.classList.add('js');
  var CALENDARIO = [
    ['adviento-oscuro', '2026-11-19T00:00:00+01:00', '2026-12-25T00:00:00+01:00'],
    ['navidad', '2026-12-25T00:00:00+01:00', '2027-01-05T00:00:00+01:00'],
    ['epifania', '2027-01-05T00:00:00+01:00', '2027-01-08T00:00:00+01:00']
  ];
  var BARRA = {
    estandar: '#1a1410',
    'adviento-oscuro': '#160b22',
    'epifania': '#fcfdff',
    'navidad': '#fffefb'
  };
  var HERO = {
    'adviento-oscuro': {
      'index': [['corona01', 'center 50%'], ['velas01', 'center 34%'], ['penumbra01', 'center 55%']],
      'temas': [['roseton01', 'center 40%']],
      'del-autor': [['biblia01', 'center 60%']],
      'tema-recursos-recomendados': [['cirios01', 'center 45%']],
      'sobre-este-sitio': [['vaticano01', ''], ['incienso01', 'center 40%']],
      'tema-el-purgatorio': [['velas01', 'center 24%'], ['cirio01', 'center 35%']]
    },
    'epifania': {
      'index': [['pesebre02', 'center 55%'], ['incienso01', 'center 40%'], ['rayos01', 'center 40%']],
      'temas': [['roseton01', 'center 40%']],
      'del-autor': [['entrada01', 'center 40%']],
      'tema-recursos-recomendados': [['misal01', 'center 0%'], ['calis02', 'center 45%']]
    },
    'navidad': {
      'index': [['pesebre02', 'center 55%'], ['cirio02', 'center 30%'], ['rayos01', 'center 40%']],
      'temas': [['pesebre03', 'center 40%']],
      'del-autor': [['entrada01', 'center 40%']],
      'tema-recursos-recomendados': [['misal01', 'center 0%'], ['calis02', 'center 45%']]
    }
  };
  var MEDITACION = { 'adviento-oscuro': 'cirios01', 'epifania': 'cirios01', 'navidad': 'velas03' };
  var CLAVE = 'fyr-tema';

  function porFecha() {
    var ahora = Date.now();
    for (var i = 0; i < CALENDARIO.length; i++) {
      if (ahora >= Date.parse(CALENDARIO[i][1]) && ahora < Date.parse(CALENDARIO[i][2])) return CALENDARIO[i][0];
    }
    return 'estandar';
  }

  var pedido = null;
  try { pedido = new URLSearchParams(location.search).get('tema'); } catch (e) {  }
  try {
    if (pedido === 'auto') sessionStorage.removeItem(CLAVE);
    else if (pedido && BARRA[pedido]) sessionStorage.setItem(CLAVE, pedido);
    pedido = sessionStorage.getItem(CLAVE);
  } catch (e) {  }

  var tema = (pedido && BARRA[pedido]) ? pedido : porFecha();
  window.FYRTema = tema;
  if (tema === 'estandar') return;

  document.documentElement.setAttribute('data-tema', tema);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', BARRA[tema]);

  var familia = tema.split('-')[0];
  var porPagina = HERO[tema] || HERO[familia];
  window.FYRTemaVideos = function (pagina) {
    var l = porPagina && porPagina[pagina];
    return l ? l.map(function (x) { return x[0]; }) : null;
  };
  var pagina = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  var lista = porPagina && porPagina[pagina];
  var meditacion = MEDITACION[tema] || MEDITACION[familia];
  var hechos = [];
  function poner(viejo, nombre) {
    var base = 'Recursos/Videos/' + nombre;
    var v = viejo.cloneNode(false);
    v.muted = true;
    v.poster = base + '-poster.webp';
    var fuente = document.createElement('source');
    fuente.type = 'video/mp4';
    fuente.src = base + '.mp4';
    v.appendChild(fuente);
    hechos.push(v);
    viejo.parentNode.replaceChild(v, viejo);
    viejo.autoplay = false;
    viejo.preload = 'none';
    viejo.textContent = '';
    viejo.load();
  }
  function cambiar() {
    var m = document.querySelector('.meditacion-video');
    if (m && meditacion && pagina === 'index' && hechos.indexOf(m) < 0 && m.querySelector('source')) {
      poner(m, meditacion);
    }
    if (!lista) return;
    var todos = document.querySelectorAll('#hero .hero-video, .article-hero .hero-video');
    for (var k = 0, i = 0; k < todos.length; k++) {
      var v = todos[k];
      if (v.closest('#article-overlay')) continue;
      if (i >= lista.length) { v.parentNode.removeChild(v); continue; }
      if (hechos.indexOf(v) < 0) {
        if (!v.querySelector('source')) return;
        v.style.objectPosition = lista[i][1];
        if (lista.length === 1) v.loop = true;
        poner(v, lista[i][0]);
      }
      i++;
    }
  }
  var vigia = new MutationObserver(cambiar);
  vigia.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', function () { vigia.disconnect(); cambiar(); });
})();
