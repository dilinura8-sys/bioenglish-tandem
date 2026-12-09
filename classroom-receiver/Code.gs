/** @OnlyCurrentDoc */

const SITE = 'https://dilinura8-sys.github.io/bioenglish-tandem/';
const LOG = 'Оқу әрекеттері';
const ROSTER = 'Оқушы кодтары';
const ACTIVE = 'Белсенді';
const READY = 'BIO_READY';
const MEMBER_PREFIX = 'BIO_MEMBER_';
const QUEUE_PREFIX = 'BIO_QUEUE_';
// Script properties allow 9 KB per value and 500 KB per store.
const CHUNK_SIZE = 7500;
const QUEUE_BUDGET = 390000;
const SYNC_BATCH = 100;
const TEACHER_ACCESS = 'BIO_TACCESS_';
const TEACHER_QUERY = 'BIO_TQUERY_';
const TEACHER_TOKEN = /^TV-[0-9a-f]{64}$/;
const TEACHER_SESSION_MS = 8 * 60 * 60 * 1000;
const TEACHER_QUERY_TTL = 180;
const EVENT_LABELS = Object.freeze({
  open: 'Бетті ашты',
  lesson_complete: 'Тақырыпты оқып аяқтады',
  tab: 'Сабақ бөлімін ауыстырды',
  help: 'Оқу қолдауын қолданды',
  support_level: 'Оқу жолын таңдады',
  lab_action: 'Зертханада әрекет жасады',
  lab_result: 'Зертхананы тексерді',
  quiz_result: 'Тақырыптық тестті орындады',
  diagnostic_result: 'Диагностиканы орындады',
  written_saved: 'Жазбаша жауапты сақтады',
  legacy_case: 'Кейс жауабын сақтады',
  speaking_saved: 'Ағылшынша мәтінін сақтады',
  speaking_action: 'Ауызша тәжірибе жасады',
  glossary_action: 'Сөздікті қолданды',
  choice: 'Жауапты немесе шартты таңдады',
  display: 'Қолжетімділік баптауын өзгертті',
  reading: 'Мәтінді тыңдады',
});
const SUBMITTED_WORK = new Set([
  EVENT_LABELS.diagnostic_result, EVENT_LABELS.quiz_result, EVENT_LABELS.lab_result,
  EVENT_LABELS.written_saved, EVENT_LABELS.legacy_case, EVENT_LABELS.speaking_saved,
]);

function onOpen() {
  SpreadsheetApp.getUi().createMenu('BioEnglish Tandem')
    .addItem('Журналды дайындау', 'prepareClassroom')
    .addItem('Оқушы сілтемелерін жасау', 'createStudentLinks')
    .addItem('Журналды жаңарту', 'syncClassroomJournal')
    .addSeparator()
    .addItem('Сайтқа кіруді растау', 'approveTeacherSite')
    .addToUi();
}

function approveTeacherSite() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book?.getSheetByName(LOG)) throw new Error('Бұл пәрменді сынып журналынан ашыңыз.');
  const ui = SpreadsheetApp.getUi();
  const answer = ui.prompt('Сайтқа кіруді растау',
    'Өзіңіз ашқан BioEnglish Tandem сайтындағы «Оқушы жауаптары» бөлімінен көшірілген растау кодын енгізіңіз.',
    ui.ButtonSet.OK_CANCEL);
  if (answer.getSelectedButton() !== ui.Button.OK) return;
  const key = answer.getResponseText().trim();
  if (!TEACHER_TOKEN.test(key)) {
    ui.alert('Растау коды қате. Сайттағы кодты толық көшіріңіз.');
    return;
  }

  const properties = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const now = Date.now();
    const stored = properties.getProperties();
    const sessions = Object.keys(stored).filter(name => name.startsWith(TEACHER_ACCESS))
      .sort((a, b) => Number(stored[b]) - Number(stored[a]));
    for (const name of sessions) {
      if (Number(stored[name]) <= now) properties.deleteProperty(name);
    }
    for (const name of sessions.filter(name => Number(stored[name]) > now).slice(11)) {
      properties.deleteProperty(name);
    }
    properties.setProperty(TEACHER_ACCESS + tokenHash_(key), String(now + TEACHER_SESSION_MS));
  } finally {
    lock.releaseLock();
  }
  ui.alert('Осы браузерге 8 сағатқа рұқсат берілді. Сайтқа оралып, «Жауаптарды ашу» батырмасын басыңыз.');
}

function prepareClassroom() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Скриптті журналға байланған редактордан іске қосыңыз.');
  const log = setUpSheet_(book, LOG,
    ['Қабылданған уақыт', 'Сынып', 'Оқушы коды', 'Әрекет', 'Бөлім', 'Тапсырма', 'Нәтиже', 'Жауап немесе мәлімет', 'Оқушының уақыты', 'Жазба коды'],
    [164, 92, 116, 214, 174, 225, 105, 530, 163, 123]);
  if (!log.getFilter()) log.getRange(1, 1, log.getMaxRows(), 10).createFilter();
  log.hideColumns(10);
  const roster = setUpSheet_(book, ROSTER,
    ['Сынып', 'Оқушы коды', 'Оқушының жеке сілтемесі', 'Күйі', 'Кілт хэші'],
    [112, 127, 600, 122, 135]);
  roster.hideColumns(5);
  roster.getRange('B2').setNote('Мысалы: O01. Бір сыныптағы әр оқушыға жеке код беріңіз.');
  roster.getRange('D2').setNote('Сілтемені тоқтату үшін күйін «Тоқтатылды» деп өзгертіңіз.');
  SpreadsheetApp.flush();
  syncClassroomJournal();
}

function setUpSheet_(book, name, headers, widths) {
  const sheet = book.getSheetByName(name) || book.insertSheet(name);
  const line = sheet.getRange(1, 1, 1, headers.length);
  const current = line.getDisplayValues()[0];
  if (current.some(Boolean) && current.some((label, i) => label !== headers[i])) {
    throw new Error('Осындай атауы бар парақтың бағандары журналға сәйкес келмейді.');
  }
  line.setValues([headers]).setBackground('#174c40').setFontColor('#ffffff')
    .setFontWeight('bold').setFontSize(11).setVerticalAlignment('middle');
  sheet.setRowHeight(1, 32);
  sheet.setFrozenRows(1);
  widths.forEach((width, i) => sheet.setColumnWidth(i + 1, width));
  return sheet;
}

function createStudentLinks() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const roster = book?.getSheetByName(ROSTER);
  if (!roster || roster.getLastRow() < 2) {
    SpreadsheetApp.getUi().alert('«Оқушы кодтары» парағына сынып пен оқушы кодын енгізіңіз.');
    return;
  }
  const range = roster.getRange(2, 1, roster.getLastRow() - 1, 5);
  const values = range.getDisplayValues();
  const used = new Set();
  const invitations = [];
  for (let i = 0; i < values.length; i++) {
    const [rawClass, rawStudent, link, status, hash] = values[i];
    const className = rawClass.trim();
    const student = rawStudent.trim();
    if (!className && !student) continue;
    if (!className || className.length > 32 || !/^[a-zA-Z0-9_-]{1,12}$/.test(student)) {
      throw new Error('Оқушы коды немесе сынып атауы дұрыс емес. Жол: ' + (i + 2));
    }
    const identity = className + ':' + student.toUpperCase();
    if (used.has(identity)) throw new Error('Бір сыныптағы код қайталанған. Жол: ' + (i + 2));
    used.add(identity);
    if (hash || link || status === 'Тоқтатылды') continue;
    const key = [Utilities.getUuid(), Utilities.getUuid()].join('').replace(/-/g, '');
    invitations.push({row: i + 2, values: [SITE + '?v=classroom-live1#join/' + key, ACTIVE, tokenHash_(key)]});
  }
  for (const invitation of invitations) {
    roster.getRange(invitation.row, 3, 1, 3).setValues([invitation.values]);
  }
  SpreadsheetApp.flush();
  syncClassroomJournal();
  SpreadsheetApp.getUi().alert('Жаңа жеке сілтемелер саны: ' + invitations.length);
}

function doGet() {
  return json_({ok: true, protocol: 1});
}

function doPost(request) {
  const input = request && request.postData && request.postData.contents;
  if (typeof input !== 'string' || input.length > 175000) return json_({ok: false, reason: 'payload'});
  let body;
  try { body = JSON.parse(input); }
  catch (_) { return json_({ok: false, reason: 'payload'}); }
  if (!body || body.protocol !== 1 || typeof body.key !== 'string') {
    return json_({ok: false, reason: 'membership'});
  }
  if (body.operation === 'teacher-read' || body.operation === 'teacher-close') return teacherRead_(body);
  if (!/^[0-9a-f]{64}$/.test(body.key)) return json_({ok: false, reason: 'membership'});
  if (body.operation !== 'join' && body.operation !== 'append') return json_({ok: false, reason: 'payload'});

  const properties = PropertiesService.getScriptProperties();
  const membership = MEMBER_PREFIX + tokenHash_(body.key);
  if (!properties.getProperty(READY)) return json_({ok: false, reason: 'unconfigured'});
  const registration = properties.getProperty(membership);
  if (!registration) return json_({ok: false, reason: 'membership'});
  if (body.operation === 'join') return json_({ok: true, ...JSON.parse(registration)});
  if (!Array.isArray(body.events) || !body.events.length || body.events.length > 12) {
    return json_({ok: false, reason: 'payload'});
  }
  const events = body.events.map(activity_);
  if (events.some(event => !event)) return json_({ok: false, reason: 'payload'});

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return json_({ok: false, reason: 'retry'});
  try {
    const stored = properties.getProperties();
    if (!stored[membership]) return json_({ok: false, reason: 'membership'});
    const member = JSON.parse(stored[membership]);
    let occupied = Object.keys(stored).reduce((size, name) => {
      const bytes = name.startsWith(MEMBER_PREFIX) ? stored[name].length * 3 : stored[name].length;
      return size + name.length + bytes;
    }, 0);
    const additions = {};
    const accepted = new Set();
    const received = Date.now();
    for (const event of events) {
      const name = QUEUE_PREFIX + event.id;
      if (!stored[name] && !additions[name]) {
        const data = Utilities.newBlob(JSON.stringify({member, event}), 'application/json');
        const packed = Utilities.base64Encode(Utilities.gzip(data).getBytes());
        const chunks = packed.match(new RegExp('.{1,' + CHUNK_SIZE + '}', 'g'));
        const marker = received + ':' + chunks.length;
        const size = name.length + marker.length + packed.length + chunks.length * (name.length + 4);
        if (occupied + size > QUEUE_BUDGET) break;
        occupied += size;
        additions[name] = marker;
        chunks.forEach((chunk, index) => { additions[name + ':' + index] = chunk; });
      }
      accepted.add(event.id);
    }
    if (Object.keys(additions).length) properties.setProperties(additions);
    return json_(accepted.size ? {ok: true, accepted: [...accepted]} : {ok: false, reason: 'retry'});
  } catch (_) {
    return json_({ok: false, reason: 'retry'});
  } finally {
    lock.releaseLock();
  }
}

function teacherRead_(body) {
  if (!TEACHER_TOKEN.test(body.key)) return json_({ok: false, reason: 'teacher-access'});
  const properties = PropertiesService.getScriptProperties();
  const access = TEACHER_ACCESS + tokenHash_(body.key);
  if (!(Number(properties.getProperty(access)) > Date.now())) {
    return json_({ok: false, reason: 'teacher-access'});
  }
  if (body.operation === 'teacher-close') {
    properties.deleteProperty(access);
    return json_({ok: true});
  }
  const {student, before, requestId} = body;
  if (typeof student !== 'string' || !/^[A-Za-z0-9_-]{0,12}$/.test(student)
    || !Number.isInteger(before) || before < 0 || before > 10000000
    || typeof requestId !== 'string' || !/^[0-9a-f-]{36}$/.test(requestId)) {
    return json_({ok: false, reason: 'payload'});
  }

  const query = TEACHER_QUERY + tokenHash_(JSON.stringify([body.key, student, before, requestId]));
  const cache = CacheService.getScriptCache();
  const count = Number(cache.get(query));
  if (count > 0) {
    const names = Array.from({length: count}, (_, index) => query + ':' + index);
    const cached = cache.getAll(names);
    if (names.every(name => cached[name])) {
      const bytes = Utilities.newBlob(Utilities.base64Decode(names.map(name => cached[name]).join('')), 'application/gzip');
      const response = Utilities.ungzip(bytes).getDataAsString('UTF-8');
      return json_({ok: true, ...JSON.parse(response)});
    }
  }

  if (properties.getProperty(query)) return json_({ok: true, waiting: true});
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return json_({ok: true, waiting: true});
  try {
    const stored = properties.getProperties();
    if (!(Number(stored[access]) > Date.now())) return json_({ok: false, reason: 'teacher-access'});
    const queued = Object.keys(stored).filter(name => name.startsWith(TEACHER_QUERY));
    if (!stored[query] && queued.length < 12) {
      properties.setProperty(query, JSON.stringify({student, before, at: Date.now(), access}));
    }
    return json_({ok: true, waiting: true});
  } finally {
    lock.releaseLock();
  }
}

function respondToTeacherQueries_(log, properties, stored) {
  const queued = Object.keys(stored).filter(name => name.startsWith(TEACHER_QUERY)).slice(0, 4);
  if (!queued.length) return;
  const cache = CacheService.getScriptCache();
  const now = Date.now();
  for (const query of queued) {
    const {student, before, at, access} = JSON.parse(stored[query]);
    if (now - at <= TEACHER_QUERY_TTL * 1000 && Number(stored[access]) > now) {
      const response = readTeacherPage_(log, student, before);
      const bytes = Utilities.gzip(Utilities.newBlob(JSON.stringify(response), 'application/json')).getBytes();
      const chunks = Utilities.base64Encode(bytes).match(/.{1,65000}/g);
      const values = {[query]: String(chunks.length)};
      chunks.forEach((chunk, i) => { values[query + ':' + i] = chunk; });
      cache.putAll(values, TEACHER_QUERY_TTL);
    }
    properties.deleteProperty(query);
  }
}

function readTeacherPage_(log, student, before) {
  const end = before ? Math.min(before - 1, log.getLastRow()) : log.getLastRow();
  if (end < 2) return {rows: [], next: 0};
  const start = Math.max(2, end - 299);
  const values = log.getRange(start, 1, end - start + 1, 9).getDisplayValues();
  const rows = [];
  for (let index = values.length - 1; index >= 0; index--) {
    const [received, className, code, kind, section, task, score, answer, completed] = values[index];
    if (SUBMITTED_WORK.has(kind) && (!student || code.toUpperCase() === student.toUpperCase())) {
      rows.push({received, className, student: code, kind, section, task, score, answer, completed});
      if (rows.length === 12) return {rows, next: start + index > 2 ? start + index : 0};
    }
  }
  return {rows, next: start > 2 ? start : 0};
}

// A time-driven trigger runs this bound function in the teacher's workbook.
function syncClassroomJournal() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Бұл функция журналға байланған скриптте орындалады.');
  const roster = book.getSheetByName(ROSTER);
  const log = book.getSheetByName(LOG);
  if (!roster || !log) throw new Error('Алдымен журналды дайындаңыз.');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const stored = properties.getProperties();
    syncRoster_(properties, stored, roster);
    writeClassroomActivities_(log, properties, stored);
    respondToTeacherQueries_(log, properties, stored);
  } finally {
    lock.releaseLock();
  }
}

function writeClassroomActivities_(log, properties, stored) {
  const pending = Object.keys(stored)
    .filter(name => name.startsWith(QUEUE_PREFIX) && !name.includes(':'))
    .sort((a, b) => stored[a].localeCompare(stored[b]))
    .slice(0, SYNC_BATCH);
  if (!pending.length) return;

  const last = log.getLastRow();
  const known = new Set();
  if (last > 1) {
    const ids = pending.map(name => name.slice(QUEUE_PREFIX.length));
    const hits = log.getRange(2, 10, last - 1, 1)
      .createTextFinder('^(' + ids.join('|') + ')$').useRegularExpression(true).findAll();
    for (const cell of hits) known.add(cell.getDisplayValue());
  }
  const rows = [];
  const delivered = [];
  for (const name of pending) {
    const [received, count] = stored[name].split(':').map(Number);
    const parts = Array.from({length: count}, (_, index) => name + ':' + index);
    if (!known.has(name.slice(QUEUE_PREFIX.length))) {
      const packed = parts.map(part => stored[part]).join('');
      const bytes = Utilities.newBlob(Utilities.base64Decode(packed), 'application/gzip');
      const {member, event} = JSON.parse(Utilities.ungzip(bytes).getDataAsString('UTF-8'));
      rows.push([
        timestamp_(new Date(received)), safeCell_(member.className), safeCell_(member.student), EVENT_LABELS[event.kind],
        safeCell_(event.section), safeCell_(event.task), safeCell_(event.result),
        safeCell_(event.details), timestamp_(new Date(event.at)), event.id,
      ]);
    }
    delivered.push(...parts, name);
  }
  if (rows.length) {
    if (last + rows.length > log.getMaxRows()) {
      log.insertRowsAfter(log.getMaxRows(), Math.max(1000, rows.length));
    }
    log.getRange(last + 1, 1, rows.length, 10).setValues(rows);
    SpreadsheetApp.flush();
  }
  for (const name of delivered) properties.deleteProperty(name);
}

function syncRoster_(properties, stored, roster) {
  const last = roster.getLastRow();
  const values = last > 1 ? roster.getRange(2, 1, last - 1, 5).getDisplayValues() : [];
  const active = {[READY]: '1'};
  for (const [rawClass, rawStudent, , status, hash] of values) {
    const className = rawClass.trim();
    const student = rawStudent.trim();
    if (status === ACTIVE && className && className.length <= 32
      && /^[a-zA-Z0-9_-]{1,12}$/.test(student) && /^[a-zA-Z0-9_-]{43}$/.test(hash)) {
      active[MEMBER_PREFIX + hash] = JSON.stringify({className, student});
    }
  }
  const changes = Object.fromEntries(Object.entries(active).filter(([name, value]) => stored[name] !== value));
  if (Object.keys(changes).length) properties.setProperties(changes);
  for (const name of Object.keys(stored)) {
    if (name.startsWith(MEMBER_PREFIX) && !active[name]) properties.deleteProperty(name);
  }
}

function activity_(event) {
  if (!event || typeof event.id !== 'string'
    || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(event.id)
    || !Object.prototype.hasOwnProperty.call(EVENT_LABELS, event.kind)
    || typeof event.at !== 'string' || event.at.length > 35 || !Number.isFinite(Date.parse(event.at))
    || typeof event.section !== 'string' || event.section.length > 80
    || typeof event.task !== 'string' || event.task.length > 220
    || typeof event.result !== 'string' || event.result.length > 180
    || typeof event.details !== 'string' || event.details.length > 42000) return null;
  const {id, kind, at, section, task, result, details} = event;
  return {id, kind, at, section, task, result, details};
}

function tokenHash_(key) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key)).replace(/=+$/, '');
}

function safeCell_(value) {
  const text = String(value);
  return /^\s*[=+\-@]/.test(text) ? "'" + text : text;
}

function timestamp_(date) {
  return Utilities.formatDate(date, 'Asia/Qyzylorda', 'yyyy-MM-dd HH:mm:ss');
}

function json_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
