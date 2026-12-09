'use strict';

(() => {
  const config = bioEnglishClassroomConfig;
  const endpoint = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(config.endpoint)
    ? config.endpoint : '';
  const journal = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[A-Za-z0-9_-]+\/edit(?:[?#].*)?$/.test(config.journal)
    ? config.journal : '';
  const memberKey = 'bioenglish-classroom-member-v1';
  const eventPrefix = 'bioenglish-classroom-event-v1:';
  const temporary = new Map();
  const counter = new TextEncoder();
  const studentRoutes = new Set(['home','lessons','lesson','diagnostic','lab','cases','case','dictionary','speaking','portfolio','about']);
  let timer;
  let sending = false;
  let connecting = false;
  let retryDelay = 5000;
  let networkMessage = '';

  function getMember() {
    try {
      const member = JSON.parse(localStorage.getItem(memberKey));
      if (/^[0-9a-f]{64}$/.test(member?.key) && /^[a-zA-Z0-9_-]{1,12}$/.test(member.student)
        && typeof member.className === 'string') return member;
    } catch (_) {}
    return null;
  }

  function pending(key) {
    const items = new Map();
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const name = localStorage.key(i);
        if (!name?.startsWith(eventPrefix)) continue;
        let item;
        try { item = JSON.parse(localStorage.getItem(name)); } catch (_) { continue; }
        if (item?.key === key && typeof item.event?.id === 'string') items.set(name, item.event);
      }
    } catch (_) {}
    for (const [name, item] of temporary) {
      if (item.key === key) items.set(name, item.event);
    }
    return [...items.entries()].sort((a,b) => a[1].at.localeCompare(b[1].at));
  }

  function labelRoute(section) {
    return ({
      home:'Басты бет', lessons:'Тақырыптар', lesson:'Сабақ', diagnostic:'Диагностика',
      lab:'Интерактивті зертхана', cases:'Өмірде қолдан', case:'Кейс', dictionary:'Сөздік',
      speaking:'Айт', portfolio:'Портфолио', about:'Жоба туралы',
    })[section] || 'Оқу кеңістігі';
  }

  function route() {
    const [section, id] = (location.hash.slice(1) || 'home').split('/');
    return {section, id: id || ''};
  }

  function taskLabel(section, id) {
    if (section === 'lab') return labJournal.activityTitle(id);
    if (section === 'case') return cases.find(item => item.id === id)?.title || id;
    if (section === 'lesson' || section === 'speaking') return lessons.find(item => item.id === id)?.title || id;
    return id;
  }

  function record(kind, task = '', result = '', details = '', section = route().section) {
    const member = endpoint ? getMember() : null;
    if (!member || !studentRoutes.has(section)) return;
    enqueue(member, {id: crypto.randomUUID(), ...activity({kind, task, result, details, section})});
    schedule(2800);
    showStatus();
  }

  function activity({kind, task = '', result = '', details = '', section, date}) {
    return {
      at: date ? new Date(date).toISOString() : new Date().toISOString(), kind,
      section: labelRoute(section), task: String(task).slice(0,220), result: String(result).slice(0,180),
      details: String(details).slice(0,42000),
    };
  }

  function enqueue(member, event) {
    const item = {key: member.key, event};
    const name = eventPrefix + event.id;
    try { localStorage.setItem(name, JSON.stringify(item)); }
    catch (_) { temporary.set(name, item); }
  }

  async function sendSaved(items, {student, sendNow = false} = {}) {
    const member = endpoint ? getMember() : null;
    if (!member || (student && student !== member.student)) return {joined: false};
    const events = await Promise.all(items.map(async item => {
      const event = activity(item);
      // Use one journal identifier for the automatic and manual delivery of the same saved work.
      const source = JSON.stringify([member.key, item.kind, item.ref, event.at]);
      const hash = await crypto.subtle.digest('SHA-256', counter.encode(source));
      const hex = Array.from(new Uint8Array(hash).slice(0,16), byte => byte.toString(16).padStart(2,'0')).join('');
      const id = [hex.slice(0,8), hex.slice(8,12), hex.slice(12,16), hex.slice(16,20), hex.slice(20)].join('-');
      return {id, ...event};
    }));
    if (getMember()?.key !== member.key) return {joined: false};
    for (const event of events) enqueue(member, event);
    showStatus();
    if (sendNow) await flush();
    else schedule(2800);
    const queued = new Set(pending(member.key).map(([,event]) => event.id));
    return {joined: true, waiting: events.some(event => queued.has(event.id))};
  }

  function recordPage() {
    const {section,id} = route();
    if (studentRoutes.has(section)) record('open', taskLabel(section,id), '', '', section);
  }

  function schedule(delay) {
    if (timer || sending) return;
    timer = setTimeout(() => {
      timer = 0;
      flush();
    }, delay);
  }

  function request(body, keepalive = false) {
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 25000);
    return fetch(endpoint, {
      method: 'POST', headers: {'Content-Type':'text/plain;charset=UTF-8'},
      body, credentials:'omit', cache:'no-store', keepalive, signal: controller.signal,
    }).then(response => {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    }).finally(() => clearTimeout(deadline));
  }

  async function flush(leaving = false) {
    if (!endpoint || sending) return;
    const member = getMember();
    if (!member) return;
    const queue = pending(member.key);
    if (!queue.length) return;
    clearTimeout(timer);
    timer = 0;
    const batch = [];
    let length = 0;
    const budget = leaving ? 55000 : 155000;
    for (const entry of queue) {
      const size = counter.encode(JSON.stringify(entry[1])).length + 1;
      if (batch.length === 12 || (batch.length && length + size > budget)) break;
      if (leaving && !batch.length && size > budget) return;
      batch.push(entry);
      length += size;
    }
    const body = JSON.stringify({protocol: 1, operation:'append', key: member.key, events: batch.map(([,event]) => event)});
    sending = true;
    let nextDelay = 2800;
    try {
      const receipt = await request(body, leaving);
      if (receipt?.reason === 'membership') {
        networkMessage = 'Сынып сілтемесінің мерзімі тоқтатылған. Мұғалімнен жаңа сілтеме сұра.';
        return;
      }
      if (!receipt?.ok || !Array.isArray(receipt.accepted)) throw new Error('Unconfirmed records');
      const accepted = new Set(receipt.accepted);
      for (const [name,event] of batch) {
        if (!accepted.has(event.id)) continue;
        temporary.delete(name);
        try { localStorage.removeItem(name); } catch (_) {}
      }
      if (!batch.every(([,event]) => accepted.has(event.id))) throw new Error('Incomplete receipt');
      retryDelay = 5000;
      networkMessage = '';
    } catch (_) {
      networkMessage = 'Журналмен байланыс қалпына келгенде деректер жіберіледі.';
      nextDelay = retryDelay;
      retryDelay = Math.min(retryDelay * 2, 60000);
    } finally {
      sending = false;
      const active = getMember();
      if (active?.key !== member.key) networkMessage = '';
      showStatus();
      if (!leaving && active && !networkMessage.startsWith('Сынып сілтемесінің') && pending(active.key).length) schedule(nextDelay);
    }
  }

  function showStatus() {
    const member = getMember();
    for (const node of document.querySelectorAll('[data-classroom-status]')) {
      if (!member) continue;
      const remaining = pending(member.key).length;
      const status = networkMessage || (remaining ? 'Журналға жіберіліп жатыр.' : 'Оқу әрекеттері журналға тіркеледі.');
      if (node.textContent !== status) node.textContent = status;
    }
  }

  function showJoin(main, key) {
    const valid = /^[0-9a-f]{64}$/.test(key);
    main.innerHTML = title('Сыныпқа қосылу', 'Мұғалім жіберген жеке сілтемемен кір.')
      + `<section class="panel classwork-panel">
        <p>Сыныпқа қосылған соң тақырыптар, тесттер, зертхана және сақталған жауаптар оқушы кодыңмен мұғалімнің журналына түседі.</p>
        ${endpoint && valid
          ? `<button class="btn" type="button" id="classroom-join">Сыныпқа қосылу</button>`
          : `<p class="note">${!endpoint ? 'Сынып журналы әлі байланыстырылмаған.' : 'Жеке сілтеме толық ашылмады. Мұғалім жіберген сілтемені қайта аш.'}</p>`}
        <p id="classroom-join-status" role="status"></p>
      </section>`;
  }

  async function join(button) {
    const {id:key} = route();
    if (!endpoint || connecting || !/^[0-9a-f]{64}$/.test(key)) return;
    connecting = true;
    button.disabled = true;
    const feedback = $('#classroom-join-status');
    feedback.textContent = 'Сынып сілтемесі тексеріліп жатыр.';
    try {
      const response = await request(JSON.stringify({protocol: 1, operation:'join', key}));
      if (!response?.ok || !/^[a-zA-Z0-9_-]{1,12}$/.test(response.student)
        || typeof response.className !== 'string') {
        feedback.textContent = response?.reason === 'membership'
          ? 'Сілтеме жарамсыз немесе тоқтатылған. Мұғалімнен өз сілтемеңді сұра.'
          : 'Сынып журналы қазір қолжетімсіз. Кейін қайта қосылып көр.';
        return;
      }
      localStorage.setItem(memberKey, JSON.stringify({key, student:response.student, className:response.className}));
      networkMessage = '';
      history.replaceState(null, '', '#lessons');
      render();
      recordPage();
      flush();
    } catch (_) {
      feedback.textContent = 'Сыныппен байланыс орнамады. Қайта қосылып көр.';
    } finally {
      connecting = false;
      button.disabled = false;
    }
  }

  function classroomPanel(member) {
    return `<section class="panel classwork-panel">
      <h2>Сынып журналы</h2>
      <p><strong>${esc(member.className)} · ${esc(member.student)}</strong></p>
      <p data-classroom-status></p>
      <button class="btn secondary" type="button" id="classroom-leave">Сыныптан шығу</button>
      <p id="classroom-leave-status" role="status"></p>
    </section>`;
  }

  async function leave() {
    const delivery = flush();
    localStorage.removeItem(memberKey);
    networkMessage = '';
    history.replaceState(null, '', '#lessons');
    render();
    await delivery;
  }

  function teacherJournal() {
    return `<section class="panel classwork-panel" id="classroom-live">
      <h2>Автоматты сынып журналы</h2>
      <p>Жеке сілтемемен қосылған оқушылардың оқу әрекеттері Google Sheets журналына ретімен түседі.</p>
      <div class="help-buttons">
        <a class="btn" href="#teacher-answers">Оқушы жауаптарын сайтта ашу</a>
        <a class="btn secondary" href="${esc(journal)}" target="_blank" rel="noopener noreferrer">Google Sheets журналын ашу</a>
      </div>
    </section>`;
  }

  const originalRender = render;
  render = function renderWithClassroom() {
    originalRender();
    const {section,id} = route();
    const main = $('#main');
    const member = endpoint ? getMember() : null;
    if (section === 'join' || section === 'classroom') {
      if (section === 'classroom' && member) main.innerHTML = title('Менің сыныбым', '') + classroomPanel(member);
      else showJoin(main, id);
      $('#breadcrumb').textContent = 'Оқу кеңістігі / Сынып журналы';
      document.title = 'BioEnglish Tandem · Сынып журналы';
    } else if (journal && (section === 'portfolio' || section === 'teacher')) {
      main.querySelector('.page-title')?.insertAdjacentHTML('afterend', teacherJournal());
    }
    const badge = $('.top-actions [data-classroom-badge]');
    if (badge) badge.remove();
    if (member) {
      $('.top-actions')?.insertAdjacentHTML('afterbegin', `<a href="#classroom" class="text-link" data-classroom-badge>${esc(member.student)}</a>`);
      if (section !== 'join' && section !== 'classroom') {
        main.querySelector('.page-title')?.insertAdjacentHTML('afterend', '<p class="note" data-classroom-status></p>');
      }
    }
    showStatus();
  };

  document.addEventListener('click', event => {
    const element = event.target.closest('button,summary');
    if (!element) return;
    if (element.id === 'classroom-join') return void join(element);
    if (element.id === 'classroom-leave') return void leave();
    const {section,id} = route();
    const target = taskLabel(section,id);
    const d = element.dataset;
    if (d.action === 'complete') record('lesson_complete', target);
    if (d.action === 'lesson-tab') record('tab', target, d.tab);
    if (d.action === 'read' || d.action === 'listen') record('reading', target);
    if (d.action === 'help' || d.work === 'help') record('help', target, d.kind);
    if (d.work === 'level') record('support_level', target, d.level);
    if (['font-down','font-up','contrast','motion'].includes(d.action)) record('display', target, d.action);
    if (d.studySay) record('glossary_action', d.studySay, 'listen');
    if (d.studyLearned) record('glossary_action', d.studyLearned, element.getAttribute('aria-pressed') === 'true' ? 'learned' : 'unmarked');
    if (d.studyAction) record(section === 'speaking' ? 'speaking_action' : 'tab', target, d.studyAction);
    if (section === 'lab') {
      const activity = d.labOpen || element.closest('[data-lab-activity]')?.dataset.labActivity;
      const movement = d.cellPart || d.cellSpot || d.labPlus || d.virtualAction || d.action;
      if (d.labOpen || movement) record('lab_action', taskLabel('lab',activity || ''), d.labOpen ? 'open' : movement);
    }
  });

  document.addEventListener('change', event => {
    const input = event.target;
    const {section,id} = route();
    if (input.id === 'word-search') {
      // Log a completed search without collecting the free-text query.
      if (input.value.trim()) record('glossary_action', '', 'search');
      return;
    }
    if (input.id === 'learned-only') return void record('glossary_action', '', input.checked ? 'learned-filter' : 'all-terms');
    if (input.matches('select, input[type="radio"], input[type="range"], input[name="usedSupport"]')
      && input.closest('#main') && ['case','lesson','lab','diagnostic','speaking'].includes(section)) {
      const activity = input.closest('[data-lab-activity]')?.dataset.labActivity;
      const labels = input.selectedOptions?.[0]?.textContent?.trim();
      const choice = input.type === 'checkbox'
        ? (input.checked ? '✓ ' : '− ') + input.value
        : labels || input.value;
      const question = input.closest('fieldset')?.querySelector('legend')?.textContent?.trim();
      record('choice', activity ? taskLabel('lab',activity) : taskLabel(section,id),
        choice, question || input.name || input.id);
    }
  });

  document.addEventListener('drop', event => {
    const location = event.target.closest('[data-cell-spot]');
    if (location) {
      const part = event.dataTransfer?.getData('text/plain');
      if (['chloroplast','vacuole','wall','nucleus'].includes(part)) {
        record('lab_action', labJournal.activityTitle('cell-labels'), part + ' → ' + location.dataset.cellSpot);
      }
    }
  });
  window.addEventListener('hashchange', recordPage);
  window.addEventListener('online', () => flush());
  window.addEventListener('pagehide', () => flush(true));
  window.bioEnglishClassroom = {
    record, sendSaved, get student() { return endpoint ? getMember()?.student : null; },
    get journal() { return endpoint && journal; },
    teacherRequest: body => request(JSON.stringify(body)),
  };
  render();
  recordPage();
  if (endpoint) flush();
})();
