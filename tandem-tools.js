'use strict';
(function(){
 const storageKey='bioenglish-workspace-v1';let workspace={version:1,student:'',drafts:{},preferences:{},records:[],submissions:[]};
 try{const saved=JSON.parse(localStorage.getItem(storageKey));if(saved&&saved.version===1&&Array.isArray(saved.records))workspace={...workspace,...saved};}catch{}
 workspace.submissions=Array.isArray(workspace.submissions)
  ? workspace.submissions.map(submissionFiles.normalize).filter(Boolean)
  : [];
 const stageName=s=>s==='baseline'?'Бастапқы жұмыс':'Қорытынды жұмыс';
 const levels={independent:'Дербес орындау',vocabulary:'Сөздікпен орындау',guided:'Қадамдық нұсқаулықпен орындау'};
 const supportNames={concept:'Ұғымды түсінбедім',language:'Ағылшынша айту қиын',data:'Деректі талдау қиын'};
 const dimensions=[{key:'science',title:'Ғылыми түсіну · биология мұғалімі',criteria:['Ұғымды дұрыс түсіндіру','Себеп-салдарды байланыстыру','Жаңа жағдайға болжам жасау']},{key:'english',title:'Ағылшынша түсіндіру · ағылшын тілі мұғалімі',criteria:['Терминдерді орынды қолдану','Ойды байланыстыру','Мағынаны түсінікті жеткізу']},{key:'functional',title:'Функционалдық қолдану · екі мұғалім',criteria:['Нақты деректі пайдалану','Шешімді негіздеу','Шектеу мен тексеруді ұсыну']}];
 const fields=[['claim','Менің шешімім','Мен … ұсынамын.'],['evidence','Деректегі дәлел','Нақты сан, салыстыру немесе бақылау жаз.'],['reason','Ғылыми түсіндірме','Бұл … себебінен болады.'],['limitation','Шектеу және келесі тексеру','Бір шектеу мен қосымша тексеруді ұсын.'],['english','English conclusion','The data show … I suggest … because … However, …'],['reflection','Мен не үйрендім?','Не өзгерді? Нені әлі үйренуім керек?']];
 const emptyRubric=()=>Object.fromEntries(dimensions.map(d=>[d.key,[null,null,null]]));
 function persist(){try{localStorage.setItem(storageKey,JSON.stringify(workspace));return true;}catch{toast('Жұмысты сақтау мүмкін болмады. Мәтінді көшіріп ал немесе файлға шығар.');return false;}}
 function task(key){const [kind,id]=key.split('/');return (kind==='lesson'?lessons:cases).find(item=>item.id===id);}
 function preference(key){return workspace.preferences[key]??={level:'independent',supports:[]};}
 function score(record,key){const values=record?.rubric?.[key];return Array.isArray(values)&&values.length===3&&values.every(v=>Number.isInteger(v)&&v>=0&&v<=2)?values.reduce((a,b)=>a+b,0):null;}
 const points=value=>value===null?'НД':value+'/6';
 function supportPanel(key){const p=preference(key);return `<section class="panel tandem-support"><span class="tag">САҒАН ЛАЙЫҚ ҚОЛДАУ</span><h2>Маған қолдау керек</h2><p>Қиындығыңды таңда. Қолдау сұрау бағаңды автоматты түрде төмендетпейді.</p><div class="support-options">${Object.entries(supportNames).map(([kind,label])=>`<button type="button" class="btn secondary" data-work="help" data-task="${esc(key)}" data-kind="${kind}" aria-controls="support-content-${key.replace('/','-')}">${label}</button>`).join('')}</div><div id="support-content-${key.replace('/','-')}" class="support-content" aria-live="polite"></div><h3>Тапсырманы орындау жолын таңда</h3><p class="note">Мақсат ортақ: дерекпен негізделген шешім ұсыну. Қолдау көлемін өзің өзгерте аласың.</p><div class="support-levels" role="group" aria-label="Қолдау нұсқасы">${Object.entries(levels).map(([level,label])=>`<button type="button" data-work="level" data-task="${esc(key)}" data-level="${level}" aria-pressed="${p.level===level}">${label}</button>`).join('')}</div><div class="level-guidance">${levelGuidance(key)}</div></section>`;}
 function levelGuidance(key){const pref=preference(key),item=task(key);if(pref.level==='independent')return '<p><strong>Дербес қадам:</strong> шартты оқып, шешіміңді дәлелмен түсіндір. Соңында бір шектеу мен ағылшынша қорытынды қос.</p>';if(pref.level==='vocabulary'){const terms=item?.terms||['evidence','compare','limitation','because'];return `<p><strong>Сөздік тірегі:</strong> сөздердің мағынасын қарап, жауабыңда кемінде екеуін қолдан.</p><div class="word-list">${words.filter(w=>terms.includes(w[0])).map(wordCard).join('')}</div>`;}return '<ol class="guided-steps"><li>Сұрақ нені анықтауды сұрайды?</li><li>Екі маңызды деректі немесе ғылыми ұғымды белгіле.</li><li>Деректерді салыстыр немесе байланысты түсіндір.</li><li>Шешіміңді ұсын және себебін ата.</li><li>Бір шектеу мен келесі тексеруді қос.</li><li lang="en">Complete: I suggest … because … However, …</li></ol>';}
 function evidenceForm(key){const draft=workspace.drafts[key]||{},item=task(key);const assigned=window.bioEnglishClassroom?.student;const stage=draft.stage??(item?.steps?'final':'baseline');return `<section class="panel tandem-composer"><span class="tag">ДӘЛЕЛМЕН ЖАУАП БЕР</span><h2>Ойыңды реттеп жаз</h2><p class="note">Жеке мәлімет жазба. Мысалы, оқушы коды ретінде O01 қолдан. ${assigned ? 'Сақталған жұмыс мұғалімнің сынып журналына жіберіледі. Черновик осы браузерде қалады.' : 'Черновик пен сақталған жұмыстар осы браузерде қалады.'}</p><details ${item?.steps||Object.values(draft).some(v=>v)?'open':''}><summary>Жауап парағын ашу</summary><form class="evidence-form" data-task="${esc(key)}"><div class="form-pair"><label>Оқушы коды<input name="student" required pattern="[A-Za-z0-9_\\-]{1,12}" maxlength="12" placeholder="O01" value="${esc(assigned||draft.student||workspace.student)}" ${assigned?'readonly':''} autocomplete="off"></label><label>Жұмыс кезеңі<select name="stage"><option value="baseline" ${stage!=='final'?'selected':''}>Бастапқы жұмыс</option><option value="final" ${stage==='final'?'selected':''}>Қорытынды жұмыс</option></select></label></div><p class="note">Бір кодты және бір тапсырманы екі кезеңде де қолдан. Әр сақтау жаңа нұсқа жасайды; бұрынғы жұмыстар өшпейді.</p>${fields.map(([name,label,placeholder])=>`<label>${label}<textarea name="${name}" ${name==='claim'?'required':''} maxlength="6000" ${name==='english'?'lang="en"':''} placeholder="${esc(placeholder)}">${esc(draft[name]||'')}</textarea></label>`).join('')}<fieldset class="support-checks"><legend>Осы жұмыста пайдаланған қолдау</legend>${Object.entries(supportNames).map(([kind,label])=>`<label><input type="checkbox" name="usedSupport" value="${kind}" ${(draft.supports||[]).includes(kind)?'checked':''}>${label}</label>`).join('')}</fieldset><p class="note">Қолдау түрлері жұмысқа тіркеледі. Қорытынды жұмыста қолданылған көмекті мұғаліммен бірге нақты белгіле.</p><div class="help-buttons"><button class="btn" type="submit">Портфолиоға сақтау</button><a class="btn secondary" href="#portfolio">Портфолионы ашу</a></div><div class="save-status" role="status"></div></form></details></section>`;}
 function helpContent(key,kind){const item=task(key);if(kind==='concept')return `<h3>Ұғымдық қолдау</h3><p>${esc(item?.kk||'Дерек — қорытындыны негіздейтін ақпарат. Салыстыру үшін өлшем бірлігі мен бақылау шарттарын ескер. Бір жағдайдағы нәтиже барлық жағдайға дәлел болмайды.')}</p><p>Биологпен бірге негізгі байланысты сызбамен түсіндіріп көр.</p>`;if(kind==='language')return '<h3>Ағылшынша сөйлем тіректері</h3><p lang="en">The data show …<br>I suggest … because …<br>Compared with …<br>However, these results are limited to …<br>We could test …</p><p>Алдымен ойыңды өзіңе ыңғайлы тілде ретте, содан кейін ағылшынша қысқа қорытынды құрастыр.</p>';return '<h3>Деректі талдау сұрақтары</h3><ol><li>Кесте немесе мәтін нені көрсетеді?</li><li>Өлшем бірлігі мен уақыт аралығы бірдей ме?</li><li>Қай екі мәнді салыстыра аласың?</li><li>Айырма неше бірлік немесе пайыздық тармақ?</li><li>Осы дерек қандай қорытындыға жеткіліксіз?</li></ol>';}
 function renderTools(key){return `<div class="tandem-tools" data-task="${esc(key)}">${supportPanel(key)}${evidenceForm(key)}</div>`;}
 const previousLesson=lesson;lesson=function(id){const html=previousLesson(id);return html+(lessonTab==='read'&&task('lesson/'+id)?renderTools('lesson/'+id):'');};
 const previousCase = casePage;
 casePage = function(id) {
  const item = task('case/' + id);
  const html = previousCase(id);
  if (!item) return html;
  const finished = workspace.records.some(record => record.task === 'case/' + id
   && record.student === workspace.student && record.stage === 'final');
  const model = item.steps && !finished ? '' : `<button class="btn secondary" data-action="case-model" data-id="${esc(id)}">Жауабымды салыстыру</button>`;
  const panel = `${item.steps ? rubricPreview() : ''}
   <div class="help-buttons">${model}<button class="btn secondary" data-action="print">Басып шығару</button></div>`;
  return html.replace(/<label class="field-label" for="case-answer">[\s\S]*?(?=<div id="case-feedback")/, panel)
   + renderTools('case/' + id);
 };
 const previousTeacher=teacher;teacher=function(){return previousTeacher()+`<section class="panel teamwork-entry"><h2>Ортақ бағалау және портфолио</h2><p>Екі мұғалім жазбаша жауапты бес дескриптор бойынша бағалап, 10 балдық нәтижені портфолиодан қарайды.</p><div class="help-buttons"><a href="#assessment" class="btn">Ортақ бағалауды ашу</a><a href="#portfolio" class="btn secondary">Оқушы портфолиосы</a></div></section>`;};
 menu.push(['portfolio','book','Портфолио'],['assessment','teacher','Ортақ бағалау']);
 function localNote(){return '<div class="help-box"><strong>Осы құрылғыдағы жұмыс кеңістігі</strong><p>Бұл бөлімде браузерде сақталған және файлмен қосылған жұмыстар көрсетіледі. Сыныпқа қосылған оқушылардың әрекеттері автоматты журналда көрінеді.</p></div>';}
 let filterCode='';
 function filterForm(records=workspace.records){const codes=[...new Set(records.map(r=>r.student))].sort();return `<form id="portfolio-filter" class="portfolio-filter"><label>Оқушы бойынша сүзгі<select name="student"><option value="">Барлық кодтар</option>${codes.map(code=>`<option value="${esc(code)}" ${filterCode===code?'selected':''}>${esc(code)}</option>`).join('')}</select></label><button class="btn secondary">Көрсету</button></form>`;}
 const formattedDate = date => new Date(date).toLocaleString('kk-KZ');
 const diagnosticAttempts = () => state.attempts.filter(item => item.name === submissionFiles.diagnosticName);
 const savedCases = () => Object.entries(state.responses).filter(([,value]) => typeof value?.text === 'string' && value.text.trim());
 const caseTitle = id => task('case/' + id)?.title || id;
 const meetsFilter = record => !filterCode || record.student === filterCode;

 function studentSubmissionPanel(studentCode=workspace.student) {
  const assigned = window.bioEnglishClassroom?.student;
  const attempts = diagnosticAttempts();
  const priorCases = savedCases();
  const hasPortfolio = workspace.records.some(record => record.student === workspace.student);
  const inLab = location.hash.split('/')[0] === '#lab';
  const inCase = location.hash.startsWith('#case/');
  const choices = [
   ...labJournal.results().map(result => `<label><input type="checkbox" name="lab" value="${esc(result.task)}" ${!assigned&&inLab?'checked':''}><span>${esc(labJournal.activityTitle(result.task))} · ${result.correct}/${result.total} · ${esc(formattedDate(result.date))}${result.answers.length?'':' · Бұрынғы жалпы ұпай'}</span></label>`),
   ...attempts.map((attempt,index) => `<label><input type="checkbox" name="diagnostic" value="${index}" ${!assigned&&!inLab&&!inCase&&index===attempts.length-1?'checked':''}><span>Диагностика · ${esc(formattedDate(attempt.date))} · ${esc(attempt.result)}${attempt.answers?'':' · Бұрынғы жалпы ұпай'}</span></label>`).reverse(),
   ...priorCases.map(([id,value]) => `<label><input type="checkbox" name="case" value="${esc(id)}"><span>${esc(caseTitle(id))} · ${esc(formattedDate(value.date))}</span></label>`),
   ...(assigned
    ? workspace.records.filter(validRecord).slice().reverse().map(record => `<label><input type="checkbox" name="written" value="${esc(record.id)}"><span>${esc(task(record.task)?.title || record.task)} · ${stageName(record.stage)} · ${esc(formattedDate(record.date))} · ${esc(record.student)}</span></label>`)
    : workspace.records.length ? [`<label><input type="checkbox" name="portfolio" ${!inLab&&hasPortfolio?'checked':''}><span>Осы кодпен портфолиода сақталған жазбаша жұмыстар</span></label>`] : []),
  ];
  return `<section class="panel classwork-panel" id="student-submission">
   <h2>Жұмысты мұғалімге тапсыру</h2>
   <p>${assigned ? 'Осы браузерде сақталған өз жұмысыңды таңда. Оны қайта орындамай сынып журналына жібере аласың.' : 'Сынып журналына жіберу үшін мұғалім берген жеке сілтемені осы браузерде аш. Жұмысты файл ретінде де тапсыра аласың.'}</p>
   ${choices.length ? `<form id="student-submission-form" class="classwork-form">
    <label for="submission-student">Мұғалім берген оқушы коды</label>
    <input id="submission-student" name="student" required maxlength="12" autocomplete="off" placeholder="O01" value="${esc(assigned || studentCode)}" ${assigned?'readonly':''}>
    <fieldset class="support-checks"><legend>Тапсыратын жұмыс</legend>${choices.join('')}</fieldset>
    <div class="help-buttons">
     ${assigned?'<button class="btn" type="submit" value="journal">Журналға жіберу</button>':''}
     <button class="btn${assigned?' secondary':''}" type="submit" value="file">Мұғалімге арналған файлды жүктеу</button>
    </div>
    <p class="note">Жауапқа аты-жөніңді немесе басқа жеке мәліметті жазба.</p>
    <div id="student-submission-status" role="status"></div>
   </form>` : inLab ? '<p class="note">Мұғалімге тапсыру үшін алдымен зертхана тапсырмасының жауабын тексер.</p>' : '<p class="note">Алдымен диагностика нәтижесін көр немесе жазбаша жұмысты портфолиоға сақта.</p>'}
  </section>`;
 }

 function classroomInbox(inputId = 'classroom-import') {
  const statusId = inputId === 'portfolio-import' ? 'import-status' : 'classroom-import-status';
  const received = [...workspace.submissions, ...workspace.records];
  const ordered = received.filter(meetsFilter).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  return `<section class="panel classwork-panel" id="classroom-inbox">
   <h2>Оқушылардың жұмыстары</h2>
   <p>Оқушылар жіберген BioEnglish JSON файлдарын осы жерге қосыңыз. Жұмыстар осы браузерде сақталады.</p>
   <div class="help-buttons">
    <label class="btn file-button">Жұмыс файлдарын қосу<input id="${inputId}" type="file" accept="application/json,.json" multiple></label>
    ${received.length ? '<button class="btn secondary" data-work="classroom-export">Сынып жұмыстарының көшірмесін жүктеу</button>' : ''}
   </div>
   <div id="${statusId}" role="status"></div>
   ${received.length ? filterForm(received) + ordered.map(classroomEntry).join('') : '<p class="empty">Әзірге жұмыс қосылған жоқ.</p>'}
  </section>`;
 }

 function classroomEntry(entry) {
  const byline = `<strong>${esc(entry.student)}</strong> · ${esc(formattedDate(entry.date))}`;
  if (entry.answer) {
   const result = entry.rubric10 ? ` · ${points10(entry)}` : '';
   return `<div class="classwork-entry"><p>${byline} · ${esc(task(entry.task)?.title || entry.task)} · ${stageName(entry.stage)}${result}</p><a class="text-link" href="#assessment/${esc(entry.id)}">Жазбаша жұмысты ашу</a></div>`;
  }
  if (entry.kind === 'case') {
   return `<details class="classwork-entry"><summary>${byline} · ${esc(caseTitle(entry.task))}</summary><p data-user-text>${esc(entry.text)}</p></details>`;
  }
  const choices = answers => `<ol>${answers.map(answer => `<li><p>${esc(answer.question)}</p><p><strong>Таңдалған жауап</strong> · ${esc(answer.selected)}${answer.correct===null?'':` · ${answer.correct?'Дұрыс':'Қате'}`}</p></li>`).join('')}</ol>`;
  if (entry.kind === 'lab') {
   const detail = entry.answers.length
    ? choices(entry.answers)
    : '<p class="note">Бұрынғы зертхана жұмысынан жалпы ұпай сақталған.</p>';
   return `<details class="classwork-entry"><summary>${byline} · ${esc(labJournal.activityTitle(entry.task))}</summary><p>Зертхана нәтижесі · <strong>${entry.correct}/${entry.total}</strong></p>${detail}</details>`;
  }

  const detail = entry.answers
   ? choices(entry.answers)
   : '<p class="note">Бұрынғы диагностикадан жалпы ұпай ғана сақталған.</p>';
  return `<details class="classwork-entry"><summary>${byline} · Диагностика</summary><p>Ғылыми түсіну · <b>${entry.science}/2</b> · Ағылшын тілін түсіну · <b>${entry.english}/2</b></p>${detail}</details>`;
 }

 function downloadPortfolio(data, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
 }

 async function submitStudentWork(form, delivery) {
  const data = new FormData(form);
  const student = String(data.get('student') || '').trim();
  const status = $('#student-submission-status');
  if (!submissionFiles.studentCode.test(student)) {
   status.textContent = 'Оқушы кодына латын әріптерін, цифр, сызықша немесе төменгі сызық қолдан.';
   form.querySelector('[name="student"]').focus();
   return;
  }

  const attempts = diagnosticAttempts();
  const selectedIds = new Set(data.getAll('written'));
  const records = data.has('portfolio')
   ? workspace.records.filter(record => record.student === student)
   : workspace.records.filter(record => selectedIds.has(record.id) && validRecord(record));
  const submissions = data.getAll('diagnostic').map(index => submissionFiles.diagnosticEntry(attempts[Number(index)], student));
  const labs = new Map(labJournal.results().map(result => [result.task, result]));
  for (const task of data.getAll('lab')) {
   const result = labs.get(task);
   if (result) submissions.push(submissionFiles.normalize({...result, kind:'lab', student}));
  }
  for (const id of data.getAll('case')) {
   const saved = Object.hasOwn(state.responses, id) ? state.responses[id] : null;
   if (saved) submissions.push(submissionFiles.normalize({
    kind: 'case', student, date: saved.date, task: id, text: saved.text,
   }));
  }
  if (submissions.some(entry => entry === null)) {
   status.textContent = 'Таңдалған жұмыс толық сақталмаған. Басқа жұмысты таңдап көр.';
   return;
  }
  if (!records.length && !submissions.length) {
   status.textContent = delivery === 'journal' ? 'Тапсыратын жұмысты белгіле.'
    : 'Тапсыратын жұмысты таңда. Портфолио үшін бұрынғы оқушы кодын енгіз.';
   return;
  }
  if (delivery === 'journal') {
   const detail = [...records.map(writtenActivity), ...submissions.map(submissionFiles.activity)];
   const button = form.querySelector('button[value="journal"]');
   button.disabled = true;
   status.textContent = 'Жұмыс журналға жіберіліп жатыр.';
   try {
    const result = await window.bioEnglishClassroom?.sendSaved(detail, {student, sendNow: true});
    status.textContent = !result?.joined ? 'Жеке сілтемені ашып, осы браузерде сыныпқа қосыл.'
     : result.waiting ? 'Жұмыс жіберу кезегінде. Осы бетті ашық ұста.'
     : 'Жұмыс қабылданды. Кестеде келесі жаңарудан кейін көрінеді.';
   } catch (_) {
    status.textContent = 'Журналға жіберу мүмкін болмады. Қайта көр немесе жұмыс файлын жүкте.';
   } finally {
    button.disabled = false;
   }
   return;
  }
  downloadPortfolio(submissionFiles.packageWork(records, submissions), `BioEnglish_${student}_zhumys.json`);
  status.textContent = 'Файл дайын. Оны мұғалімге жібер.';
 }

 function writtenActivity(record) {
  return {
   kind: 'written_saved', ref: record.id, date: record.date, section: record.task.split('/')[0],
   task: task(record.task)?.title || record.task, result: stageName(record.stage),
   details: fields.filter(([key]) => record.answer[key]).map(([key, label]) => label + ': ' + record.answer[key]).join('\n'),
  };
 }
 const points10 = record => {
  const total = classroomRubric.total(record?.rubric10);
  return total === null ? 'НД' : total + '/10';
 };

 function legacyScores(record) {
  return `<div class="score-pills">${dimensions.map(d => `<span>${d.title.split(' · ')[0]} · <b>${points(score(record,d.key))}</b></span>`).join('')}</div>`;
 }

 function shownAssessment(record) {
  const result = record.rubric10 || !record.rubric
   ? `<p class="assessment-total"><strong>10 балдық нәтиже</strong> · <b>${points10(record)}</b></p>`
   : '';
  const earlier = record.rubric
   ? `<details class="assessment-rubric-preview"><summary>Зерттеу шкалалары</summary>${legacyScores(record)}</details>`
   : '';
  return result + earlier;
 }

 function responseView(record) {
  if (!record) return '<p class="empty">Бұл кезеңде сақталған жұмыс жоқ.</p>';
  const shownSupports = record.support.supports.map(kind => `<li>${supportNames[kind] || 'Қолдау'}</li>`).join('');
  const teacherComments = ['biology','english','joint'].map(key => record.comments?.[key]
   ? `<p data-user-text>${esc(record.comments[key])}</p>` : '').join('');
  return `<p><strong>${stageName(record.stage)}</strong></p>
   <p class="note">${esc(formattedDate(record.date))} · ${levels[record.support.level] || levels.independent}</p>
   ${shownAssessment(record)}
   ${fields.map(([name,label]) => `<div class="answer-part"><h4>${label}</h4><p data-user-text>${esc(record.answer[name] || '—')}</p></div>`).join('')}
   <p class="note">Қолданылған қолдау</p>
   <ul>${shownSupports || '<li>Қосымша қолдау белгіленбеген</li>'}</ul>
   ${teacherComments ? `<div class="feedback"><strong>Мұғалімдердің кері байланысы</strong>${teacherComments}</div>` : ''}`;
 }

 function compareAssessment(baseline, final) {
  const change = (first, last) => first === null || last === null ? 'НД' : (last-first > 0 ? '+' : '') + (last-first);
  if (baseline?.rubric10 || final?.rubric10 || !baseline?.rubric || !final?.rubric) {
   const diff = change(classroomRubric.total(baseline?.rubric10), classroomRubric.total(final?.rubric10));
   return `<div class="score-pills"><span>10 балдық шкаладағы өзгеріс · <b>${diff}</b></span></div>`;
  }
  return `<div class="score-pills">${dimensions.map(d => `<span>${d.title.split(' · ')[0]} · <b>${change(score(baseline,d.key),score(final,d.key))}</b></span>`).join('')}</div>`;
 }

 function portfolioGroup(group) {
  const sorted = group.versions.slice().sort((a,b) => Date.parse(a.date)-Date.parse(b.date));
  const baseline = sorted.filter(record => record.stage === 'baseline').at(-1);
  const final = sorted.filter(record => record.stage === 'final').at(-1);
  return `<section class="panel portfolio-comparison">
   <div class="section-heading"><div><span class="tag">${esc(group.student)}</span><h2>${esc(task(group.task)?.title || group.task)}</h2></div><a class="text-link" href="#${esc(group.task)}">Тапсырмаға оралу</a></div>
   <div class="comparison-grid"><article>${responseView(baseline)}</article><article>${responseView(final)}</article></div>
   <h3>Бағалаудағы өзгеріс</h3>
   ${compareAssessment(baseline, final)}
   <p class="note">Өзгеріс бірдей шкалада толық бағаланған жұмыстардан есептеледі. Қорытындыда тапсырма мен қолдау шарттарын ескер.</p>
   <details><summary>Сақталған нұсқалар тарихы</summary><ul>${sorted.map(record => `<li>${stageName(record.stage)} · ${esc(formattedDate(record.date))} <a class="text-link" href="#assessment/${esc(record.id)}">Бағалауды ашу</a> <button class="text-btn" data-work="delete" data-record="${esc(record.id)}">Нұсқаны өшіру</button></li>`).join('')}</ul></details>
  </section>`;
 }

 function portfolioPage() {
  const groups = new Map();
  for (const record of workspace.records.filter(meetsFilter)) {
   const key = record.student + '|' + record.task;
   const group = groups.get(key) || {student:record.student, task:record.task, versions:[]};
   group.versions.push(record);
   groups.set(key, group);
  }
  return `${title('Оқушы портфолиосы','Бастапқы және қорытынды жұмысты қатар көр. Қолдауды, дәлелді жауапты және өз өзгерісіңді талда.')}
   ${localNote()}
   ${studentSubmissionPanel()}
   ${classroomInbox('portfolio-import')}
   <section class="panel">
    <div class="help-buttons">
     <button class="btn" data-work="export">Портфолионы JSON жүктеу</button>
     <button class="btn secondary" data-work="print">Басып шығару</button>
    </div>
    <p class="note">JSON файл жауаптар мен мұғалім бағаларын қамтиды. Оны тек тиісті мұғаліммен бөліс. Құжаттар оқушы аты-жөнінсіз жүргізіледі.</p>
   </section>
   ${groups.size ? [...groups.values()].map(portfolioGroup).join('') : '<section class="panel empty"><h2>Портфолио әзірге бос</h2><p>Кез келген сабақтағы немесе кейстегі «Дәлелмен жауап бер» парағын толтырып, жұмысты сақта.</p><a class="btn" href="#lessons">Сабақты таңдау</a></section>'}`;
 }

 function rubricPreview() {
  return `<details class="assessment-rubric-preview"><summary>10 балдық дескрипторлар</summary>
    <p>Бес өлшемнің әрқайсысына 0–2 балл беріледі.</p>
    <ul>${classroomRubric.criteria.map(criterion => `<li><strong>${criterion.title}</strong> · ${criterion.two}</li>`).join('')}</ul>
   </details>`;
 }

 function assessmentPage(id) {
  const record = workspace.records.find(r => r.id === id);
  if (!record) {
   const rows = workspace.records.filter(meetsFilter).slice().reverse().map(r => `<tr>
    <td>${esc(r.student)}</td><td>${esc(task(r.task)?.title || r.task)}</td><td>${stageName(r.stage)}</td>
    <td>${points10(r)}</td><td><a class="text-link" href="#assessment/${esc(r.id)}">Жұмысты бағалау</a></td></tr>`).join('');
   return `${title('Екі мұғалімнің ортақ бағалауы','Жазбаша жұмысты бес дескриптор бойынша 10 балмен бағалаңыз.')}${localNote()}
    <section class="panel">${rubricPreview()}${filterForm()}
    ${rows ? `<div class="table-scroll"><table class="data-table"><thead><tr><th>Код</th><th>Тапсырма</th><th>Кезең</th><th>Балл</th><th>Бағалау</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="empty">Бағалайтын жұмыс жоқ. Алдымен оқушы жауап парағын сақтасын.</p>'}</section>`;
  }
  const current = record.rubric10 || classroomRubric.empty();
  return `${title('Жұмысты бірлесіп бағалау',record.student+' · '+(task(record.task)?.title || record.task))}
   <a class="text-link" href="#assessment">Бағалау тізіміне оралу</a>
   <div class="evaluation-layout">
    <section class="panel" id="assessment-response">${responseView(record)}</section>
    <section class="panel">
     <h2>10 балдық рубрика</h2>
     <p class="note">0 балл — өлшем орындалмады. Дәлел жетпеген өлшемге НД қойылады. Жиынтық балл бес өлшем де бағаланғанда шығады.</p>
     <p class="assessment-total"><strong>Жиынтық</strong> · <b id="rubric-total">${points10(record)}</b></p>
     <form id="rubric-form" data-record="${esc(record.id)}">
      ${classroomRubric.criteria.map(criterion => `<fieldset class="rubric-dimension rubric-ten-item">
       <legend>${criterion.title}</legend>
       <p><strong>2 балл</strong> · ${criterion.two}</p><p><strong>1 балл</strong> · ${criterion.one}</p>
       <label>Балл<select name="${criterion.key}" aria-label="${criterion.title}">
        <option value="" ${current[criterion.key]===null?'selected':''}>НД</option>
        ${[0,1,2].map(n => `<option value="${n}" ${current[criterion.key]===n?'selected':''}>${n}</option>`).join('')}
       </select></label>
      </fieldset>`).join('')}
      <label>Биология мұғалімінің пікірі<textarea name="biology" maxlength="3000">${esc(record.comments?.biology || '')}</textarea></label>
      <label>Ағылшын тілі мұғалімінің пікірі<textarea name="english" maxlength="3000">${esc(record.comments?.english || '')}</textarea></label>
      <label>Ортақ келесі қадам<textarea name="joint" maxlength="3000">${esc(record.comments?.joint || '')}</textarea></label>
      <button class="btn">Бағалауды сақтау</button>
      <div id="rubric-status" role="status"></div>
     </form>
    </section>
   </div>`;
 }

 const previousRender = render;
 render = function() {
  previousRender();
  const [route, id] = (location.hash.slice(1) || 'home').split('/');
  const main = $('#main');
  if (route === 'portfolio' || route === 'assessment') {
   const name = route === 'portfolio' ? 'Портфолио' : 'Ортақ бағалау';
   main.innerHTML = route === 'portfolio' ? portfolioPage() : assessmentPage(id);
   $('#breadcrumb').textContent = 'Оқу кеңістігі / ' + name;
   document.title = name + ' · BioEnglish Tandem';
  }
  if (route === 'lab') {
   for (const panel of main.querySelectorAll('[data-lab-activity]')) {
    const id = labAssessmentCases[panel.dataset.labActivity];
    if (!id) continue;
    panel.insertAdjacentHTML('beforeend', `<section class="lab-challenge">
     <h3>Дәлелді жауап · 10 балл</h3>
     <p>Жаңа деректі талдап, шешіміңді өз сөзіңмен негізде.</p>
     <a class="btn" href="#case/${id}">10 балдық тапсырманы ашу</a>
    </section>`);
   }
  }
  if (route === 'diagnostic' || route === 'lab' || (route === 'case' && task('case/' + id))) {
   main.insertAdjacentHTML('beforeend', studentSubmissionPanel());
  }
  if (route === 'teacher') {
   const stats = main.querySelector('.stat-grid');
   if (stats) stats.insertAdjacentHTML('beforebegin', classroomInbox());
   else main.insertAdjacentHTML('afterbegin', classroomInbox());
  }
 };
 function draftFrom(form){const values=Object.fromEntries(new FormData(form));workspace.drafts[form.dataset.task]={...Object.fromEntries(['student','stage',...fields.map(f=>f[0])].map(k=>[k,String(values[k]||'')])),supports:new FormData(form).getAll('usedSupport').filter(k=>Object.hasOwn(supportNames,k))};}
 document.addEventListener('input',event=>{const form=event.target.closest('.evidence-form');if(form){draftFrom(form);persist();}});
 document.addEventListener('change',event=>{const form=event.target.closest('.evidence-form');if(form){if(event.target.name==='stage'){form.querySelectorAll('[name=usedSupport]').forEach(input=>input.checked=false);preference(form.dataset.task).supports=[];}draftFrom(form);persist();}if (['portfolio-import', 'classroom-import'].includes(event.target.id)) {
   importFiles(event.target);
  }});
 document.addEventListener('submit', event => {
  const form = event.target;
  if (form.matches('.evidence-form')) {
   event.preventDefault();
   draftFrom(form);
   const key = form.dataset.task;
   const values = workspace.drafts[key];
   if (!submissionFiles.studentCode.test(values.student) || !values.claim.trim()) return;
   const record = {
    id: crypto.randomUUID(),
    student: values.student,
    task: key,
    stage: values.stage === 'final' ? 'final' : 'baseline',
    date: new Date().toISOString(),
    answer: Object.fromEntries(fields.map(([name]) => [name, values[name].trim()])),
    support: {level: preference(key).level, supports: values.supports.slice()},
    rubric10: classroomRubric.empty(),
    comments: {biology:'', english:'', joint:''},
   };
   const oldStudent = workspace.student;
   workspace.student = values.student;
   workspace.records.push(record);
   if (!persist()) {
    workspace.records.pop();
    workspace.student = oldStudent;
    return;
   }
   window.bioEnglishClassroom?.sendSaved?.([writtenActivity(record)]);
   form.querySelector('.save-status').textContent = window.bioEnglishClassroom?.student
    ? 'Жауап сақталды. Сынып журналына жіберіледі.'
    : 'Жұмыс портфолиоға сақталды. Мұғалімге арналған файлды жүкте.';
   const caseItem = key.startsWith('case/') ? task(key) : null;
   if (caseItem?.steps && record.stage === 'final' && !$('#main [data-action="case-model"]')) {
    form.querySelector('.help-buttons').insertAdjacentHTML('beforeend', `<button class="btn secondary" type="button" data-action="case-model" data-id="${esc(caseItem.id)}">Жауабымды салыстыру</button>`);
   }
   refreshStudentSubmission(values.student);
  }
  if (form.id === 'portfolio-filter') {
   event.preventDefault();
   filterCode = String(new FormData(form).get('student') || '');
   render();
  }
  if (form.id === 'rubric-form') {
   event.preventDefault();
   const index = workspace.records.findIndex(record => record.id === form.dataset.record);
   if (index === -1) return;
   const data = new FormData(form);
   const selections = classroomRubric.criteria.map(({key}) => [key, data.get(key)]);
   if (!selections.every(([, value]) => ['', '0', '1', '2'].includes(value))) return;
   const previous = workspace.records[index];
   const graded = {
    ...previous,
    rubric10: Object.fromEntries(selections.map(([key, value]) => [key, value === '' ? null : Number(value)])),
    comments: Object.fromEntries(['biology','english','joint'].map(key => [key, String(data.get(key) || '').slice(0,3000)])),
    assessedAt: new Date().toISOString(),
   };
   workspace.records[index] = graded;
   if (!persist()) {
    workspace.records[index] = previous;
    return;
   }
   $('#rubric-total').textContent = points10(graded);
   $('#assessment-response').innerHTML = responseView(graded);
   $('#rubric-status').textContent = 'Бағалау сақталды.';
  }
 });

 document.addEventListener('click',event=>{const button=event.target.closest('[data-work]');if(!button)return;const action=button.dataset.work,key=button.dataset.task;if(action==='help'){const pref=preference(key),kind=button.dataset.kind;if(!pref.supports.includes(kind))pref.supports.push(kind);const form=button.closest('.tandem-tools').querySelector('.evidence-form');form.querySelector('[name=usedSupport][value='+kind+']').checked=true;draftFrom(form);persist();button.closest('.tandem-support').querySelector('.support-content').innerHTML=helpContent(key,kind);}if(action==='level'){const pref=preference(key);pref.level=button.dataset.level;persist();const panel=button.closest('.tandem-support');panel.querySelectorAll('[data-work="level"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===pref.level)));panel.querySelector('.level-guidance').innerHTML=levelGuidance(key);}if(action==='delete'){modal(`<h2>Осы нұсқаны өшіру керек пе?</h2><p>Таңдалған жұмыс пен оған қойылған бағалар осы браузерден өшеді. Алдымен JSON көшірмесін жүктеуге болады.</p><div class="help-buttons"><button class="btn" data-work="confirm-delete" data-record="${button.dataset.record}">Нұсқаны өшіру</button><button class="btn secondary" data-action="close">Бас тарту</button></div>`);}if(action==='confirm-delete'){const previous=workspace.records;workspace.records=previous.filter(r=>r.id!==button.dataset.record);if(persist()){$('#modal').close();render();}else workspace.records=previous;}if(action==='print')window.print();if (action === 'export') {
   downloadPortfolio(submissionFiles.packageWork(workspace.records.filter(meetsFilter), workspace.submissions.filter(meetsFilter)), 'BioEnglish_portfolio.json');
  }
  if (action === 'submission-focus') {
   $('#submission-student')?.focus();
  }
  if (action === 'classroom-export') {
   downloadPortfolio(submissionFiles.packageWork(workspace.records, workspace.submissions), 'BioEnglish_synyp_zhumystary.json');
  }
 });

 document.addEventListener('submit', event => {
  if (event.target.id === 'diagnostic-form') {
   const box = $('#student-submission');
   if (box) box.outerHTML = studentSubmissionPanel();
   const result = $('#diagnostic-result .feedback');
   if (result) result.insertAdjacentHTML('beforeend', '<button type="button" class="btn secondary" data-work="submission-focus">Тапсыруға өту</button>');
  }
  if (event.target.id === 'student-submission-form') {
   event.preventDefault();
   submitStudentWork(event.target, event.submitter?.value);
  }
 });

 function refreshStudentSubmission(student) {
  const panel = $('#student-submission');
  if (!panel) return;
  const studentCode = student ?? (panel.querySelector('[name="student"]')?.value || workspace.student);
  const before = new Map([...panel.querySelectorAll('input[type="checkbox"]')]
   .map(input => [input.name + ':' + input.value, input.checked]));
  panel.outerHTML = studentSubmissionPanel(studentCode);
  for (const input of document.querySelectorAll('#student-submission input[type="checkbox"]')) {
   const key = input.name + ':' + input.value;
   if (before.has(key)) input.checked = before.get(key);
  }
 }
 document.addEventListener('bioenglish-lab-result', () => refreshStudentSubmission());

 function validRecord(record){return record&&typeof record.id==='string'&&/^[A-Za-z0-9_-]{1,90}$/.test(record.id)&&typeof record.student==='string'&&/^[A-Za-z0-9_-]{1,12}$/.test(record.student)&&typeof record.task==='string'&&!!task(record.task)&&['baseline','final'].includes(record.stage)&&typeof record.date==='string'&&Number.isFinite(Date.parse(record.date))&&record.answer&&fields.every(([k])=>typeof record.answer[k]==='string'&&record.answer[k].length<=6000)&&record.support&&Object.hasOwn(levels,record.support.level)&&Array.isArray(record.support.supports)&&record.support.supports.every(k=>Object.hasOwn(supportNames,k))&&(Object.hasOwn(record,'rubric10')?classroomRubric.valid(record.rubric10):record.rubric&&dimensions.every(d=>Array.isArray(record.rubric[d.key])&&record.rubric[d.key].length===3&&record.rubric[d.key].every(v=>v===null||[0,1,2].includes(v))))&&record.comments&&['biology','english','joint'].every(k=>typeof record.comments[k]==='string'&&record.comments[k].length<=3000);}
 let importing = false;
 async function importFiles(input) {
  const files = [...input.files];
  if (importing || !files.length) return;
  importing = true;
  input.disabled = true;
  const statusId = input.id === 'classroom-import' ? 'classroom-import-status' : 'import-status';
  const report = message => {
   const status = document.getElementById(statusId);
   if (status) status.textContent = message;
  };
  report('Файлдар тексеріліп жатыр.');
  try {
   const parsed = await Promise.allSettled(files.map(async file => {
    if (file.size > 5 * 1024 * 1024) return null;
    return submissionFiles.readPackage(JSON.parse(await file.text()), validRecord);
   }));
   const incoming = parsed.filter(result => result.status === 'fulfilled' && result.value)
    .map(result => result.value);
   if (!incoming.length) {
    report('Файлды қосу мүмкін болмады. BioEnglish жұмыс файлын таңдаңыз.');
    return;
   }

   const previous = {records: workspace.records, submissions: workspace.submissions};
   const merged = submissionFiles.mergeWork(previous, incoming, () => crypto.randomUUID());
   const count = merged.records.length + merged.submissions.length
    - previous.records.length - previous.submissions.length;
   if (count) {
    Object.assign(workspace, merged);
    if (!persist()) {
     Object.assign(workspace, previous);
     report('Жұмыстарды сақтау мүмкін болмады. Файлдарды сақтап қойыңыз.');
     return;
    }
    filterCode = '';
    render();
   }
   const skipped = files.length - incoming.length;
   report((count ? count + ' жұмыс қосылды.' : 'Бұл жұмыстар бұрын қосылған.')
    + (skipped ? ' ' + skipped + ' файл ашылмады.' : ''));
  } finally {
   importing = false;
   input.disabled = false;
   input.value = '';
  }
 }
 // Rubric helpers are exposed for focused local validation; no student data is sent.
 window.tandemTools={score,validRecord,emptyRubric};render();
})();
