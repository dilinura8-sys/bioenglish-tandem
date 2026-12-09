const SITE = 'https://dilinura8-sys.github.io/bioenglish-tandem/';
const SHEET_ID = 'BIOENGLISH_SPREADSHEET_ID';
const LOG = 'Оқу әрекеттері';
const ROSTER = 'Оқушы кодтары';
const ACTIVE = 'Белсенді';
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

function onOpen() {
  SpreadsheetApp.getUi().createMenu('BioEnglish Tandem')
    .addItem('Журналды дайындау', 'prepareClassroom')
    .addItem('Оқушы сілтемелерін жасау', 'createStudentLinks')
    .addToUi();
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
  PropertiesService.getScriptProperties().setProperty(SHEET_ID, book.getId());
  onOpen();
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
  let added = 0;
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
    if (hash) continue;
    if (link || status === 'Тоқтатылды') continue;
    const key = [Utilities.getUuid(), Utilities.getUuid()].join('').replace(/-/g, '');
    values[i] = [className, student, SITE + '?v=classroom1#join/' + key, ACTIVE, tokenHash_(key)];
    added++;
  }
  for (let i = 0; i < values.length; i++) {
    const [, , link, status, hash] = values[i];
    if (hash && !roster.getRange(i + 2, 5).getDisplayValue()) {
      roster.getRange(i + 2, 3, 1, 3).setValues([[link, status, hash]]);
    }
  }
  SpreadsheetApp.getUi().alert('Жаңа жеке сілтемелер саны: ' + added);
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
  if (!body || body.protocol !== 1 || typeof body.key !== 'string' || !/^[0-9a-f]{64}$/.test(body.key)) {
    return json_({ok: false, reason: 'membership'});
  }
  if (body.operation !== 'join' && body.operation !== 'append') return json_({ok: false, reason: 'payload'});

  const id = PropertiesService.getScriptProperties().getProperty(SHEET_ID);
  if (!id) return json_({ok: false, reason: 'unconfigured'});
  let lock;
  try {
    const book = SpreadsheetApp.openById(id);
    const member = memberForKey_(book, body.key);
    if (!member) return json_({ok: false, reason: 'membership'});
    if (body.operation === 'join') return json_({ok: true, ...member});

    if (!Array.isArray(body.events) || !body.events.length || body.events.length > 12) {
      return json_({ok: false, reason: 'payload'});
    }
    const events = body.events.map(activity_);
    if (events.some(event => !event)) return json_({ok: false, reason: 'payload'});

    lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) {
      lock = null;
      return json_({ok: false, reason: 'retry'});
    }
    const sheet = book.getSheetByName(LOG);
    const ids = [...new Set(events.map(event => event.id))];
    const known = new Set();
    const last = sheet.getLastRow();
    if (last > 1) {
      const hits = sheet.getRange(2, 10, last - 1, 1)
        .createTextFinder('^(' + ids.join('|') + ')$').useRegularExpression(true).findAll();
      for (const cell of hits) known.add(cell.getDisplayValue());
    }
    const acceptedAt = timestamp_(new Date());
    const rows = [];
    for (const event of events) {
      if (known.has(event.id)) continue;
      known.add(event.id);
      rows.push([
        acceptedAt, safeCell_(member.className), safeCell_(member.student), EVENT_LABELS[event.kind],
        safeCell_(event.section), safeCell_(event.task), safeCell_(event.result),
        safeCell_(event.details), timestamp_(new Date(event.at)), event.id,
      ]);
    }
    if (rows.length) {
      if (last + rows.length > sheet.getMaxRows()) {
        sheet.insertRowsAfter(sheet.getMaxRows(), Math.max(1000, rows.length));
      }
      sheet.getRange(last + 1, 1, rows.length, 10).setValues(rows);
      SpreadsheetApp.flush();
    }
    return json_({ok: true, accepted: ids});
  } catch (_) {
    return json_({ok: false, reason: 'retry'});
  } finally {
    if (lock) lock.releaseLock();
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
  return event;
}

function memberForKey_(book, key) {
  const roster = book.getSheetByName(ROSTER);
  if (!roster || roster.getLastRow() < 2) return null;
  const match = roster.getRange(2, 5, roster.getLastRow() - 1, 1)
    .createTextFinder(tokenHash_(key)).matchEntireCell(true).findNext();
  if (!match) return null;
  const [className, student, , status] = roster.getRange(match.getRow(), 1, 1, 4).getDisplayValues()[0];
  return className && /^[a-zA-Z0-9_-]{1,12}$/.test(student) && status === ACTIVE
    ? {className, student}
    : null;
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
