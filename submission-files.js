'use strict';

const submissionFiles = (() => {
  const diagnosticName = 'Қысқа өзіндік тексеру';
  const studentCode = /^[A-Za-z0-9_-]{1,12}$/;
  const isScore = value => Number.isInteger(value) && value >= 0 && value <= 2;
  const isDate = value => typeof value === 'string' && value.length <= 48
    && Number.isFinite(Date.parse(value));

  function diagnosticEntry(attempt, student) {
    if (!attempt || attempt.name !== diagnosticName || !isDate(attempt.date)) return null;
    const match = /^Ғылыми: ([0-2])\/2; ағылшын мәтіні: ([0-2])\/2$/.exec(attempt.result);
    if (!match) return null;
    return normalize({
      kind: 'diagnostic',
      student,
      date: attempt.date,
      science: Number(match[1]),
      english: Number(match[2]),
      answers: attempt.answers ?? null,
    });
  }

  function normalize(entry) {
    if (!entry || typeof entry.student !== 'string' || !studentCode.test(entry.student)
      || !isDate(entry.date)) return null;
    const base = {kind: entry.kind, student: entry.student, date: entry.date};
    if (entry.kind === 'case') {
      if (typeof entry.task !== 'string' || !/^[a-z0-9-]{1,48}$/.test(entry.task)
        || typeof entry.text !== 'string' || !entry.text.trim()) return null;
      return {...base, task: entry.task, text: entry.text};
    }
    if (entry.kind === 'lab') {
      if (typeof entry.task !== 'string' || !/^[a-z0-9-]{1,48}$/.test(entry.task)
        || !Number.isInteger(entry.total) || entry.total < 1 || entry.total > 12
        || !Number.isInteger(entry.correct) || entry.correct < 0 || entry.correct > entry.total
        || !Array.isArray(entry.answers) || entry.answers.length > 16
        || !entry.answers.every(item => item && typeof item.question === 'string'
          && item.question.length > 0 && item.question.length <= 1000
          && typeof item.selected === 'string' && item.selected.length > 0
          && item.selected.length <= 1000
          && (item.correct === null || typeof item.correct === 'boolean'))) return null;
      const answers = entry.answers.map(({question, selected, correct}) => ({question, selected, correct}));
      const scored = answers.filter(answer => answer.correct !== null);
      if (answers.length && (scored.length !== entry.total
        || scored.filter(answer => answer.correct).length !== entry.correct)) return null;
      return {...base, task: entry.task, correct: entry.correct, total: entry.total, answers};
    }
    if (entry.kind !== 'diagnostic' || !isScore(entry.science) || !isScore(entry.english)) {
      return null;
    }
    if (entry.answers === null) {
      return {...base, science: entry.science, english: entry.english, answers: null};
    }
    if (!Array.isArray(entry.answers) || entry.answers.length !== 4
      || !entry.answers.every(item => item && typeof item.question === 'string'
        && item.question.length > 0 && item.question.length <= 1000
        && typeof item.selected === 'string' && item.selected.length > 0
        && item.selected.length <= 1000 && typeof item.correct === 'boolean')) return null;

    const answers = entry.answers.map(({question, selected, correct}) => ({question, selected, correct}));
    const science = answers.slice(0, 2).filter(item => item.correct).length;
    const english = answers.slice(2).filter(item => item.correct).length;
    if (entry.science !== science || entry.english !== english) return null;
    return {...base, science, english, answers};
  }

  function packageWork(records, submissions) {
    return {
      format: 'BioEnglishPortfolio',
      version: 1,
      exportedAt: new Date().toISOString(),
      records,
      submissions,
    };
  }

  function activity(entry) {
    const {date, task} = entry;
    if (entry.kind === 'case') {
      return {date, ref: task, kind: 'legacy_case', section: 'case',
        task: cases.find(item => item.id === task)?.title || task, details: entry.text};
    }
    const details = (entry.answers || []).map(({question, selected}) => question + ' → ' + selected).join('\n');
    if (entry.kind === 'lab') {
      return {date, ref: task, kind: 'lab_result', section: 'lab', task: labJournal.activityTitle(task),
        result: entry.correct + '/' + entry.total, details};
    }
    return {date, ref: diagnosticName, kind: 'diagnostic_result', section: 'diagnostic', task: diagnosticName,
      result: `Ғылыми: ${entry.science}/2 · Ағылшынша: ${entry.english}/2`, details};
  }

  function readPackage(data, validRecord) {
    if (!data || data.format !== 'BioEnglishPortfolio' || data.version !== 1
      || !Array.isArray(data.records) || data.records.length > 1000
      || !data.records.every(validRecord)) return null;
    const entries = data.submissions === undefined ? [] : data.submissions;
    if (!Array.isArray(entries) || entries.length > 1000) return null;
    const submissions = entries.map(normalize);
    if (submissions.some(entry => entry === null)) return null;
    return {records: data.records, submissions};
  }

  function mergeWork(current, incoming, makeRecordId) {
    const records = current.records.slice();
    const ids = new Set(records.map(record => record.id));
    const workKey = record => {
      const {id, ...work} = record;
      return JSON.stringify(work);
    };
    const recordKeys = new Set(records.map(workKey));
    const submissions = new Map(current.submissions.map(entry => [JSON.stringify(entry), entry]));
    for (const batch of incoming) {
      for (const record of batch.records) {
        const key = workKey(record);
        if (recordKeys.has(key)) continue;
        const next = ids.has(record.id) ? {...record, id: makeRecordId()} : record;
        records.push(next);
        ids.add(next.id);
        recordKeys.add(key);
      }
      for (const entry of batch.submissions) {
        submissions.set(JSON.stringify(entry), entry);
      }
    }
    return {records, submissions: [...submissions.values()]};
  }

  return {diagnosticName, studentCode, diagnosticEntry, normalize, packageWork, activity, readPackage, mergeWork};
})();
