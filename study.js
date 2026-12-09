'use strict';

const studySiteContent = {
 about: document.querySelector('#about').innerHTML,
 teacher: document.querySelector('#teacher').innerHTML,
};

function studyGlossaryCard([english, kazakh, meaning]) {
 const [phonetic, example] = studyContent.pronunciations[english];
 const learned = (state.learnedTerms || []).includes(english);
 return `<article class="word study-word">
  <div class="study-word-heading"><h2 lang="en">${esc(english)}</h2> <span class="study-ipa" lang="en">/${esc(phonetic)}/</span></div>
  <strong class="study-definition" lang="kk" data-user-text>${esc(kazakh)}</strong>
  <p>${esc(meaning)}</p>
  <p class="study-example" lang="en">${esc(example)}</p>
  <div class="study-word-actions">
   <button class="btn secondary" type="button" data-study-say="${esc(english)}">Тыңдау<span class="sr-only" lang="en"> ${esc(english)}</span></button>
   <button class="btn secondary" type="button" data-study-learned="${esc(english)}" aria-pressed="${learned}" aria-label="${esc(english)} · Үйрендім">Үйрендім<span class="study-tick" aria-hidden="true" ${learned ? '' : 'hidden'}> ✓</span></button>
  </div>
 </article>`;
}

function studyDictionary() {
 return title('Екі тілді биологиялық сөздік', 'Ағылшынша терминді қазақша мағынасымен, IPA транскрипциясымен және мысал сөйлеммен үйрен.')
  + `<div class="panel study-glossary-toolbar">
   <label for="word-search">Термин іздеу</label>
   <input class="search" id="word-search" type="search" placeholder="Мысалы: mitochondria немесе митохондрия" autocomplete="off">
   <label class="study-check"><input id="learned-only" type="checkbox"> Үйренген терминдерім</label>
   <p class="note study-learned-count" role="status"><b id="learned-count">${(state.learnedTerms || []).length}</b> / ${words.length} <span>термин үйренілді</span></p>
  </div>
  <p class="sr-only" role="status" id="glossary-status"></p>
  <div class="word-list" id="words">${words.map(studyGlossaryCard).join('')}</div>`;
}

function updateStudyWords() {
 const input = $('#word-search');
 if (!input) return;
 const learnedOnly = $('#learned-only').checked;
 const learned = state.learnedTerms || [];
 const translate = window.bioEnglishI18n?.translate || (text => text);
 const query = input.value.toLocaleLowerCase().trim().normalize('NFC');
 const matches = words.filter(word => {
  if (learnedOnly && !learned.includes(word[0])) return false;
  const text = [...word, ...word.map(translate), ...studyContent.pronunciations[word[0]]].join(' ');
  return text.toLocaleLowerCase().normalize('NFC').includes(query);
 });
 $('#words').innerHTML = matches.length
  ? matches.map(studyGlossaryCard).join('')
  : `<p class="empty">${learnedOnly && !query ? 'Үйренген терминдер әлі белгіленбеген.' : 'Термин табылмады. Сөздің бір бөлігін іздеп көр.'}</p>`;
 $('#glossary-status').textContent = matches.length + ' термин табылды.';
}

function studyQuiz(l) {
 const quiz = studyContent.quizzes[l.id];
 const progress = state.topicQuizzes?.[l.id];
 return `<section class="panel study-quiz">
  <h2>Тақырыптық тексеру</h2>
  <p class="note">5 сұрақ. Жауаптарды тексеріп, түсіндірмесін оқы. Жинаған ұпайың осы браузерде сақталады.</p>
  <p id="topic-quiz-progress" class="study-quiz-progress">${studyQuizProgress(progress)}</p>
  <form id="topic-quiz" data-lesson="${esc(l.id)}">
   ${quiz.map(({prompt, options}, index) => `<fieldset class="quiz-q">
    <legend>${index + 1}. <span>${esc(prompt)}</span></legend>
    ${options.map((option, i) => `<label class="option"><input type="radio" required name="q${index}" value="${i}"><span>${esc(option)}</span></label>`).join('')}
    <p class="study-question-feedback" data-topic-feedback="${index}" hidden></p>
   </fieldset>`).join('')}
   <div class="help-buttons">
    <button class="btn" type="submit">Жауаптарды тексеру</button>
    <button class="btn secondary" type="button" data-study-action="quiz-retry">Қайта орындау</button>
   </div>
   <p class="study-result" id="topic-quiz-result" role="status"></p>
  </form>
 </section>`;
}

function studyQuizProgress(progress) {
 if (!progress) return 'Бұл тақырып бойынша нәтиже әлі жоқ.';
 return `<span>Соңғы нәтиже</span> <strong>${progress.last}/5</strong> · <span>Ең жоғары нәтиже</span> <strong>${progress.best}/5</strong>`;
}

function studyLessonProgress(id) {
 const quiz = state.topicQuizzes?.[id];
 if (!quiz) return state.completed.includes(id) ? '✓ Оқылды' : 'Мәтін · сөздік · тапсырма';
 return `<span>Тексеру</span> <b>${quiz.best}/5</b>`;
}

function studyQuizOverview() {
 const completed = lessons.filter(l => state.topicQuizzes?.[l.id]);
 if (!completed.length) return '';
 return `<section class="panel study-quiz-overview"><h2>Менің тақырыптық прогресім</h2>
  <p><strong>${completed.length}/${lessons.length}</strong> <span>тақырып бойынша тексеру орындалды</span></p>
  <progress max="${lessons.length}" value="${completed.length}" aria-label="Тақырыптық прогресс"></progress>
 </section>`;
}

function studySpeaking(id) {
 const lesson = lessons.find(item => item.id === id) || lessons.find(item => item.id === 'brain');
 const [prompt, ...starters] = studyContent.speaking[lesson.id];
 const draft = state.speakingDrafts?.[lesson.id] || '';
 return title('Айт', 'Дерекке сүйеніп, ғылыми ойыңды ағылшынша жеткіз.')
  + `<section class="panel study-speaking" data-speaking-topic="${esc(lesson.id)}">
   <label for="speaking-topic">Тақырыпты таңда</label>
   <select id="speaking-topic">${lessons.map(item => `<option value="${esc(item.id)}" ${item.id === lesson.id ? 'selected' : ''}>${esc(item.title)}</option>`).join('')}</select>
   <h2>Сөйлеп көр</h2>
   <p>${esc(prompt)}</p>
   <details class="study-starters" open><summary>Ағылшынша сөйлем үлгілері</summary>
    <ul lang="en">${starters.map(text => `<li>${esc(text)}</li>`).join('')}</ul>
   </details>
   <form id="speaking-draft" data-lesson="${esc(lesson.id)}">
    <label for="speaking-answer">Өз жауабыңды ағылшынша дайында</label>
    <textarea id="speaking-answer" lang="en" name="answer" maxlength="2000" rows="4" placeholder="The data show … because …">${esc(draft)}</textarea>
    <div class="help-buttons"><button class="btn secondary" type="submit">Мәтінді сақтау</button><a class="text-link" href="#lesson/${esc(lesson.id)}">Тақырыпқа өту</a></div>
    <p id="speaking-draft-status" class="study-result" role="status"></p>
   </form>
   <div class="study-recorder">
    <h3>Даусыңды жазып, тыңда</h3>
    <p class="note">30–60 секунд сөйле. Дауысың осы бетте қалады. Қажет болса, файлды өзің жүктей аласың.</p>
    <div class="help-buttons">
     <button class="btn" type="button" data-study-action="record-start">Жазуды бастау</button>
     <button class="btn secondary" type="button" data-study-action="record-stop" disabled>Жазуды тоқтату</button>
    </div>
    <p class="study-result" id="record-status" role="status"></p>
    <div class="study-audio-result" hidden>
     <audio controls preload="metadata" aria-label="Өз даусыңның жазбасы"></audio>
     <a class="text-link" id="record-download" download>Жазбаны жүктеу</a>
     <button class="btn secondary" type="button" data-study-action="record-discard">Жазбаны өшіру</button>
    </div>
   </div>
   <details class="study-starters"><summary>Өзіңді тексер</summary>
    <ul><li>Бір нақты деректі мысалға келтірдім.</li><li>Кемінде екі пәндік терминді орынды қолдандым.</li><li>Дерек пен қорытындының байланысын тыңдаушы түсіне алады.</li></ul>
   </details>
  </section>`;
}

function sayStudyTerm(term) {
 if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
  toast('Дыбыстау қолжетімсіз. IPA транскрипциясын пайдалан.');
  return;
 }
 window.speechSynthesis.cancel();
 const utterance = new SpeechSynthesisUtterance(term);
 utterance.lang = 'en-GB';
 utterance.rate = 0.85;
 utterance.onerror = event => {
  if (event.error !== 'canceled' && event.error !== 'interrupted') toast('Дыбыстау қолжетімсіз. IPA транскрипциясын пайдалан.');
 };
 window.speechSynthesis.speak(utterance);
}

let studyRecording;
let studyRecordingUrl;

function releaseAudio(stream) {
 stream?.getTracks().forEach(track => track.stop());
}

function cancelStudyRecording() {
 const current = studyRecording;
 studyRecording = null;
 if (current) {
  clearTimeout(current.timer);
  if (current.recorder?.state === 'recording') current.recorder.stop();
  releaseAudio(current.stream);
 }
 if (studyRecordingUrl) URL.revokeObjectURL(studyRecordingUrl);
 studyRecordingUrl = null;
}

function recordingControls(panel, message, {starting = false, recording = false} = {}) {
 if (!panel.isConnected) return;
 panel.querySelector('#record-status').textContent = message;
 panel.querySelector('[data-study-action="record-start"]').disabled = starting || recording;
 panel.querySelector('[data-study-action="record-stop"]').disabled = !recording;
}

function finishStudyRecording(recording) {
 clearTimeout(recording.timer);
 releaseAudio(recording.stream);
 if (studyRecording !== recording || !recording.panel.isConnected) return;
 studyRecording = null;
 const type = recording.recorder.mimeType || recording.chunks[0]?.type || '';
 const clip = new Blob(recording.chunks, {type});
 if (!clip.size) {
  recordingControls(recording.panel, 'Жазба бос қалды. Қайта жазып көр.');
  return;
 }
 if (studyRecordingUrl) URL.revokeObjectURL(studyRecordingUrl);
 studyRecordingUrl = URL.createObjectURL(clip);
 const output = recording.panel.querySelector('.study-audio-result');
 const link = output.querySelector('#record-download');
 output.querySelector('audio').src = studyRecordingUrl;
 const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
 link.href = studyRecordingUrl;
 link.download = 'BioEnglish-' + recording.panel.dataset.speakingTopic + '.' + ext;
 output.hidden = false;
 recordingControls(recording.panel, 'Жазба дайын. Тыңдап, қажет болса қайта жаз.');
}

async function startStudyRecording(panel) {
 if (studyRecording) return;
 if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
  recordingControls(panel, 'Бұл браузерде дыбыс жазу қолжетімсіз. Мәтініңді сақтап, жауапты дауыстап айт.');
  return;
 }
 const current = {panel, chunks: []};
 studyRecording = current;
 recordingControls(panel, 'Микрофонға рұқсат сұралды.', {starting: true});
 panel.querySelector('audio').pause();
 try {
  const stream = await navigator.mediaDevices.getUserMedia({audio: true});
  if (studyRecording !== current || !panel.isConnected) {
   releaseAudio(stream);
   return;
  }
  current.stream = stream;
  current.recorder = new MediaRecorder(stream);
  current.recorder.addEventListener('dataavailable', event => {
   if (event.data.size) current.chunks.push(event.data);
  });
  current.recorder.addEventListener('stop', () => finishStudyRecording(current), {once: true});
  current.recorder.addEventListener('error', () => {
   if (studyRecording !== current) return;
   clearTimeout(current.timer);
   studyRecording = null;
   releaseAudio(stream);
   recordingControls(panel, 'Дыбыс жазу үзіліп қалды. Қайта жазып көр.');
  }, {once: true});
  current.recorder.start();
  current.timer = setTimeout(() => {
   if (current.recorder.state === 'recording') current.recorder.stop();
  }, 60000);
  recordingControls(panel, 'Жазылып жатыр. Жазу 60 секундта автоматты тоқтайды.', {recording: true});
 } catch (error) {
  if (studyRecording !== current) return;
  studyRecording = null;
  releaseAudio(current.stream);
  const denied = ['NotAllowedError', 'PermissionDeniedError'].includes(error.name);
  recordingControls(panel, denied
   ? 'Микрофонға рұқсат берілмеді. Мәтініңді сақтап, жауапты дауыстап айт.'
   : 'Микрофон қолжетімсіз. Мәтініңді сақтап, жауапты дауыстап айт.');
 }
}

document.addEventListener('input', event => {
 if (event.target.id === 'word-search') updateStudyWords();
});
document.addEventListener('change', event => {
 if (!event.target.closest('#topic-quiz')) return;
 const feedback = event.target.closest('fieldset')?.querySelector('[data-topic-feedback]');
 if (feedback) feedback.hidden = true;
 $('#topic-quiz-result').textContent = '';
});
document.addEventListener('change', event => {
 if (event.target.id === 'learned-only') updateStudyWords();
 if (event.target.id === 'speaking-topic') location.hash = 'speaking/' + event.target.value;
});
document.addEventListener('click', event => {
 const button = event.target.closest('button');
 if (!button) return;
 if (button.dataset.studySay) sayStudyTerm(button.dataset.studySay);
 if (button.dataset.studyLearned) {
  const learned = new Set(state.learnedTerms || []);
  const term = button.dataset.studyLearned;
  if (learned.has(term)) learned.delete(term);
  else learned.add(term);
  state.learnedTerms = [...learned];
  save();
  if ($('#learned-count')) $('#learned-count').textContent = learned.size;
  if ($('#learned-only')?.checked && !learned.has(term)) {
   updateStudyWords();
   $('#learned-only').focus();
  } else {
   button.setAttribute('aria-pressed', String(learned.has(term)));
   button.querySelector('.study-tick').hidden = !learned.has(term);
  }
 }
 const panel = button.closest('.study-speaking');
 switch (button.dataset.studyAction) {
  case 'quiz-retry': {
   const form = button.closest('form');
   form.reset();
   form.querySelectorAll('[data-topic-feedback]').forEach(feedback => { feedback.hidden = true; });
   $('#topic-quiz-result').textContent = '';
   form.querySelector('input').focus();
   break;
  }
  case 'record-start':
   startStudyRecording(panel);
   break;
  case 'record-stop':
   if (studyRecording?.recorder?.state === 'recording') {
    recordingControls(panel, 'Жазба өңделіп жатыр.', {starting: true});
    studyRecording.recorder.stop();
   }
   break;
  case 'record-discard': {
   const output = panel.querySelector('.study-audio-result');
   const audio = output.querySelector('audio');
   audio.pause();
   audio.removeAttribute('src');
   audio.load();
   if (studyRecordingUrl) URL.revokeObjectURL(studyRecordingUrl);
   studyRecordingUrl = null;
   output.hidden = true;
   panel.querySelector('#record-status').textContent = 'Жазба өшірілді.';
   panel.querySelector('[data-study-action="record-start"]').focus();
   break;
  }
 }
});

document.addEventListener('submit', event => {
 const form = event.target;
 if (form.id === 'topic-quiz') {
  event.preventDefault();
  const id = form.dataset.lesson;
  const quiz = studyContent.quizzes[id];
  const fields = new FormData(form);
  const selections = quiz.map((_, index) => fields.get('q' + index));
  if (selections.some((choice, index) => !/^[0-2]$/.test(choice) || Number(choice) >= quiz[index].options.length)) return;
  let score = 0;
  quiz.forEach(({answer, explanation}, i) => {
   const correct = Number(selections[i]) === answer;
   if (correct) score++;
   const feedback = form.querySelector('[data-topic-feedback="' + i + '"]');
   feedback.dataset.correct = String(correct);
   feedback.innerHTML = `<strong>${correct ? 'Дұрыс.' : 'Қайта қара.'}</strong> ${esc(explanation)}`;
   feedback.hidden = false;
  });
  state.topicQuizzes ??= {};
  const previous = state.topicQuizzes[id];
  state.topicQuizzes[id] = {last: score, best: Math.max(score, previous?.best || 0)};
  state.attempts.push({date: new Date().toISOString(), name: lessons.find(item => item.id === id).title, result: score + '/5'});
  const saved = save();
  const responses = quiz.map(({prompt, options}, i) => prompt + ' → ' + options[Number(selections[i])]);
  window.bioEnglishClassroom?.record('quiz_result', lessons.find(item => item.id === id).title, score + '/5', responses.join('\n'));
  $('#topic-quiz-progress').innerHTML = studyQuizProgress(state.topicQuizzes[id]);
  $('#topic-quiz-result').innerHTML = `<strong>${score}/5</strong> <span>${saved ? 'Нәтиже сақталды.' : 'Нәтижені сақтау мүмкін болмады.'}</span>`;
 } else if (form.id === 'speaking-draft') {
  event.preventDefault();
  const text = form.elements.answer.value.trim();
  state.speakingDrafts ??= {};
  if (!text) delete state.speakingDrafts[form.dataset.lesson];
  else state.speakingDrafts[form.dataset.lesson] = text;
  const saved = save();
  if (text) window.bioEnglishClassroom?.record('speaking_saved',
   lessons.find(item => item.id === form.dataset.lesson)?.title || '', '', text);
  $('#speaking-draft-status').textContent = saved ? 'Мәтін осы браузерде сақталды.' : 'Мәтінді сақтау мүмкін болмады.';
 }
});

window.addEventListener('hashchange', cancelStudyRecording);
window.addEventListener('pagehide', cancelStudyRecording);
