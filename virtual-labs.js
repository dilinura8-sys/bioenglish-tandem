'use strict';

(() => {
 function kk(pair) {
  const [kazakh, russian] = pair.split(' | ');
  if (russian) studyContent.translations.set(kazakh, russian);
  return kazakh;
 }
 function steps(rows) {
  return `<details class="study-starters lab-bilingual" open><summary>Қадамдар · Steps</summary>
   <ol>${rows.map(([local, english]) => `<li><span>${kk(local)}</span><span lang="en">${english}</span></li>`).join('')}</ol>
  </details>`;
 }
 const existingSteps = {
  memory: [
   ['А тобының оқу уақытын, материалын және тексеру мерзімін оқы. | Прочитай, сколько, по каким материалам и когда занималась и проверялась группа A.', 'Read group A’s study time, materials and test delay.'],
   ['B тобына шарттарды таңда. Топқа бөлу тәсілін тексер. | Выбери условия для группы B и проверь способ распределения участников.', 'Choose group B’s conditions and check how to assign participants.'],
  ],
  neuron: [
   ['Сызбадан A, B және C белгілерін тап. | Найди на схеме метки A, B и C.', 'Find labels A, B and C on the diagram.'],
   ['Әр белгіге ағылшынша атауын таңда және сәйкестікті тексер. | Выбери английское название для каждой метки и проверь ответы.', 'Select an English name for each label and check the matches.'],
  ],
  punnett: [
   ['Екі ата-ананың генотипін таңда. | Выбери генотипы двух родителей.', 'Choose the genotypes of both parents.'],
   ['Тордан aa ұяшықтарын санап, ықтималдығын таңда. | Посчитай клетки aa и выбери вероятность.', 'Count the aa cells in the square and select the probability.'],
  ],
  rate: [
   ['А аумағындағы бақылау уақытын өзгерт. | Измени время наблюдения на участке A.', 'Change the observation time at site A.'],
   ['Екі сағаттық көрсеткішті салыстырып, жауабыңды тексер. | Сравни частоты в пересчёте на час и проверь ответ.', 'Compare sightings per hour and check your answer.'],
  ],
  'food-chain': [
   ['Алдымен продуцентті таңда. | Сначала выбери продуцента.', 'Choose the producer first.'],
   ['Қоректену ретімен қалған ағзаларды орналастырып, тізбекті тексер. | Расположи остальные организмы в порядке питания и проверь цепь.', 'Add the remaining organisms in feeding order and check the chain.'],
  ],
  terms: [
   ['Терминді ағылшынша таңда. | Выбери английский термин.', 'Select an English term.'],
   ['Қазақша баламасын тауып, барлық жұпты құрастыр. | Найди казахский эквивалент и собери все пары.', 'Match it to its Kazakh equivalent and complete the pairs.'],
  ],
 };
 const specimens = {
  leaf: {title: kk('Жасыл жапырақ | Зелёный лист'), english: 'Green leaf', focus: 56, green: true},
  onion: {title: kk('Пияздың ішкі эпидермисі | Внутренняя эпидерма луковицы'), english: 'Onion bulb epidermis', focus: 68, green: false},
 };

 const assignments = {
  A: {term: 'wall', kk: kk('Сыртқы қатты қабат | Наружный жёсткий слой'), en: 'Rigid outer layer'},
  B: {term: 'nucleus', kk: kk('ДНҚ-ның көп бөлігі сақталады | Хранит основную часть ДНК'), en: 'Holds most DNA'},
  C: {term: 'chloroplast', kk: kk('Жарық энергиясын пайдаланады | Использует энергию света'), en: 'Uses light energy'},
  D: {term: 'vacuole', kk: kk('Су жинап, тургорды сақтауға қатысады | Удерживает воду и поддерживает тургор'), en: 'Stores water and helps maintain turgor'},
 };
 const parts = {
  chloroplast: [kk('Хлоропласт | Хлоропласт'), 'Chloroplast'],
  vacuole: [kk('Орталық вакуоль | Центральная вакуоль'), 'Central vacuole'],
  wall: [kk('Жасуша қабырғасы | Клеточная стенка'), 'Cell wall'],
  nucleus: [kk('Ядро | Ядро'), 'Nucleus'],
 };

 const lightTrials = {low: [4, 6], medium: [11, 13], high: [12, 14], rich: [16, 18]};
 const lightLabels = {
  low: kk('Әлсіз жарық | Слабый свет'), medium: kk('Орташа жарық | Средний свет'),
  high: kk('Күшті жарық | Сильный свет'), rich: kk('Күшті жарық, CO₂ жоғары | Сильный свет, CO₂ повышен'),
 };

 function microscope() {
  return `<section class="panel lab-activity study-lab" data-lab-activity="microscope">
   <h2>Виртуалды микроскоп</h2>
   <p>10× окуляр арқылы екі өсімдік ұлпасының шартты кескінін салыстыр.</p>
   <p class="note">Кескіндер — оқу модельдері. Олардың көлемі нақты микрофотосурет өлшемдерін көрсетпейді.</p>
   ${steps([
    ['Үлгіні таңдап, 4× объективпен бақылауды баста. | Выбери образец и начни наблюдение с объективом 4×.', 'Choose a specimen and begin with the 4× objective.'],
    ['10× немесе 40× объективке ауыс. Кескін айқын болғанша фокусты өзгерт. | Перейди на объектив 10× или 40× и настрой резкость.', 'Switch to the 10× or 40× objective and adjust the focus until the image is clear.'],
    ['Әр үлгі бойынша бақылауды тірке. Жасыл түйіршіктерді салыстырып, үш сұраққа жауап бер. | Запиши наблюдение для каждого образца, сравни зелёные структуры и ответь на три вопроса.', 'Record an observation for each specimen. Compare the green structures and answer three questions.'],
   ])}
   <div class="study-microscope-layout">
    <div class="study-micro-field"><canvas id="study-specimen" width="460" height="460" aria-hidden="true"></canvas></div>
    <div class="study-micro-controls">
     <label>Зерттелетін үлгі<select id="study-sample">${Object.entries(specimens).map(([id, sample]) => `<option value="${id}">${sample.title}</option>`).join('')}</select></label>
     <label>Объектив<select id="study-objective">${[4,10,40].map(n => `<option value="${n}">${n}×</option>`).join('')}</select></label>
     <label for="study-focus">Фокус · <output id="study-focus-value" for="study-focus">25</output></label>
     <input id="study-focus" type="range" min="0" max="100" step="1" value="25">
     <p class="study-micro-total"><span>Жалпы үлкейту</span> <strong id="study-total-magnification">40×</strong></p>
     <p id="study-focus-state" role="status"></p>
     <button class="btn secondary" type="button" data-virtual-action="observe">Бақылауды тіркеу</button>
    </div>
   </div>
   <ul id="study-observations" aria-label="Тіркелген бақылаулар"></ul>
   <p id="study-observation-status" class="study-result" role="status"></p>
   <form class="lab-plus-form study-lab-form" id="microscope-quiz">
    <label>10× окуляр мен 40× объективтің жалпы үлкейтуі қанша?
     <span lang="en">What is the total magnification with a 10× eyepiece and 40× objective?</span>
     <select name="magnification" required><option value="">Жауапты таңда</option><option>50×</option><option>400×</option><option>4×</option></select>
    </label>
    <label>Салыстыруда хлоропласт қай үлгіде көрінді?
     <span lang="en">Which specimen showed chloroplasts?</span>
     <select name="sample" required><option value="">Жауапты таңда</option><option value="onion">Пияздың ішкі эпидермисі</option><option value="leaf">Жасыл жапырақ</option></select>
    </label>
    <label>Кіші объективтен бастаудың себебі қандай?
     <span lang="en">Why do we start with a low-power objective?</span>
     <select name="field" required><option value="">Жауапты таңда</option><option value="narrow">Көру өрісі тар болады</option><option value="wide">Көру өрісі кең болады</option></select>
    </label>
    <div class="help-buttons"><button class="btn" type="submit">Бақылауды тексеру</button><button class="btn secondary" type="button" data-virtual-action="micro-reset">Қайта бастау</button></div>
   </form>
   <div id="microscope-feedback" role="status"></div>
   <a class="text-link" href="#lesson/cells">Жасуша тақырыбын оқу</a>
  </section>`;
 }

 function cellLab() {
  return `<section class="panel lab-activity study-lab" data-lab-activity="cell-labels">
   <h2>Өсімдік жасушасын белгіле</h2>
   <p>Әр ағылшынша атауды сызбадағы A–D бөліктерінің біріне орналастыр.</p>
   ${steps([
    ['Жасушаның төрт бөлігіне берілген қызмет сипаттамасын оқы. | Прочитай четыре подсказки о функциях частей клетки.', 'Read the four clues about the functions of the cell parts.'],
    ['Терминді сызбаға сүйреп апар. Телефонда немесе пернетақтамен алдымен терминді, кейін тиісті A–D белгісін таңда. | Перетащи термин к метке. На телефоне или клавиатуре сначала выбери термин, затем подходящую метку A–D.', 'Drag the term to its position. On a phone or with a keyboard, select a term, then select the matching label A–D.'],
    ['Барлық бөлікті белгілеп, сәйкестікті тексер. | Обозначь все части клетки и проверь соответствие.', 'Label all cell parts and check the matches.'],
   ])}
   <div class="study-part-bank" role="group" aria-label="Жасуша бөліктерінің атаулары">${Object.entries(parts).map(([id, [local, en]]) =>
    `<button type="button" draggable="true" aria-pressed="false" class="study-part" data-cell-part="${id}"><strong lang="en">${en}</strong><span>${local}</span></button>`).join('')}</div>
   <div class="study-cell-layout">
    <div class="study-cell-map" role="group" aria-label="Өсімдік жасушасының шартты сызбасы">
     <div class="study-cell-wall" aria-hidden="true"><div class="study-cell-vacuole"></div><div class="study-cell-nucleus"></div><div class="study-cell-chloroplast first"></div><div class="study-cell-chloroplast second"></div><div class="study-cell-chloroplast third"></div></div>
     ${Object.keys(assignments).map(key => `<button type="button" class="study-cell-target" data-cell-spot="${key}" aria-describedby="cell-clue-${key}">${key}</button>`).join('')}
    </div>
    <ol class="study-cell-key" type="A">${Object.entries(assignments).map(([key, part]) => `<li id="cell-clue-${key}">
     <span>${part.kk}</span><small lang="en">${part.en}</small><strong id="cell-answer-${key}" lang="en"></strong></li>`).join('')}</ol>
   </div>
   <div class="help-buttons"><button class="btn" type="button" data-virtual-action="cell-check">Бөліктерді тексеру</button>
    <button class="btn secondary" type="button" data-virtual-action="cell-reset">Орналасуын тазалау</button></div>
   <p id="cell-status" class="study-result" role="status"></p>
   <div id="cell-feedback" role="status"></div>
   <a class="text-link" href="#speaking/cells">Жасушаны ағылшынша түсіндір</a>
  </section>`;
 }

 function photoInvestigation() {
  return `<section class="study-investigation" aria-labelledby="photo-investigation-title">
   <h3 id="photo-investigation-title">Фотосинтез қарқынын өлше</h3>
   <p class="note">Бұл тәжірибеде модельдік сандар қолданылады. Көпіршік көлемі әртүрлі болуы мүмкін, сондықтан олардың саны фотосинтез қарқынының жанама көрсеткіші.</p>
   ${steps([
    ['Жарықты арттырғанда көпіршік саны қалай өзгеретінін болжа. | Предскажи, как усиление освещения изменит число пузырьков.', 'Predict how increasing light will change the number of bubbles.'],
    ['Жарық не CO₂ деңгейінің біреуін өзгерт. Су температурасы 21 °C, өсімдік және өлшеу уақыты бірдей. | Измени освещение или уровень CO₂. Температура воды 21 °C, растение и время измерения одинаковы.', 'Change light or CO₂. Keep water at 21 °C and use the same plant and measurement time.'],
    ['Әр шартта екі рет өлше. Орташа мәндер арқылы жарық пен CO₂ әсерін салыстыр. | Выполни два измерения для каждого условия. По средним сравни влияние света и CO₂.', 'Measure twice at each setting. Use the means to compare the effects of light and CO₂.'],
   ])}
   <div class="study-photo-settings">
    <label>Менің болжамым<select id="study-photo-prediction"><option value="">Болжамды таңда</option><option value="up">Жарық күшейгенде қарқын артады</option><option value="same">Қарқын өзгермейді</option><option value="down">Қарқын төмендейді</option></select></label>
    <label>Өзгертетін фактор<select id="study-photo-factor"><option value="light">Жарық қарқындылығы</option><option value="co2">CO₂ деңгейі</option></select></label>
    <label>Жарық деңгейі<select id="study-photo-light">${['low', 'medium', 'high'].map(id => `<option value="${id}">${lightLabels[id]}</option>`).join('')}</select></label>
    <label>CO₂ деңгейі<select id="study-photo-co2" disabled><option value="normal">Қалыпты</option><option value="high">Жоғары</option></select></label>
   </div>
   <div class="help-buttons"><button class="btn" type="button" data-virtual-action="photo-measure">Өлшеуді жүргізу</button><button class="btn secondary" type="button" data-virtual-action="photo-reset">Өлшеулерді тазалау</button></div>
   <p id="study-photo-status" class="study-result" role="status"></p>
   <div class="table-scroll"><table class="data-table study-photo-table">
    <caption>Модельдік бақылау · көпіршік/мин</caption>
    <thead><tr><th scope="col">Шарт</th><th scope="col">1-өлшеу</th><th scope="col">2-өлшеу</th><th scope="col">Орташа мән</th></tr></thead>
    <tbody>${Object.entries(lightLabels).map(([id, label]) => `<tr data-study-trial="${id}"><th scope="row">${label}</th><td>—</td><td>—</td><td>—</td></tr>`).join('')}</tbody>
   </table></div>
   <p class="note">Орташа мәнді есептеу үшін екі өлшеуді қосып, 2-ге бөл.</p>
   <a class="text-link" href="#speaking/photo">Нәтижені ағылшынша түсіндір</a>
  </section>`;
 }

 const baseLabPage = labPage;
 labPage = () => baseLabPage()
  .replace('<!-- study labs -->', microscope() + cellLab())
  .replace('<!-- photosynthesis investigation -->', photoInvestigation());

 let observations = {};
 let chosenPart;
 let cellPlacements = {};
 let measured = {};

 function microscopeSettings() {
  const id = $('#study-sample').value;
  return {id, sample: specimens[id], objective: Number($('#study-objective').value), focus: Number($('#study-focus').value)};
 }
 function drawMicroscope() {
  const canvas = $('#study-specimen');
  if (!canvas) return;
  const {sample, objective, focus} = microscopeSettings();
  const offset = Math.abs(sample.focus - focus);
  const visible = offset <= 8;
  $('#study-focus-value').value = focus;
  $('#study-total-magnification').textContent = 10 * objective + '×';
  $('#study-focus-state').textContent = visible
   ? objective >= 10
    ? sample.green
     ? kk('Кескін айқын. Қабырғалар мен жасыл түйіршіктер көрінеді. | Изображение чёткое. Видны стенки и зелёные структуры.')
     : kk('Кескін айқын. Қабырғалар көрінеді, жасыл түйіршіктер байқалмайды. | Изображение чёткое. Видны стенки, зелёные структуры не видны.')
    : kk('Көру өрісі кең. Ұсақ бөліктерді қарау үшін үлкейтуді арттыр. | Поле зрения широкое. Увеличь изображение, чтобы рассмотреть детали.')
   : kk('Кескін бұлдыр. Фокусты ретте. | Изображение размыто. Настрой фокус.');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const size = canvas.width;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = sample.green ? '#d7edaa' : '#f2e2ed';
  ctx.fillRect(0, 0, size, size);
  ctx.setTransform(objective / 7, 0, 0, objective / 7, size / 2, size / 2);
  canvas.style.filter = `blur(${visible ? 0 : Math.min(8, (offset - 8) * 0.18)}px)`;
  const height = sample.green ? 30 : 37;
  const width = sample.green ? 59 : 82;
  const radius = size * 7 / (2 * objective);
  const rows = Math.ceil(radius / height) + 1;
  const columns = Math.ceil(radius / width) + 1;
  for (let row = -rows; row <= rows; row++) {
   for (let col = -columns; col <= columns; col++) {
    const seed = Math.abs((col + 13) * (row + 19) * 17);
    const x = col * width + (row & 1 ? width * 0.3 : 0) - width / 2;
    const y = row * height - height / 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, width, height, 3 + seed % 4);
    else ctx.rect(x, y, width, height);
    ctx.fillStyle = sample.green ? ['#d7edaa', '#cee6a6', '#d8ebaf'][seed % 3] : ['#f3e4ee', '#ead9e8', '#f5e8ef'][seed % 3];
    ctx.strokeStyle = sample.green ? '#628342' : '#a982a5';
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
    if (sample.green) {
     ctx.fillStyle = '#397747';
     for (let i = 0; i < 8; i++) {
      const px = x + 5 + (i % 4) * (width - 11) / 4 + (seed + i * 3) % 5;
      const py = y + (i < 4 ? 5 : height - 6) + (seed + i) % 3;
      ctx.beginPath();
      ctx.ellipse(px, py, 2.1 + i % 2, 1.5, i / 2, 0, Math.PI * 2);
      ctx.fill();
     }
    } else {
     ctx.fillStyle = '#a973a2';
     ctx.beginPath();
     ctx.ellipse(x + 12 + seed % 10, y + 14 + seed % 11, 4, 3.4, 0, 0, Math.PI * 2);
     ctx.fill();
    }
   }
  }
 }

 function recordObservation() {
  const {id, sample, objective, focus} = microscopeSettings();
  if (objective < 10 || Math.abs(sample.focus - focus) > 8) {
   $('#study-observation-status').textContent = kk('Тіркеу үшін кемінде 100× үлкейтуді таңдап, фокусты нақтыла. | Для записи выбери увеличение от 100× и настрой фокус.');
   return;
  }
  observations[id] = 10 * objective;
  $('#study-observations').innerHTML = Object.entries(observations).map(([key, total]) =>
   `<li>${specimens[key].title} · ${total}× · <span>${specimens[key].green ? kk('жасыл түйіршіктер көрінді | зелёные структуры видны') : kk('жасыл түйіршіктер көрінбеді | зелёные структуры не видны')}</span></li>`).join('');
  $('#study-observation-status').textContent = kk('Үлгі бойынша бақылау тіркелді. | Наблюдение образца записано.');
 }

 function checkMicroscope(form) {
  if (Object.keys(observations).length < 2) {
   $('#microscope-feedback').textContent = kk('Алдымен екі үлгіні де бақылап, нәтижелерін тірке. | Сначала рассмотри оба образца и запиши наблюдения.');
   return;
  }
  const expected = [
   ['magnification', '400×', kk('Жалпы үлкейту | Общее увеличение'), '10 × 40 = 400.'],
   ['sample', 'leaf', kk('Хлоропласт көрінген үлгі | Образец с видимыми хлоропластами'), kk('Жасыл түйіршіктер жапырақ үлгісінде көрінді. | Зелёные структуры видны в образце листа.')],
   ['field', 'wide', kk('Кіші объективті таңдау себебі | Причина выбора малого объектива'), kk('Көру өрісі кең болғанда үлгіні табу оңай. | В широком поле зрения образец проще найти.')],
  ];
  const answers = expected.map(([key, value, question]) => labJournal.selection(form, key, question, value));
  const correct = answers.filter(answer => answer.correct).length;
  $('#microscope-feedback').innerHTML = `<div class="feedback"><strong>${correct}/3</strong>
   <ul>${expected.map(([, , , clue], i) => `<li>${answers[i].correct ? '✓ ' : '↻ '}${clue}</li>`).join('')}</ul></div>`;
  labJournal.record('microscope', correct, 3, [
   ...Object.entries(observations).map(([id, total]) => ({question: specimens[id].title, selected: total + '×', correct: null})),
   ...answers,
  ]);
 }

 function showCellPlacements() {
  document.querySelectorAll('[data-cell-part]').forEach(button => {
   button.setAttribute('aria-pressed', String(button.dataset.cellPart === chosenPart));
   button.classList.toggle('is-placed', Object.values(cellPlacements).includes(button.dataset.cellPart));
  });
  document.querySelectorAll('[data-cell-spot]').forEach(button => {
   const spot = button.dataset.cellSpot;
   const term = parts[cellPlacements[spot]];
   button.classList.toggle('is-placed', Boolean(term));
   $('#cell-answer-' + spot).textContent = term?.[1] || '';
  });
 }
 function placeCellPart(part, spot) {
  if (!Object.hasOwn(parts, part) || !Object.hasOwn(assignments, spot)) {
   $('#cell-status').textContent = kk('Алдымен жасуша бөлігінің атауын таңда. | Сначала выбери название части клетки.');
   return;
  }
  for (const key of Object.keys(cellPlacements)) {
   if (cellPlacements[key] === part) delete cellPlacements[key];
  }
  cellPlacements[spot] = part;
  chosenPart = null;
  showCellPlacements();
  $('#cell-feedback').textContent = '';
  $('#cell-status').textContent = parts[part][1] + ' → ' + spot;
 }

 function checkCellParts() {
  if (Object.keys(cellPlacements).length < Object.keys(assignments).length) {
   $('#cell-status').textContent = kk('Алдымен төрт бөлікті де белгіле. | Сначала обозначь все четыре части.');
   return;
  }
  const answers = Object.entries(assignments).map(([spot, item]) => ({
   question: spot + ' · ' + item.kk,
   selected: parts[cellPlacements[spot]][1],
   correct: cellPlacements[spot] === item.term,
  }));
  const correct = answers.filter(answer => answer.correct).length;
  $('#cell-status').textContent = '';
  $('#cell-feedback').innerHTML = `<div class="feedback"><strong>${correct}/4</strong><ul>${answers.map(answer =>
   `<li>${answer.correct ? '✓' : '↻'} ${answer.question}</li>`).join('')}</ul></div>`;
  labJournal.record('cell-labels', correct, 4, answers);
 }

 function updatePhotoSettings() {
  const light = $('#study-photo-light');
  const co2 = $('#study-photo-co2');
  const varyLight = $('#study-photo-factor').value === 'light';
  light.disabled = !varyLight;
  co2.disabled = varyLight;
  if (varyLight) co2.value = 'normal';
  else light.value = 'high';
  document.querySelectorAll('[data-study-trial]').forEach(row => {
   const level = co2.value === 'high' ? 'rich' : light.value;
   row.toggleAttribute('data-current', row.dataset.studyTrial === level);
  });
 }
 function showMeasurements() {
  document.querySelectorAll('[data-study-trial]').forEach(row => {
   const values = measured[row.dataset.studyTrial] || [];
   const [first, second, mean] = row.querySelectorAll('td');
   first.textContent = values[0] ?? '—';
   second.textContent = values[1] ?? '—';
   mean.textContent = values.length === 2 ? (values[0] + values[1]) / 2 : '—';
  });
 }
 function measurePhotosynthesis() {
  if (!$('#study-photo-prediction').value) {
   $('#study-photo-status').textContent = kk('Өлшеу алдында болжамыңды таңда. | Перед измерением выбери прогноз.');
   $('#study-photo-prediction').focus();
   return;
  }
  const level = $('#study-photo-co2').value === 'high' ? 'rich' : $('#study-photo-light').value;
  const observations = measured[level] ||= [];
  if (observations.length === 2) {
   $('#study-photo-status').textContent = kk('Бұл шартта екі өлшеу тіркелді. Келесі шартты таңда. | Для этого условия уже есть два измерения. Выбери следующее условие.');
   return;
  }
  const value = lightTrials[level][observations.length];
  observations.push(value);
  showMeasurements();
  $('#study-photo-status').textContent = lightLabels[level] + ' · ' + value + ' ' + kk('көпіршік/мин | пузырьков/мин') + '.';
 }

 const baseLabRender = render;
 render = () => {
  baseLabRender();
  if (!$('#study-specimen')) return;
  observations = {};
  chosenPart = null;
  cellPlacements = {};
  measured = {};
  for (const [key, instructions] of Object.entries(existingSteps)) {
   const heading = document.querySelector('[data-lab-activity="' + key + '"] h2');
   heading?.insertAdjacentHTML('afterend', steps(instructions));
  }
  drawMicroscope();
  updatePhotoSettings();
 };

 document.addEventListener('input', event => {
  if (event.target.id === 'study-focus') drawMicroscope();
 });
 document.addEventListener('change', event => {
  if (['study-objective', 'study-sample'].includes(event.target.id)) drawMicroscope();
  if (['study-photo-factor', 'study-photo-light', 'study-photo-co2'].includes(event.target.id)) updatePhotoSettings();
 });
 document.addEventListener('submit', event => {
  if (event.target.id !== 'microscope-quiz') return;
  event.preventDefault();
  checkMicroscope(event.target);
 });
 document.addEventListener('click', event => {
  const part = event.target.closest('[data-cell-part]');
  const target = event.target.closest('[data-cell-spot]');
  if (part) {
   chosenPart = chosenPart === part.dataset.cellPart ? null : part.dataset.cellPart;
   showCellPlacements();
   $('#cell-status').textContent = chosenPart ? kk('Енді сызбадағы әріпті таңда. | Теперь выбери букву на схеме.') : '';
  }
  if (target) placeCellPart(chosenPart, target.dataset.cellSpot);
  const button = event.target.closest('[data-virtual-action]');
  switch (button?.dataset.virtualAction) {
   case 'observe':
    recordObservation();
    break;
   case 'micro-reset':
    observations = {};
    $('#study-observations').textContent = '';
    $('#study-observation-status').textContent = '';
    $('#microscope-feedback').textContent = '';
    $('#microscope-quiz').reset();
    $('#study-sample').value = 'leaf';
    $('#study-objective').value = '4';
    $('#study-focus').value = '25';
    drawMicroscope();
    break;
   case 'cell-check':
    checkCellParts();
    break;
   case 'cell-reset':
    chosenPart = null;
    cellPlacements = {};
    $('#cell-status').textContent = '';
    $('#cell-feedback').textContent = '';
    showCellPlacements();
    break;
   case 'photo-measure':
    measurePhotosynthesis();
    break;
   case 'photo-reset':
    measured = {};
    $('#study-photo-status').textContent = '';
    $('#study-photo-prediction').value = '';
    $('#study-photo-factor').value = 'light';
    $('#study-photo-light').value = 'low';
    updatePhotoSettings();
    showMeasurements();
    break;
  }
 });

 document.addEventListener('dragstart', event => {
  const button = event.target.closest('[data-cell-part]');
  if (!button) return;
  event.dataTransfer.setData('text/plain', button.dataset.cellPart);
  event.dataTransfer.effectAllowed = 'move';
 });
 document.addEventListener('dragover', event => {
  const spot = event.target.closest('[data-cell-spot]');
  if (!spot) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
 });
 document.addEventListener('drop', event => {
  const spot = event.target.closest('[data-cell-spot]');
  if (!spot) return;
  event.preventDefault();
  placeCellPart(event.dataTransfer.getData('text/plain'), spot.dataset.cellSpot);
 });
 render();
})();
