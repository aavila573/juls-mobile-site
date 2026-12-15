/* quiz.js — recomendador de Juls Mobile (extraido de app.js, sin SPA)
   Depende de: window.__QUIZ_CAT (que el HTML del home inyecta) */

const QUIZ = [
  { q:'¿Cuál es tu presupuesto?', opts:[ ['lt25','Menos de $2,5 millones','💰'], ['25_40','Entre $2,5 y $4 millones','💵'], ['40_55','Entre $4 y $5,5 millones','💎'], ['gt55','Más de $5,5 millones','👑'] ] },
  { q:'¿Para qué lo vas a usar más?', opts:[ ['foto','Fotos y video','📸'], ['redes','Redes y mensajería','💬'], ['juegos','Juegos y rendimiento','🎮'], ['trabajo','Trabajo y productividad','💼'] ] },
  { q:'¿Qué tan importante es la cámara?', opts:[ ['mucho','Es lo más importante','🌟'], ['algo','Buena, sin exagerar','👍'], ['poco','No me importa mucho','👌'] ] },
  { q:'¿Cuánta capacidad necesitas?', opts:[ ['128','128 GB me sobra','🗂️'], ['256','256 GB','📦'], ['mas','Más de 256 GB','🛰️'] ] },
  { q:'¿Qué tamaño prefieres?', opts:[ ['compacto','Compacto y liviano','🤏'], ['grande','Grande, para ver contenido','🖥️'], ['indif','No tengo preferencia','⚖️'] ] }
];

var quizState = { step:0, answers:{} };
var QCAT = (window.__QUIZ_CAT || []);

function fmtCOP(n){ return '$' + Number(n||0).toLocaleString('es-CO'); }

function recommendQuiz(answers){
  var phones = QCAT.filter(function(p){ return p.category === 'iphone'; });
  if (!phones.length) phones = QCAT.slice();  // fallback
  var score = {};
  phones.forEach(function(p){ score[p.id] = 0; });
  var add = function(id, pts){ if (score[id] != null) score[id] += pts; };

  // Los ids de productos son tipo "iphone-17-pro-max-256gb" — normalizar
  var has = function(sub){ return phones.some(function(p){ return p.id.indexOf(sub) !== -1; }); };
  var addPrefix = function(prefix, pts){
    phones.forEach(function(p){ if (p.id.indexOf(prefix) === 0) score[p.id] += pts; });
  };

  var budgetPool = {
    'lt25':  ['iphone-14','iphone-15'],
    '25_40': ['iphone-15','iphone-16','iphone-16-pro'],
    '40_55': ['iphone-16','iphone-16-pro','iphone-17','iphone-15-pro'],
    'gt55':  ['iphone-17-pro','iphone-17-pro-max','iphone-17']
  };
  var pool = budgetPool[answers.budget] || budgetPool['25_40'];
  pool.forEach(function(id, i){ addPrefix(id, 3 - i * 0.75); });

  if (answers.use === 'foto')  { addPrefix('iphone-17-pro-max',3); addPrefix('iphone-17-pro',3); addPrefix('iphone-16-pro',2); addPrefix('iphone-15-pro',1); }
  if (answers.use === 'juegos'){ addPrefix('iphone-17-pro-max',3); addPrefix('iphone-17-pro',2); addPrefix('iphone-16-pro',2); }
  if (answers.use === 'redes') { addPrefix('iphone-17',2); addPrefix('iphone-16',2); addPrefix('iphone-15',1); }
  if (answers.use === 'trabajo'){ addPrefix('iphone-17',2); addPrefix('iphone-17-pro',2); addPrefix('iphone-16',1); }
  if (answers.cam === 'mucho'){ addPrefix('iphone-17-pro-max',2); addPrefix('iphone-17-pro',2); addPrefix('iphone-16-pro',2); addPrefix('iphone-15-pro',1); }
  if (answers.cam === 'poco') { addPrefix('iphone-14',2); addPrefix('iphone-15',1); }
  if (answers.cap === '128') { addPrefix('iphone-15',1); addPrefix('iphone-14',1); }
  if (answers.cap === '256') { addPrefix('iphone-17-pro',2); addPrefix('iphone-17',1); addPrefix('iphone-16-pro',1); }
  if (answers.cap === 'mas') { addPrefix('iphone-17-pro-max',3); addPrefix('iphone-17-pro',2); }
  if (answers.size === 'compacto'){ addPrefix('iphone-14',1.5); addPrefix('iphone-15',1.5); addPrefix('iphone-16',1.5); addPrefix('iphone-17',1); }
  if (answers.size === 'grande'){ addPrefix('iphone-17-pro-max',3); addPrefix('iphone-17-pro',1); }

  var best = null, bestScore = -Infinity;
  phones.forEach(function(p){ if (score[p.id] > bestScore) { bestScore = score[p.id]; best = p; } });

  var reasons = [];
  var poolName = ({'lt25':'presupuesto ajustado','25_40':'presupuesto medio','40_55':'presupuesto alto','gt55':'presupuesto sin límite'})[answers.budget] || 'presupuesto';
  reasons.push('Cabe en tu ' + poolName);
  if (answers.cam === 'mucho') reasons.push('Cámara de nivel profesional para fotos y video');
  if (answers.use === 'juegos') reasons.push('Rinde duro con juegos exigentes');
  if (answers.use === 'trabajo') reasons.push('Ideal para trabajo y multitarea');
  if (answers.cap === 'mas') reasons.push('Con capacidad de sobra para tus archivos');
  if (answers.size === 'grande') reasons.push('Pantalla grande, perfecta para contenido');
  if (answers.size === 'compacto') reasons.push('Cómodo de llevar y usar con una mano');
  reasons.push('Excelente relación precio-valor dentro del catálogo');
  return { id: best ? best.id : (phones[0] && phones[0].id), reasons: reasons.slice(0, 4) };
}

function renderQuiz(box){
  if (!box) return;
  var st = quizState;
  var total = QUIZ.length;
  if (st.step >= total){
    var res = recommendQuiz(st.answers);
    var p = QCAT.find(function(x){ return x.id === res.id; });
    if (!p){ box.innerHTML = ''; return; }
    box.innerHTML =
      '<div class="quiz-result">' +
      '<span class="res-badge">✓ Listo — esta es nuestra recomendación</span>' +
      '<h3>Te recomendamos el ' + p.name + '</h3>' +
      '<div class="res-card"><div>' +
      '<b>' + p.name + '</b>' +
      '<div class="res-price">' + fmtCOP(p.price) + '</div>' +
      '<div class="res-reasons">' + res.reasons.map(function(r){ return '<span>' + r + '</span>'; }).join('') + '</div>' +
      '</div></div>' +
      '<div class="res-cta">' +
      '<a class="btn btn-accent" href="/producto/' + p.id + '/">Ver este iPhone</a>' +
      '<a class="btn btn-outline" href="https://wa.me/573045848439?text=' + encodeURIComponent('Hola, quiero el ' + p.name) + '">Preguntar por WhatsApp</a>' +
      '<button class="btn btn-ghost btn-sm" id="quizRestart" style="color:var(--muted);border-color:var(--line)">↺ Reiniciar</button>' +
      '</div></div>';
    var r = document.getElementById('quizRestart');
    if (r) r.addEventListener('click', function(){ quizState.step = 0; quizState.answers = {}; renderQuiz(box); });
    return;
  }
  var q = QUIZ[st.step];
  box.innerHTML =
    '<div class="quiz-progress"><div class="bar"><i style="width:' + Math.round((st.step + 1) / total * 100) + '%"></i></div>' +
    '<span>Paso ' + (st.step + 1) + ' de ' + total + '</span></div>' +
    '<h3 class="quiz-q">' + q.q + '</h3>' +
    '<div class="quiz-opts">' + q.opts.map(function(o){
      return '<button type="button" class="quiz-opt" data-k="' + o[0] + '"><span>' + o[2] + '</span>' + o[1] + '</button>';
    }).join('') + '</div>';

  box.querySelectorAll('.quiz-opt').forEach(function(btn){
    btn.addEventListener('click', function(){
      quizState.answers[['budget','use','cam','cap','size'][quizState.step]] = btn.getAttribute('data-k');
      quizState.step++;
      renderQuiz(box);
    });
  });
}

/* arranque: si existe #quizBody, pintarlo */
(function(){
  var box = document.getElementById('quizBody');
  if (box) renderQuiz(box);
})();
