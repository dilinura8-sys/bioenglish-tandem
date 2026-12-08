'use strict';

(function() {
 const organisms = [
  {id:'grass', name:'Шөп', en:'Grass', symbol:'🌱'},
  {id:'insect', name:'Шегіртке', en:'Grasshopper', symbol:'🦗'},
  {id:'frog', name:'Бақа', en:'Frog', symbol:'🐸'},
  {id:'snake', name:'Жылан', en:'Snake', symbol:'🐍'},
 ];
 let sequence = [];

 const neuronAnswers = {a:'dendrite', b:'body', c:'axon'};
 const memoryAnswers = {time:'equal', material:'same', delay:'day', groups:'random'};
 const photoAnswers = {growth:'low-medium', condition:'temperature'};
 const neuronChoices = [['axon','Axon'],['body','Cell body'],['dendrite','Dendrite']];
 const neuronQuestions = ['a','b','c'].map(key => [key, key.toUpperCase(), neuronChoices]);
 const memoryQuestions = [
  ['time', 'B тобының оқу уақыты', [['short','5 минут'],['equal','15 минут'],['long','30 минут']]],
  ['material', 'B тобының оқу материалы', [['same','Ортақ сөздер тізімі'],['different','Басқа, жеңілірек сөздер']]],
  ['delay', 'B тобын қашан тексереміз?', [['now','Бірден'],['day','Бір күннен соң'],['week','Бір аптадан соң']]],
  ['groups', 'Оқушыларды топтарға қалай бөлеміз?', [['choice','Әркім өзіне ұнаған әдісті таңдайды'],['random','Кездейсоқ бөлеміз, бастапқы білімін де тексереміз']]],
 ];
 const memoryExplanations = {
  time:'Оқу уақыты екі топта да бірдей болады. Әр топқа 15 минут береміз.',
  material:'Екі топқа ортақ сөздер тізімін береміз.',
  delay:'Екі топты да жаттағаннан кейін бір күн өткен соң тексереміз.',
  groups:'Кездейсоқ бөлу топтар айырмасының ықпалын азайтады. Бастапқы білімді де тіркейміз.',
 };
 const lightLevels = [
  {key:'low', label:'Әлсіз жарық', bubbles:5},
  {key:'medium', label:'Орташа жарық', bubbles:12},
  {key:'high', label:'Күшті жарық', bubbles:13},
 ];
 const photoQuestions = [
  ['growth', 'Көпіршік саны қай өзгерісте көбірек артты?', [
   ['low-medium','Әлсіз жарықтан орташа жарыққа өткенде'],
   ['medium-high','Орташа жарықтан күшті жарыққа өткенде'],
   ['same','Өсім екі жағдайда тең'],
  ]],
  ['condition', 'Жарық әсерін салыстырғанда қай шартты бірдей ұстау керек?', [
   ['temperature','Су температурасы'],
   ['bubble-count','Бақылауда тіркелген көпіршік саны'],
  ]],
 ];

 function neuronGraphic(){return `<svg class="neuron-map" viewBox="0 0 600 250" role="img" aria-label="Нейронның шартты сызбасы: A — тармақталған өсінділер, B — орталық бөлік, C — ұзын өсінді"><g fill="none" stroke="#5f9d88" stroke-width="7" stroke-linecap="round"><path d="M165 129 95 66 62 62m34 5-5-39m35 69L57 113l-27-23m28 23-19 35m93-4L87 192l-43 4m43-4 7 32"/><path d="M210 125h290l42-37m-44 37 40 5m-39-4 38 37"/></g><path d="M124 129c-5-31 21-64 53-60 36-7 66 25 58 58 9 33-27 64-58 56-36 8-67-25-53-54z" fill="#cde7da" stroke="#5f9d88" stroke-width="3"/><circle cx="179" cy="124" r="22" fill="#a385bd"/><g fill="#e9dba7" stroke="#af9b64" stroke-width="2">${[257,322,387,452].map(x=>`<rect x="${x}" y="108" width="51" height="33" rx="15"/>`).join('')}</g><g font-family="sans-serif" font-size="22" font-weight="700" fill="#244b43"><text x="54" y="43">A</text><text x="171" y="224">B</text><text x="366" y="85">C</text></g></svg>`;}

 function questionsMarkup(questions) {
  return questions.map(([key, question, options]) => `<label>${question}<select required name="${key}">
   <option value="">Жауапты таңда</option>
   ${options.map(([value,label]) => `<option value="${value}">${label}</option>`).join('')}
  </select></label>`).join('');
 }

 function controlsMarkup(label) {
  return `<div class="help-buttons"><button type="submit" class="btn">${label}</button>
   <button type="button" class="btn secondary" data-lab-plus="reset">Қайта бастау</button></div>`;
 }

 function extraLabs() {
  return `<section class="panel lab-activity lab-plus-card" data-lab-activity="neuron">
   <h2>Нейрон бөліктерін таны</h2>
   <p>Сызбадағы A, B және C бөліктерін ағылшынша атауларымен сәйкестендір.</p>
   ${neuronGraphic()}
   <p class="note">Бұл типтік нейронның жеңілдетілген оқу сызбасы. Жасушалардың пішіні әртүрлі болады.</p>
   <form class="lab-plus-form" data-quiz="neuron">
    <div class="lab-choice-grid">${questionsMarkup(neuronQuestions)}</div>
    ${controlsMarkup('Сәйкестікті тексеру')}
   </form>
   <div class="lab-plus-feedback" aria-live="polite"></div>
  </section>
  <section class="panel lab-activity lab-plus-card" id="food-chain-lab" data-lab-activity="food-chain">
   <h2>Қоректік тізбек құрастыр</h2>
   <p>Өсімдіктен баста. Әр келесі ағза алдыңғысымен қоректенетіндей ретпен таңда.</p>
   <div class="organism-buttons">
    ${[organisms[2],organisms[0],organisms[3],organisms[1]].map(o => `<button type="button" data-lab-plus="organism" data-organism="${o.id}"><span aria-hidden="true">${o.symbol}</span><strong>${o.name}</strong><small lang="en">${o.en}</small></button>`).join('')}
   </div>
   <h3>Сенің тізбегің</h3>
   <ol id="food-chain-sequence" class="food-chain-sequence" aria-live="polite"></ol>
   <div class="help-buttons">
    <button class="btn" type="button" data-lab-plus="check-chain">Тізбекті тексеру</button>
    <button class="btn secondary" type="button" data-lab-plus="undo-chain">Соңғысын алып тастау</button>
    <button class="btn secondary" type="button" data-lab-plus="reset-chain">Тізбекті тазалау</button>
   </div>
   <p class="note">Тізбек энергияның берілуін көрсетеді. Табиғатта байланыстар күрделі қоректік тор құрайды.</p>
   <div class="lab-plus-feedback" aria-live="polite"></div>
  </section>
  <section class="panel lab-activity lab-plus-card" data-lab-activity="memory">
   <h2>Жад зерттеуін әділ жоспарла</h2>
   <p>Екі оқу әдісін салыстырасың. А тобына 15 минут және ортақ сөздер тізімі берілді. Топты бір күннен соң тексереді. B тобының шарттарын таңда.</p>
   <form class="lab-plus-form" data-quiz="memory">
    <div class="memory-design-grid">${questionsMarkup(memoryQuestions)}</div>
    ${controlsMarkup('Зерттеу жоспарын тексеру')}
   </form>
   <p class="note">Бұл тапсырмада екі оқу әдісін салыстыруға арналған зерттеу жоспарын құрастырасың.</p>
   <div class="lab-plus-feedback" aria-live="polite"></div>
  </section>
  <section class="panel lab-activity lab-plus-card" data-lab-activity="photosynthesis">
   <h2>Жарық пен фотосинтез</h2>
   <p>Су өсімдігі үш түрлі жарық деңгейінде бақыланды делік. Бір минутта бөлінген көпіршіктерді салыстыр. Кестедегі сандар оқу үшін құрастырылған.</p>
   <form class="lab-plus-form" data-quiz="photosynthesis">
    <label>Жарық деңгейі<select id="photo-light" name="light">
     ${lightLevels.map(level => `<option value="${level.key}" ${level.key==='medium'?'selected':''}>${level.label}</option>`).join('')}
    </select></label>
    <output class="photo-output" id="photo-output" for="photo-light" aria-live="polite"></output>
    <table class="data-table photo-data">
     <thead><tr><th scope="col">Жарық деңгейі</th><th scope="col">Бір минуттағы көпіршіктер</th></tr></thead>
     <tbody>${lightLevels.map(level => `<tr data-photo-level="${level.key}"><th scope="row">${level.label}</th><td>${level.bubbles}</td></tr>`).join('')}</tbody>
    </table>
    <div class="memory-design-grid">${questionsMarkup(photoQuestions)}</div>
    ${controlsMarkup('Қорытындыны тексеру')}
   </form>
   <div class="lab-plus-feedback" aria-live="polite"></div>
  </section>`;
 }

 const previousLab = labPage;
 labPage = () => previousLab().replace('<!-- supplementary lab activities -->', extraLabs());

 function drawChain() {
  const list = $('#food-chain-sequence');
  if (!list) return;
  list.innerHTML = sequence.length
   ? sequence.map(id => `<li>${organisms.find(item => item.id === id).name}</li>`).join('')
   : '';
  list.hidden = !sequence.length;
  for (const button of document.querySelectorAll('[data-lab-plus="organism"]')) {
   const selected = sequence.includes(button.dataset.organism);
   button.setAttribute('aria-pressed', String(selected));
  }
  $('[data-lab-plus="undo-chain"]').disabled = !sequence.length;
  $('[data-lab-plus="reset-chain"]').disabled = !sequence.length;
 }

 function drawLight() {
  const field = $('#photo-light');
  if (!field) return;
  const level = lightLevels.find(item => item.key === field.value);
  $('#photo-output').innerHTML = `<strong>${level.bubbles}</strong> <span>көпіршік/мин</span>`;
  for (const row of document.querySelectorAll('[data-photo-level]')) {
   row.toggleAttribute('data-current', row.dataset.photoLevel === level.key);
  }
 }

 const beforeRender = render;
 render = function() {
  beforeRender();
  if (location.hash === '#lab') {
   drawChain();
   drawLight();
  }
 };

 function checkAnswers(values, expected) {
  const checks = Object.keys(expected).map(key => ({key, correct: values[key] === expected[key]}));
  return {correct: checks.filter(item => item.correct).length, total: checks.length, checks};
 }

 function checkNeuron(values) {
  const {correct,total} = checkAnswers(values, neuronAnswers);
  return {correct,total};
 }
 function checkMemory(values) { return checkAnswers(values, memoryAnswers); }
 function checkChain(items) {
  return items.length === organisms.length && items.every((id,index) => id === organisms[index].id);
 }

 function submitQuiz(form, questions, expected, feedback) {
  const values = Object.fromEntries(new FormData(form));
  const result = checkAnswers(values, expected);
  const destination = form.closest('.lab-plus-card').querySelector('.lab-plus-feedback');
  const answers = questions.map(([key,question]) => labJournal.selection(form, key, question, expected[key]));
  if (form.dataset.quiz === 'photosynthesis') {
   answers.unshift(labJournal.selection(form, 'light', 'Таңдалған жарық деңгейі'));
  }
  destination.innerHTML = `<div class="feedback"><h3>${result.correct===result.total?'Жауаптарың дұрыс!':'Жауаптарыңды қайта қарап көр'}</h3><p><strong>${result.correct}/${result.total}</strong></p>${feedback(result)}</div>`;
  labJournal.record(form.dataset.quiz, result.correct, result.total, answers);
 }

 document.addEventListener('submit', event => {
  const form = event.target;
  if (!form.matches('.lab-plus-form[data-quiz]')) return;
  event.preventDefault();
  if (form.dataset.quiz === 'neuron') {
   submitQuiz(form, neuronQuestions, neuronAnswers, () => `<ul>
    <li>A · Dendrite · Кіріс сигналдарын қабылдайды.</li>
    <li>B · Cell body · Жасуша денесінде ядро орналасады.</li>
    <li>C · Axon · Сигналды басқа жасушаларға бағыттайды.</li>
   </ul><p lang="en">Dendrites receive signals. The cell body contains the nucleus. The axon carries signals towards other cells.</p>`);
  }
  if (form.dataset.quiz === 'memory') {
   submitQuiz(form, memoryQuestions, memoryAnswers, result => `<ul>${result.checks.map(item => `<li><strong>${item.correct?'✓':'Қайта қара'}</strong> · ${memoryExplanations[item.key]}</li>`).join('')}</ul>
    <p lang="en">We keep study time, materials and test delay the same. We compare the study methods.</p>
    <a class="text-link" href="#case/recall">Жад туралы кейсте дәлел жаз</a>`);
  }
  if (form.dataset.quiz === 'photosynthesis') {
   submitQuiz(form, photoQuestions, photoAnswers, () => `<p>Көрсеткіш әлсіз жарықтан орташа жарыққа өткенде 5-тен 12-ге өсті. Айырмасы — 7 көпіршік. Орташа жарықтан күшті жарыққа өткенде айырма 1 ғана.</p>
    <p>Жарық әсерін салыстыру үшін өсімдік түрін, су температурасын және бақылау уақытын бірдей ұстаймыз.</p>
    <p lang="en">Bubble count rose from 5 to 12 when light increased from low to medium.</p>`);
  }
 });

 document.addEventListener('change', event => {
  const form = event.target.closest('.lab-plus-form[data-quiz]');
  if (!form) return;
  if (event.target.id === 'photo-light') drawLight();
  form.closest('.lab-plus-card').querySelector('.lab-plus-feedback').innerHTML = '';
 });

 document.addEventListener('click', event => {
  const button = event.target.closest('[data-lab-plus]');
  if (!button) return;
  const action = button.dataset.labPlus;
  const feedback = button.closest('.lab-plus-card').querySelector('.lab-plus-feedback');
  if (action === 'reset') {
   button.closest('form').reset();
   feedback.innerHTML = '';
   drawLight();
   return;
  }
  if (action === 'check-chain') {
   if (sequence.length !== organisms.length) {
    feedback.innerHTML = '<div class="help-box">Алдымен төрт ағзаның барлығын таңда.</div>';
    return;
   }
   const correct = checkChain(sequence);
   feedback.innerHTML = `<div class="feedback"><h3>${correct?'Тізбек дұрыс құрастырылды!':'Қоректену бағытын қайта қара'}</h3>
    <p>Шөп → шегіртке → бақа → жылан.</p><p>Шөп — продуцент. Қалған ағзалар — тұтынушылар. Көрсеткі энергияның берілу бағытын көрсетеді.</p>
    <p lang="en">Energy passes from the producer to consumers.</p></div>`;
   labJournal.record('food-chain', Number(correct), 1, [{
    question:'Таңдалған қоректік тізбек',
    selected:sequence.map(id => organisms.find(item => item.id === id).name).join(' → '),
    correct,
   }]);
   return;
  }
  if (action === 'organism') {
   const id = button.dataset.organism;
   const index = sequence.indexOf(id);
   if (index < 0) sequence.push(id);
   else sequence.splice(index, 1);
  }
  if (action === 'undo-chain') sequence.pop();
  if (action === 'reset-chain') sequence = [];
  drawChain();
  feedback.innerHTML = '';
 });

 window.bioLabChecks = {checkNeuron, checkMemory, checkChain};
 render();
})();
