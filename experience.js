'use strict';
lessons.push(...extraLessons, ...studyContent.extraLessons);
words.push(['adaptation','бейімделу','Белгілі ортада тіршілік етуге немесе көбеюге көмектесетін тұқымқуалайтын ерекшелік.'],['habitat','мекен ету ортасы','Ағза тіршілік ететін орта.'],['producer','продуцент','Бейорганикалық заттардан органикалық зат түзетін ағза.'],['axon','аксон','Нейрон сигналын басқа жасушаларға бағыттайтын өсінді.'],['synapse','синапс','Нейронның басқа жасушамен сигнал алмасатын байланыс аймағы.']);
words.push(...studyContent.newWords);
cases.push({id:'wildlife',tag:'MODULE 2 · БАҚЫЛАУ',title:'Қай аумақта кездесу жиірек?',desc:'Бақылау уақытын ескеріп, жануарлар туралы қорытындыны тексер.',heads:['Аумақ','Уақыт','Кездесу'],rows:[['А','2 сағат','12'],['B','1 сағат','8']],context:'Модельдік оқу деректері: екі аумақта бір жануар түрінің кездесуі тіркелді. Бір дара қайта саналуы мүмкін; ауа райы теңестірілмеген.',prompt:'Әр аумақтың сағаттық көрсеткішін есепте. Кездесу көрсеткішін популяция санымен теңестіруге бола ма? Бір шектеу және келесі бақылауға ұсыныс бер. Explain your conclusion in English.',model:'A: 12/2=6 кездесу/сағ; B: 8/1=8 кездесу/сағ. B көрсеткіші жоғары. Бірақ бұл дара жануар саны емес: қайталап санау мен ауа райы ықпал етуі мүмкін. Уақыт, әдіс және жағдайды теңестіріп, бақылауды қайталау керек.'},{id:'recall',tag:'MODULE 3 · ОҚУ ӘДІСІ',title:'Қай әдісті таңдаймыз?',desc:'Орташа баллды салыстырып, дәлелдің шегін түсіндір.',heads:['Әдіс','Орташа балл / 10','Қатысушы'],rows:[['Қайта оқу','6','10'],['Еске түсіру','8','10']],context:'Модельдік деректер. Әртүрлі екі топ бірдей уақыт оқып, бір күннен кейін тексерілді. Топтардың бастапқы білімі өлшенбеген.',prompt:'Айырманы есепте. Бірден әдіс себеп болды дей аламыз ба? Әділ зерттеуге екі өзгеріс ұсын. Use: The average was … However, …',model:'Орташа айырма 2 балл. Бастапқы білім мен топ құрамының әсерін ажырату мүмкін емес. Бастапқы тексеру, кездейсоқ бөлу немесе реті теңестірілген салыстыру және көбірек қайталау қажет.'},{id:'peas',tag:'MODULE 1 · ЫҚТИМАЛДЫҚ',title:'Күтілім мен бақылау',desc:'Мендель моделін нақты санмен шатастырма.',heads:['Нәтиже','Доминантты фенотип','Рецессивті фенотип'],rows:[['80 ұрпақ үшін 3:1 күтілім','60','20'],['Модельдік бақылау','57','23']],context:'Толық доминанттылық бар бір генді Aa × Aa оқу моделі. 80 ұрпақтың шартты нәтижесі берілген; бұл шынайы жүргізілген тәжірибе емес.',prompt:'Күтілімнен айырманы тап. Аздаған ауытқу модельді бірден жоққа шығара ма? Қандай қосымша дерек сұрар едің? Explain probability versus certainty.',model:'Доминантты фенотип күтілімнен 3 аз, рецессивті 3 көп. Ықтималдық нақты санға кепілдік бермейді. Қосымша тәуелсіз қайталаулар мен іріктеме көлемі қажет; бұл кесте өздігінен статистикалық сәйкестікті дәлелдемейді.'});
menu.splice(3,0,['lab','spark','Интерактивті зертхана']);
let hdGraphicId=0;
function bioObject(type){const uid='hd'+(++hdGraphicId);const brain=type==='brain',plant=type==='plant';
const shape=brain?`<path d="M176 66c-19-20-48-16-60 5-30-3-49 19-43 43-25 15-30 46-10 65-10 30 13 54 40 52 12 24 43 31 66 12l16-8 19 15 24-5 7-32c29 0 47-24 38-47 24-23 16-53-6-65 1-26-23-44-46-36-15-21-39-19-45 1z" fill="url(#${uid}surface)" stroke="#cb8aab" stroke-width="2"/><path d="M177 69c-9 30 10 41 0 62-13 29 8 50-1 75m-58-127c-8 18 14 27 6 42-7 14-30 9-31 29s21 24 9 43m39-112c26 3 9 30 18 44m-35 10c22-8 38 10 26 24s-33 22-16 43m-53-40c14-5 29 3 25 17m9 35c19-17 41 7 30 18m62-147c-15 17-3 31 9 33s31-9 37 10m-59 0c-14 12-2 30 14 28s26 8 18 24m-31-10c-14 4-21 17-10 29m34-5c12-10 30-6 34 7m-39 17c-21-5-30 9-24 25m-121-91c13-11 24 0 23 13m118-64c17 0 27 11 20 24" fill="none" stroke="#9b526f" stroke-width="7" stroke-linecap="round"/><path d="M177 69c-9 30 10 41 0 62m-59-52c-8 18 14 27 6 42m74-41c-15 17-3 31 9 33m-83 22c22-8 38 10 26 24m46 1c-14 4-21 17-10 29" fill="none" stroke="#ffd3df" stroke-width="3" stroke-linecap="round"/><ellipse cx="224" cy="224" rx="28" ry="23" fill="#cb8baf" stroke="#9d638c" stroke-width="2"/><path d="m207 211 32 8m-34 2 35 7m-30 3 24 5" stroke="#a56589" stroke-width="2"/><path d="m202 244 1 27 18 6 6-29" fill="#c48b9e"/>`:plant?`<path d="M180 258c3-65 1-125 14-191" fill="none" stroke="#126e56" stroke-width="9"/><path d="M183 218C102 208 75 154 88 115c63 2 104 44 95 103zM185 168C179 92 231 51 291 65c1 61-48 109-106 103zM190 121c-57-10-80-49-63-84 51 6 77 40 63 84z" fill="url(#${uid}surface)" stroke="#399273" stroke-width="2"/><g fill="none" stroke="#c6efb2" stroke-width="2" opacity=".85"><path d="M96 127q43 31 85 86m12-53q33-52 87-86M135 47q24 32 54 67M120 150l-17 8m36 9-23 9m41 11-28 5m90-67 0-25m17 8 2-23m-34 62 0-23m-43-43-22-5"/></g><path d="M141 242h83l-13 50h-57z" fill="url(#${uid}pot)"/><ellipse cx="182" cy="242" rx="42" ry="9" fill="#a86d47"/><ellipse cx="182" cy="240" rx="34" ry="6" fill="#624739"/><path d="M181 241v-11" stroke="#267c53" stroke-width="8"/>`:`<path d="M43 186c38-53 96-77 160-60l37-29-1 43c25 7 39 26 59 31l27 7-32 11-23-3c-37 37-103 42-148 11l-48 31 10-41z" fill="url(#${uid}surface)" stroke="#458aa0" stroke-width="2"/><path d="m154 131 23-50 27 44" fill="#378ba8"/><path d="M129 187c42 17 91 15 129-9-30 33-77 46-129 9" fill="#daf2ed" opacity=".9"/><path d="m176 194 23 43 21-40" fill="#3f91ac"/><path d="m67 172-30-16 9 27-21 16 45-4" fill="#60b4c2"/><path d="M249 165q11 7 20 2" stroke="#276078" stroke-width="2" fill="none"/><circle cx="254" cy="157" r="4" fill="#153e54"/><circle cx="255" cy="156" r="1.3" fill="#fff"/><path d="M90 163c35-29 89-34 126-20" fill="none" stroke="#bce8e9" stroke-width="4" stroke-linecap="round" opacity=".75"/>`;
return `<svg viewBox="0 0 360 320" role="img" aria-label="${brain?'Адам миының шартты көркем иллюстрациясы':plant?'Өсімдіктің векторлық иллюстрациясы':'Дельфиннің векторлық иллюстрациясы'}"><defs><linearGradient id="${uid}surface" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="${brain?'#ffd4df':plant?'#c6ed8e':'#b9eced'}"/><stop offset=".45" stop-color="${brain?'#e6a0bd':plant?'#67c88d':'#6cbfce'}"/><stop offset="1" stop-color="${brain?'#a96399':plant?'#1f8870':'#2f769d'}"/></linearGradient><linearGradient id="${uid}pot"><stop stop-color="#d8a779"/><stop offset=".5" stop-color="#f0c49a"/><stop offset="1" stop-color="#ae714c"/></linearGradient><filter id="${uid}shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="12" stdDeviation="9" flood-color="#001523" flood-opacity=".2"/></filter></defs><g filter="url(#${uid}shadow)">${shape}</g></svg>`;}
function scienceStage(){return `<div class="science-stage"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><span class="star star-a">✦</span><span class="star star-b">✧</span><div class="bio-object central">${bioObject('brain')}<span>HUMAN BRAIN</span></div><div class="bio-object botanical">${bioObject('plant')}<span>PLANT LIFE</span></div><div class="bio-object animal">${bioObject('animal')}<span>ANIMAL WORLD</span></div><span class="stage-chip">Science comes alive</span><span class="stage-note">Авторлық шартты иллюстрациялар</span></div>`;}
const originalArt=art;
art=function(type,hero=false){const group=lessons.find(l=>l.id===type)?.group;if(group)return bioObject(group==='genetics'?'plant':group==='brain'?'brain':'animal');return originalArt(type,hero);};
const oldHome=home;
home=function(){return oldHome().replace(`<div class="hero-art">${art('plant',true)}</div>`,scienceStage()).replace('Жаңа білімге кішкентай қызығушылықтан бастайық.','Зертте, тәжірибе жаса, ғылыми ойыңды ағылшынша жеткіз.').replace('<section><div class="section-heading">',`<div class="discovery-strip"><a href="#lessons"><strong>${lessons.length} сабақ</strong><span>Үш модуль және қосымша оқу</span></a><a href="#lab"><strong>3 интерактив</strong><span>Генетика · бақылау · терминдер</span></a><a href="#cases"><strong>${cases.length} өмірлік кейс</strong><span>Дерекпен дәлелді шешім</span></a></div><a class="lab-invite" href="#lab"><span>ТӘЖІРИБЕГЕ ДАЙЫНСЫҢ БА?</span><h2>Ғалым сияқты ойлап көр</h2><p>Аллельдерді таңда. Бақылауды салыстыр. Терминдерді сәйкестендір.</p><b>Интерактивті зертханаға кіру</b></a><section><div class="section-heading">`);};
const oldLesson=lesson;
lesson=function(id){const l=lessons.find(x=>x.id===id);let h=oldLesson(id);if(l&&lessonTab==='read')h+=`<section class="panel extension"><span class="tag">ТЕРЕҢІРЕК ОЙЛАН</span><h2>Ғылыми пікіріңді құрастыр</h2><div class="extension-grid"><div><h3>Understand</h3><p>Мәтіннен екі негізгі терминді тап. Олардың байланысын қазақша немесе сызбамен түсіндір.</p></div><div><h3>Explain</h3><p lang="en">My main claim is … The evidence is … This suggests … However, …</p></div><div><h3>Apply</h3><p>Мәтіндегі модель өмірдегі жағдайды толық түсіндіре ала ма? Бір шектеу мен тексерілетін сұрақ ұсын.</p></div></div><details><summary>Екі мұғалімге арналған сабақ қадамы</summary><p>Биолог: ұғымды нақтылап, модельдің қолданылу шегін тексереді. Ағылшын тілі мұғалімі: екі термин және because/however арқылы жауап құруға көмектеседі. Оқушы ауызша, жазбаша немесе сызбамен жауап беріп, қысқа ағылшынша түсіндірме қосады.</p></details></section>`;return h;};
function labPage() {
 const heading = title('Интерактивті зертхана', 'Тапсырманы таңда, деректі талда және жауабыңды тексер. Тексерілген жұмысты мұғалімге файлмен тапсыра аласың.');
 return `${heading}${labJournal.navigation()}
 <div class="lab-activities">
  <section class="panel lab-activity" data-lab-activity="punnett">
   <h2>Аллельдерді біріктір</h2>
   <p>Екі ата-ананың генотипін таңда. Тордағы төрт ықтимал үйлесімді қара.</p>
   <div class="parent-fields">
    <label>1-ата-ана<select id="parent-a"><option>AA</option><option selected>Aa</option><option>aa</option></select></label>
    <label>2-ата-ана<select id="parent-b"><option>AA</option><option selected>Aa</option><option>aa</option></select></label>
   </div>
   <div id="punnett-result" aria-live="polite"></div>
   <p class="note">Бұл модельде A аллелі толық доминантты. Тор ұрпақтың ықтимал генотиптерін көрсетеді.</p>
   <form class="lab-plus-form" id="punnett-check">
    <label>Рецессивті белгі қандай ықтималдықпен көрінеді?
     <select name="chance" required>
      <option value="">Жауапты таңда</option>
      ${[0,25,50,75,100].map(chance=>`<option value="${chance}">${chance}%</option>`).join('')}
     </select>
    </label>
    <button class="btn" type="submit">Ықтималдықты тексеру</button>
   </form>
   <div id="punnett-feedback" aria-live="polite"></div>
  </section>
  <section class="panel lab-activity" data-lab-activity="rate">
   <h2>Бақылауды әділ салыстыр</h2>
   <p>А аумағында 12 кездесу тіркелді. B аумағында 1 сағатта 8 кездесу болды. А аумағындағы бақылау уақытын өзгертіп, бір сағатқа шаққандағы деректі салыстыр.</p>
   <label class="field-label" for="hours">А аумағындағы бақылау · <output id="hours-label" for="hours">2</output> сағат</label>
   <input id="hours" type="range" min="1" max="6" step="0.5" value="2">
   <div class="rate-bars" id="rate-bars"></div>
   <form class="lab-plus-form" id="rate-check">
    <label>Бір сағатқа шаққандағы көрсеткішті салыстыр
     <select name="comparison" required>
      <option value="">Жауапты таңда</option>
      <option value="a">А көрсеткіші жоғары</option>
      <option value="b">B көрсеткіші жоғары</option>
      <option value="same">Көрсеткіштер тең</option>
     </select>
    </label>
    <button class="btn" type="submit">Салыстыруды тексеру</button>
   </form>
   <div id="rate-feedback" aria-live="polite"></div>
   <p class="note">Уақытты өзгерту — математикалық оқу моделі. Бір жануар бірнеше рет тіркелуі мүмкін.</p>
  </section>
  <section class="panel lab-activity match-panel" data-lab-activity="terms">
   <h2>Терминді сәйкестендір</h2>
   <p>Алдымен ағылшынша сөзді, кейін оның қазақша мағынасын таңда. Төрт жұпты құрастыр.</p>
   <div id="match-game"></div>
   <p id="match-status" role="status">Алдымен ағылшынша терминді таңда.</p>
   <button class="btn secondary" type="button" data-action="match-reset">Қайта бастау</button>
  </section>
  <!-- supplementary lab activities -->
  <!-- study labs -->
 </div>
 <details class="panel resource-panel lab-resources">
  <summary>3D модель және ғылыми ресурстар</summary>
  <a href="https://www.neuroanatomy.ca/3D/limbicPG.html" target="_blank" rel="noopener noreferrer">Лимбиялық жүйе · 3D модель</a>
  <a href="https://www.genome.gov/genetics-glossary" target="_blank" rel="noopener noreferrer">NHGRI · Генетикалық терминдер</a>
  <a href="https://www.ninds.nih.gov/health-information/public-education/brain-basics" target="_blank" rel="noopener noreferrer">NINDS · Brain Basics</a>
 </details>`;
}

let selectedTerm = null;
const matched = new Set();
const pairs = [['gene','ген'],['memory','жад'],['neuron','нейрон'],['habitat','мекен ету ортасы']];

function drawMatch(focusSelector) {
 const el = $('#match-game');
 if (!el) return;
 el.innerHTML = `<div class="match-columns"><div>${pairs.map(([term], index) => `<button type="button" class="match-btn ${selectedTerm===index?'selected':''}" data-action="match-en" data-index="${index}" aria-pressed="${selectedTerm===index}" ${matched.has(index)?'disabled':''}>${term} ${matched.has(index)?'✓':''}</button>`).join('')}</div><div>${[2,0,3,1].map(index => `<button type="button" class="match-btn" data-action="match-kk" data-index="${index}" ${matched.has(index)?'disabled':''}>${pairs[index][1]} ${matched.has(index)?'✓':''}</button>`).join('')}</div></div>`;
 if (focusSelector) el.querySelector(focusSelector)?.focus();
}

const formatLabNumber = value => value.toLocaleString('kk-KZ', {maximumFractionDigits: 1});

function drawRate() {
 const chart = $('#rate-bars');
 if (!chart) return;
 const hours = Number($('#hours').value);
 const rate = 12 / hours;
 $('#hours-label').textContent = formatLabNumber(hours);
 chart.innerHTML = `<div><span>A · ${formatLabNumber(rate)}/сағ</span><i style="width:${rate/12*100}%"></i></div><div><span>B · 8/сағ</span><i style="width:${8/12*100}%"></i></div>`;
}

function punnettModel(first, second) {
 const cells = [...first].flatMap(a => [...second].map(b => [a, b].sort().join('')));
 const recessive = cells.filter(cell => cell === 'aa').length;
 return {cells, recessive, probability: recessive * 25};
}

function drawPunnett() {
 const table = $('#punnett-result');
 if (!table) return;
 const first = $('#parent-a').value;
 const second = $('#parent-b').value;
 const {cells} = punnettModel(first, second);
 table.innerHTML = `<table class="data-table punnett"><caption>${first} × ${second} · Ықтимал генотиптер</caption><thead><tr><th scope="col">Аллель</th>${[...second].map(allele => `<th scope="col">${allele}</th>`).join('')}</tr></thead><tbody>${[...first].map((allele, index) => `<tr><th scope="row">${allele}</th>${cells.slice(index*2,index*2+2).map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function checkComparison(hours) {
 const rate = 12 / hours;
 return rate === 8 ? 'same' : rate > 8 ? 'a' : 'b';
}

document.addEventListener('submit', event => {
 const form = event.target;
 if (form.id === 'punnett-check') {
  event.preventDefault();
  const first = $('#parent-a').value;
  const second = $('#parent-b').value;
  const {recessive, probability} = punnettModel(first, second);
  const answer = labJournal.selection(form, 'chance', 'Рецессивті белгінің ықтималдығы', String(probability));
  $('#punnett-feedback').innerHTML = `<div class="feedback"><strong>${answer.correct?'Дұрыс есептедің!':'Торды қайта қарап көр'}</strong><p>${recessive}/4 · ${probability}%</p><p>Рецессивті белгі aa генотипінде көрінеді. Ықтималдықты табу үшін aa ұяшықтарын санаймыз.</p></div>`;
  labJournal.record('punnett', Number(answer.correct), 1, [
   {question:'Ата-ананың генотиптері',selected:first+' × '+second,correct:null},
   answer,
  ]);
 }
 if (form.id === 'rate-check') {
  event.preventDefault();
  const hours = Number($('#hours').value);
  const answer = labJournal.selection(form, 'comparison', 'Сағаттық көрсеткіштерді салыстыру', checkComparison(hours));
  const rate = 12 / hours;
  const relation = Math.round(rate * 10) / 10 === rate ? '=' : '≈';
  $('#rate-feedback').innerHTML = `<div class="feedback"><strong>${answer.correct?'Дұрыс салыстырдың!':'Кездесу санын уақытқа бөліп көр'}</strong><p>A · 12 ÷ ${formatLabNumber(hours)} ${relation} ${formatLabNumber(rate)}/сағ. B · 8 ÷ 1 = 8/сағ.</p><p>Әділ салыстыру үшін екі нәтижені бір сағатқа шақтап есептейміз.</p></div>`;
  labJournal.record('rate', Number(answer.correct), 1, [
   {question:'А аумағындағы бақылау ұзақтығы',selected:formatLabNumber(hours)+' сағат',correct:null},
   answer,
  ]);
 }
});

document.addEventListener('change', event => {
 if (event.target.id === 'parent-a' || event.target.id === 'parent-b') {
  drawPunnett();
  $('#punnett-check').reset();
  $('#punnett-feedback').innerHTML = '';
 }
});

document.addEventListener('input', event => {
 if (event.target.id === 'hours') {
  drawRate();
  $('#rate-check').reset();
  $('#rate-feedback').innerHTML = '';
 }
});

const baseRender=render;
render=function(){baseRender();if(location.hash.split('/')[0]==='#lab'){$('#main').innerHTML=labPage();$('#breadcrumb').textContent='Оқу кеңістігі / Интерактивті зертхана';document.title='Интерактивті зертхана · BioEnglish Tandem';drawPunnett();drawRate();drawMatch();labJournal.refresh();}document.querySelectorAll('.stat strong').forEach(el=>{if(el.textContent.endsWith('/3'))el.textContent=state.completed.length+'/'+lessons.length;if(el.textContent.endsWith('/2'))el.textContent=Object.keys(state.responses).length+'/'+cases.length;});};
const motionButton=document.createElement('button');motionButton.className='icon-btn motion-toggle';motionButton.dataset.action='motion';motionButton.setAttribute('aria-label','Анимацияны өшіру немесе қосу');document.querySelector('.top-actions').prepend(motionButton);
function applyMotion(){const system=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const paused=state.motionPaused??system;document.body.classList.toggle('motion-paused',paused);motionButton.innerHTML=paused?'<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="m6 3 10 7-10 7z" fill="currentColor"/></svg>':'<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 3h3v14H5zm7 0h3v14h-3z" fill="currentColor"/></svg>';motionButton.setAttribute('aria-pressed',String(paused));motionButton.title=paused?'Анимацияны қосу':'Анимацияны тоқтату';}
document.addEventListener('click', event => {
 const button = event.target.closest('[data-action]');
 if (!button) return;
 const action = button.dataset.action;
 if (action === 'motion') {
  state.motionPaused = !document.body.classList.contains('motion-paused');
  applyMotion();
  save();
 }
 if (action === 'match-en') {
  selectedTerm = Number(button.dataset.index);
  drawMatch('[data-action="match-kk"]:not(:disabled)');
  $('#match-status').textContent = 'Енді қазақша мағынасын таңда.';
 }
 if (action === 'match-kk') {
  if (selectedTerm === null) {
   $('#match-status').textContent = 'Алдымен ағылшынша сөзді таңда.';
   $('#match-game').querySelector('[data-action="match-en"]:not(:disabled)')?.focus();
   return;
  }
  const correct = Number(button.dataset.index) === selectedTerm;
  if (correct) matched.add(selectedTerm);
  selectedTerm = null;
  drawMatch('[data-action="match-en"]:not(:disabled)');
  const complete = matched.size === pairs.length;
  $('#match-status').textContent = complete
   ? 'Төрт жұп та дұрыс! Терминдерді сөйлемде қолданып көр.'
   : correct ? 'Дұрыс! Келесі жұпты таңда.' : 'Қайта ойланып көр. Сөздіктен қолдау алуға болады.';
  if (complete) {
   labJournal.record('terms', pairs.length, pairs.length, pairs.map(([term, meaning]) => ({
    question: term, selected: meaning, correct: true,
   })));
   document.querySelector('[data-action="match-reset"]')?.focus();
  }
 }
 if (action === 'match-reset') {
  matched.clear();
  selectedTerm = null;
  drawMatch('[data-action="match-en"]');
  $('#match-status').textContent = 'Алдымен ағылшынша терминді таңда.';
 }
});
applyMotion();render();
