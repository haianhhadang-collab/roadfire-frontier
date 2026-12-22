// LIT Education: shared learning core (word picking, Leitner spaced repetition, speech).
// Game-agnostic: a game only calls LIT.setLang / LIT.next / LIT.choices / LIT.answer / LIT.say.
(function () {
  'use strict';
  const KEY = 'lit-srs-v1';
  const LANG_KEY = 'lit-learn-lang';
  const DAY = 86400000;
  const GAPS = [0, 1, 3, 7, 14, 30]; // box 1..5 -> days until next review
  const words = (window.LIT_VOCAB && window.LIT_VOCAB.words) || [];
  const byId = new Map(words.map(w => [w.id, w]));

  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  function loadAll() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!isObj(raw)) return {};
      const clean = {};
      for (const [lang, table] of Object.entries(raw)) {
        if (!isObj(table)) continue;
        clean[lang] = {};
        for (const [id, r] of Object.entries(table)) {
          if (!isObj(r) || !byId.has(id)) continue;
          const box = Math.min(5, Math.max(1, Math.round(+r.box) || 1));
          clean[lang][id] = { box, due: Number.isFinite(+r.due) ? +r.due : 0, right: Math.max(0, +r.right || 0), wrong: Math.max(0, +r.wrong || 0) };
        }
      }
      return clean;
    } catch (_) { return {}; }
  }
  let all = loadAll();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (_) {} }

  // V264: English is the default; a stored 'off' or 'zh' choice is respected.
  let lang = 'en';
  try { const v = localStorage.getItem(LANG_KEY); if (v === 'off' || v === 'zh') lang = v; } catch (_) {}

  const session = { right: 0, wrong: 0, seen: new Set(), missed: new Set(), retry: [] , last: null };
  const table = () => (all[lang] ||= {});

  function pick() {
    if (lang === 'off' || !words.length) return null;
    const now = Date.now(), t = table();
    // 1) words answered wrong in this race come back after ~60 s
    const ready = session.retry.findIndex(r => r.at <= now && r.id !== session.last);
    if (ready >= 0) { const id = session.retry.splice(ready, 1)[0].id; return byId.get(id); }
    // 2) words due for review (lowest box first), 3) new words, 4) anything not just shown
    const due = words.filter(w => t[w.id] && t[w.id].due <= now && w.id !== session.last).sort((a, b) => t[a.id].box - t[b.id].box || Math.random() - .5);
    if (due.length && Math.random() < .7) return due[0];
    const fresh = words.filter(w => !t[w.id] && w.id !== session.last);
    if (fresh.length) return fresh[Math.floor(Math.random() * fresh.length)];
    if (due.length) return due[0];
    const rest = words.filter(w => w.id !== session.last);
    return rest[Math.floor(Math.random() * rest.length)] || words[0];
  }

  // Distractors: prefer the same topic (harder, more useful), never the same picture.
  function choices(target, n = 3) {
    const same = words.filter(w => w.id !== target.id && w.topic === target.topic);
    const other = words.filter(w => w.id !== target.id && w.topic !== target.topic);
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const out = [target, ...shuffle(same).slice(0, n - 1)];
    for (const w of shuffle(other)) { if (out.length >= n) break; out.push(w); }
    return shuffle(out);
  }

  function answer(id, ok) {
    const w = byId.get(id); if (!w || lang === 'off') return;
    const t = table(), r = t[id] || { box: 1, due: 0, right: 0, wrong: 0 };
    if (ok) { r.box = Math.min(5, r.box + 1); r.right++; session.right++; }
    else { r.box = 1; r.wrong++; session.wrong++; session.missed.add(id); session.retry.push({ id, at: Date.now() + 60000 }); }
    r.due = Date.now() + GAPS[r.box] * DAY;
    t[id] = r; session.seen.add(id); session.last = id; save();
  }
  function skip(id) { session.last = id; session.retry.push({ id, at: Date.now() + 30000 }); }

  // Speech: Web Speech API. Silently does nothing where unsupported.
  function voiceFor(code) {
    try {
      const vs = speechSynthesis.getVoices();
      return vs.find(v => v.lang === code) || vs.find(v => v.lang && v.lang.replace('_', '-').startsWith(code.slice(0, 2))) || null;
    } catch (_) { return null; }
  }
  function say(w, rate) {
    if (!w || lang === 'off' || !('speechSynthesis' in window)) return;
    try {
      const code = lang === 'zh' ? 'zh-CN' : 'en-US';
      const u = new SpeechSynthesisUtterance(lang === 'zh' ? w.zh : w.en);
      u.lang = code; u.rate = rate || (lang === 'zh' ? .8 : .85);
      const v = voiceFor(code); if (v) u.voice = v;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (_) {}
  }
  if ('speechSynthesis' in window) try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch (_) {}

  function label(w) { return lang === 'zh' ? w.zh + ' ' + w.py : w.en; }
  function known() { const t = table(); return Object.values(t).filter(r => r.box >= 3).length; }

  window.LIT = {
    words, byId,
    get lang() { return lang; },
    setLang(v) { lang = v === 'en' || v === 'zh' ? v : 'off'; try { localStorage.setItem(LANG_KEY, lang); } catch (_) {} },
    startSession() { session.right = 0; session.wrong = 0; session.seen.clear(); session.missed.clear(); session.retry = []; session.last = null; },
    session, next: pick, choices, answer, skip, say, label, known
  };
})();
