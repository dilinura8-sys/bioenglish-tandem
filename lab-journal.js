'use strict';

const labJournal = (() => {
  const activities = {
    memory: {short: 'Жад', title: 'Жад зерттеуін әділ жоспарла', legacy: 'Жад зерттеуін жоспарлау'},
    photosynthesis: {short: 'Фотосинтез', title: 'Жарық пен фотосинтез'},
    neuron: {short: 'Нейрон', title: 'Нейрон бөліктерін таны', legacy: 'Нейрон бөліктерін таны'},
    punnett: {short: 'Тұқым қуалау', title: 'Аллельдерді біріктір'},
    rate: {short: 'Деректер', title: 'Бақылауды әділ салыстыр'},
    'food-chain': {short: 'Қоректік тізбек', title: 'Қоректік тізбек құрастыр', legacy: 'Қоректік тізбек'},
    terms: {short: 'Ағылшынша терминдер', title: 'Терминді сәйкестендір'},
    microscope: {short: 'Микроскоп', title: 'Виртуалды микроскоп'},
    'cell-labels': {short: 'Жасуша', title: 'Өсімдік жасушасын белгіле'},
  };
  const activityIds = Object.keys(activities);
  const previousTasks = new Map(activityIds.filter(id => activities[id].legacy)
    .map(id => [activities[id].legacy, id]));
  let active = 'memory';

  function activityTitle(task) {
    return Object.hasOwn(activities, task) ? activities[task].title : task;
  }

  function results() {
    const latest = new Map();
    for (const attempt of state.attempts) {
      const task = previousTasks.get(attempt?.name);
      if (!task || !Number.isFinite(Date.parse(attempt.date))) continue;
      const points = /^([0-4])\/([1-4])$/.exec(attempt.result);
      if (!points || Number(points[1]) > Number(points[2])) continue;
      latest.set(task, {task, date: attempt.date, correct: Number(points[1]), total: Number(points[2]), answers: []});
    }
    for (const task of activityIds) {
      const result = state.labResults?.[task];
      if (result) latest.set(task, result);
    }
    return [...latest.values()].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  }

  function record(task, correct, total, answers) {
    const date = new Date().toISOString();
    state.labResults = {...state.labResults, [task]: {task, date, correct, total, answers}};
    state.attempts.push({date, name: activityTitle(task), result: correct + '/' + total});
    save();
    refresh();
    document.dispatchEvent(new Event('bioenglish-lab-result'));
    const evidence = answers.map(({question, selected}) => question + ' → ' + selected).join('\n');
    window.bioEnglishClassroom?.record('lab_result', activityTitle(task), correct + '/' + total, evidence);
  }

  function navigation() {
    const requested = location.hash.split('/')[1];
    if (Object.hasOwn(activities, requested)) active = requested;
    const done = new Set(results().map(result => result.task));
    return `<section class="panel lab-navigation" aria-label="Зертхана тапсырмалары">
      <div class="lab-navigation-header">
        <p class="lab-progress" role="status"><strong id="lab-done-count">${done.size}/${activityIds.length}</strong> <span>тапсырма тексерілді</span></p>
        <button class="btn secondary" type="button" data-lab-submit>Жұмысты тапсыруға өту</button>
      </div>
      <div class="lab-topic-list" role="group" aria-label="Тақырыпты таңда">
        ${activityIds.map(id => `<button class="lab-topic" type="button" data-lab-open="${id}" aria-pressed="false"><span>${activities[id].short}</span><span class="lab-done" aria-hidden="true"${done.has(id)?'':' hidden'}>✓</span></button>`).join('')}
      </div>
    </section>`;
  }

  function refresh() {
    const panels = [...document.querySelectorAll('[data-lab-activity]')];
    if (!panels.length) return;
    const current = panels.find(panel => panel.dataset.labActivity === active) ?? panels[0];
    for (const panel of panels) panel.hidden = panel !== current;
    const done = new Set(results().map(result => result.task));
    for (const button of document.querySelectorAll('[data-lab-open]')) {
      const id = button.dataset.labOpen;
      button.setAttribute('aria-pressed', String(id === current.dataset.labActivity));
      button.querySelector('.lab-done').hidden = !done.has(id);
    }
    const progress = document.getElementById('lab-done-count');
    if (progress) progress.textContent = done.size + '/' + activityIds.length;
  }

  document.addEventListener('click', event => {
    const topic = event.target.closest('[data-lab-open]');
    if (topic) {
      active = topic.dataset.labOpen;
      refresh();
      const heading = document.querySelector('[data-lab-activity="' + active + '"] h2');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    }
    if (event.target.closest('[data-lab-submit]')) {
      const section = document.getElementById('student-submission');
      if (!section) return;
      const target = section.querySelector('input[name="student"]') || section.querySelector('h2');
      target.tabIndex = target.matches('input') ? 0 : -1;
      target.focus();
    }
  });

  function selection(form, key, question, correct) {
    const input = form.elements.namedItem(key);
    return {
      question,
      selected: input.selectedOptions[0].textContent,
      correct: correct === undefined ? null : input.value === correct,
    };
  }

  return {activityTitle, results, record, navigation, refresh, selection};
})();
