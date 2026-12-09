'use strict';

(() => {
  const classroom = window.bioEnglishClassroom;
  if (!classroom?.journal) return;

  const route = '#teacher-answers';
  const storageKey = 'bioenglish-teacher-view-v1';
  const tokenPattern = /^TV-[0-9a-f]{64}$/;
  const state = {token: '', authorized: false, student: '', history: [0], page: null, message: '', busy: false};
  let version = 0;
  let refreshTimer;

  try { state.token = sessionStorage.getItem(storageKey) || ''; } catch (_) {}
  if (!tokenPattern.test(state.token)) state.token = '';

  function panel() {
    if (!state.authorized) return `<section class="panel classwork-panel">
      <h2>Мұғалімнің кіруі</h2>
      <ol>
        <li>Осы беттегі растау кодын көшіріңіз.</li>
        <li>Жеке Google Sheets журналында «BioEnglish Tandem» → «Сайтқа кіруді растау» пәрменін ашып, кодты енгізіңіз.</li>
        <li>Осы бетке оралып, «Жауаптарды ашу» батырмасын басыңыз.</li>
      </ol>
      <label for="teacher-view-code">Растау коды</label>
      <div class="help-buttons">
        <input id="teacher-view-code" class="teacher-view-code" type="text" value="${esc(state.token)}" readonly autocomplete="off" spellcheck="false">
        <button class="btn secondary" type="button" data-teacher-view="copy">Кодты көшіру</button>
      </div>
      <div class="help-buttons">
        <a class="btn secondary" href="${esc(classroom.journal)}" target="_blank" rel="noopener noreferrer">Google Sheets журналын ашу</a>
        <button class="btn" type="button" data-teacher-view="open" ${state.busy ? 'disabled' : ''}>Жауаптарды ашу</button>
      </div>
      <p role="status" id="teacher-view-status">${esc(state.message)}</p>
    </section>`;

    const rows = state.page?.rows || [];
    const content = rows.length ? rows.map((row, index) => `<details class="classwork-entry" ${index === 0 ? 'open' : ''}>
      <summary><strong>${esc(row.student)}</strong> · ${esc(row.task || row.kind)}${row.score ? ' · ' + esc(row.score) : ''}</summary>
      <p class="note">${[row.className, row.kind, row.completed || row.received].filter(Boolean).map(esc).join(' · ')}</p>
      ${row.answer ? `<p class="teacher-view-answer" data-user-text>${esc(row.answer)}</p>` : '<p class="note">Журналда осы жұмыстың нәтижесі сақталған.</p>'}
    </details>`).join('') : state.page ? '<p class="empty">Осы бетте тапсырылған жұмыс табылмады.</p>' : '';
    return `<section class="panel classwork-panel">
      <form id="teacher-answer-filter" class="portfolio-filter">
        <label>Оқушы коды<input name="student" value="${esc(state.student)}" maxlength="12" pattern="[A-Za-z0-9_\\-]*" placeholder="O01" autocomplete="off"></label>
        <button class="btn secondary" ${state.busy ? 'disabled' : ''}>Сүзу</button>
      </form>
      <div class="help-buttons">
        <button class="btn secondary" type="button" data-teacher-view="open" ${state.busy ? 'disabled' : ''}>Жауаптарды жаңарту</button>
        <button class="btn secondary" type="button" data-teacher-view="close">Мұғалім режимінен шығу</button>
      </div>
      <p role="status" id="teacher-view-status">${esc(state.message)}</p>
      <div aria-busy="${state.busy}">${content}</div>
      <div class="help-buttons">
        ${state.history.length > 1 ? `<button class="btn secondary" type="button" data-teacher-view="previous" ${state.busy ? 'disabled' : ''}>Алдыңғы бет</button>` : ''}
        ${state.page?.next ? `<button class="btn secondary" type="button" data-teacher-view="next" ${state.busy ? 'disabled' : ''}>Келесі бет</button>` : ''}
      </div>
    </section>`;
  }

  function draw() {
    if (location.hash !== route) return;
    if (!state.token) {
      state.token = 'TV-' + Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
      try { sessionStorage.setItem(storageKey, state.token); } catch (_) {}
    }
    $('#main').innerHTML = title('Оқушы жауаптары', 'Сынып журналына тапсырылған жұмыстар')
      + '<p><a class="text-link" href="#portfolio">Портфолиоға оралу</a></p>' + panel();
    $('#breadcrumb').textContent = 'Оқу кеңістігі / Оқушы жауаптары';
    document.title = 'Оқушы жауаптары · BioEnglish Tandem';
  }

  function report(message) {
    state.message = message;
    const status = $('#teacher-view-status');
    if (status) status.textContent = message;
  }

  function scheduleRefresh() {
    clearTimeout(refreshTimer);
    if (!state.authorized || state.history.length > 1 || location.hash !== route) return;
    refreshTimer = setTimeout(() => {
      if (document.visibilityState === 'visible') load(true);
      else scheduleRefresh();
    }, 90000);
  }

  async function load(background = false) {
    if (state.busy || location.hash !== route) return;
    const activeVersion = ++version;
    const payload = {
      protocol: 1, operation: 'teacher-read', key: state.token, student: state.student,
      before: state.history.at(-1), requestId: crypto.randomUUID(),
    };
    state.busy = true;
    if (!background) {
      state.message = 'Журналдағы жауаптар сұратылып жатыр.';
      draw();
    }
    try {
      const deadline = Date.now() + 100000;
      do {
        const result = await classroom.teacherRequest(payload);
        if (activeVersion !== version) return;
        if (result?.reason === 'teacher-access') {
          state.authorized = false;
          state.page = null;
          state.history = [0];
          state.message = 'Бұл браузерге рұқсат қажет. Кодты Google Sheets журналында растаңыз.';
          return;
        }
        if (!result?.ok) throw new Error('Journal unavailable');
        if (Array.isArray(result.rows)) {
          state.authorized = true;
          state.page = result;
          state.message = 'Журнал жаңартылды.';
          return;
        }
        if (result.waiting !== true) throw new Error('Unexpected journal response');
        if (!state.authorized) {
          state.authorized = true;
          state.message = 'Рұқсат расталды. Журналдың келесі жаңаруын күтіңіз.';
          draw();
        }
        await new Promise(resolve => setTimeout(resolve, 4000));
      } while (activeVersion === version && Date.now() < deadline);
      state.message = 'Журнал әлі жаңарып жатыр. «Жауаптарды жаңарту» батырмасын басып көріңіз.';
    } catch (_) {
      if (activeVersion === version) state.message = 'Журналмен байланыс орнамады. Қайта көріңіз.';
    } finally {
      if (activeVersion === version) {
        state.busy = false;
        draw();
        scheduleRefresh();
      }
    }
  }

  const previousRender = render;
  render = function renderWithTeacherAnswers() {
    previousRender();
    draw();
  };

  document.addEventListener('submit', event => {
    if (event.target.id !== 'teacher-answer-filter') return;
    event.preventDefault();
    state.student = String(new FormData(event.target).get('student')).trim();
    state.history = [0];
    state.page = null;
    load();
  });

  document.addEventListener('click', async event => {
    const action = event.target.closest('[data-teacher-view]')?.dataset.teacherView;
    if (!action) return;
    if (action === 'copy') {
      try {
        await navigator.clipboard.writeText(state.token);
        report('Код көшірілді. Оны Google Sheets журналына қойыңыз.');
      } catch (_) {
        $('#teacher-view-code').select();
        report('Белгіленген кодты көшіріңіз.');
      }
      return;
    }
    if (action === 'close') {
      const key = state.token;
      ++version;
      clearTimeout(refreshTimer);
      try { sessionStorage.removeItem(storageKey); } catch (_) {}
      Object.assign(state, {token: '', authorized: false, student: '', history: [0], page: null, message: '', busy: false});
      draw();
      classroom.teacherRequest({protocol: 1, operation: 'teacher-close', key}).catch(() => {});
      return;
    }
    if (action === 'next') state.history.push(state.page.next);
    if (action === 'previous') state.history.pop();
    load();
  });

  window.addEventListener('hashchange', () => {
    if (location.hash === route) {
      if (state.authorized) load(true);
      return;
    }
    ++version;
    state.busy = false;
    clearTimeout(refreshTimer);
  });
  draw();
})();
