// V45.15: "Word gates" for ROADFIRE FRONTIER (LIT Education).
// A word is spoken and shown at the top. Three picture signs stand across three lanes ahead;
// drive through the matching picture for +10 hull and +50 score. A wrong picture costs 20% speed
// (never hull). Driving past all three only shows the answer. Uses lit-learn.js + lit-vocab.js and
// the RF_HOOK4515 window that index.html exposes; game physics and AI are unchanged.
(function () {
  'use strict';
  if (!window.LIT) return;
  const H = () => window.RF_HOOK4515;
  const SPAWN_Z = 95, HIT_Z = 2.35, HIT_X = 1.85, COOL_FIRST = 3, COOL_NEXT = 4, SIGN_Y = 1.25;
  const G = { on: false, active: null, cool: COOL_FIRST, flash: null, clock: 0 };
  const L = (vi, en) => (H() && H().lang === 'vi' ? vi : en);

  // ---------- UI ----------
  const css = document.createElement('style');
  css.textContent = `
#rfWordBanner{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 112px);transform:translateX(-50%);z-index:40;
 display:flex;align-items:center;gap:.45em;padding:.38em .95em;border:3px solid #ffcf4a;border-radius:999px;background:#fff8e6;
 color:#1b2433;font:700 clamp(18px,3.4vw,30px)/1.15 system-ui,"Segoe UI",sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.35);cursor:pointer}
#rfWordBanner[hidden],#rfWordNote[hidden]{display:none}
#rfWordBanner i{font-style:normal;font-weight:500;color:#8a5a00}
#rfWordNote{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 172px);transform:translateX(-50%);z-index:40;max-width:92vw;
 padding:.35em .9em;border-radius:12px;background:rgba(10,18,28,.86);color:#fff;font:600 clamp(14px,2.3vw,20px)/1.3 system-ui,sans-serif;
 text-align:center;pointer-events:none;animation:rfWordPop .25s ease-out}
#rfWordNote.ok{border:2px solid #37d67a}#rfWordNote.bad{border:2px solid #ff5a5a}
@keyframes rfWordPop{from{transform:translateX(-50%) scale(.85);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}
.rfWordPick{display:inline-flex;align-items:center;gap:.35em;margin-left:.6em;font-size:12px}
.rfWordPick select{font:inherit;padding:2px 4px;border-radius:6px}
.rfWordSummary{margin:.6em auto 0;padding:.6em .9em;max-width:34em;border-radius:12px;background:#fff8e6;color:#1b2433;text-align:left}
.rfWordSummary h3{margin:0 0 .3em;font-size:1em;color:#1b2433}.rfWordSummary p{margin:.2em 0;color:#1b2433}.rfWordSummary b{color:#d9480f}`;
  document.head.appendChild(css);

  const banner = document.createElement('button');
  banner.type = 'button'; banner.id = 'rfWordBanner'; banner.hidden = true; banner.setAttribute('aria-live', 'polite');
  banner.addEventListener('click', () => { if (G.active) LIT.say(G.active.word); });
  const note = document.createElement('div'); note.id = 'rfWordNote'; note.hidden = true; note.setAttribute('role', 'status');
  document.body.append(banner, note);
  let noteTimer = 0;
  function say(text, cls) {
    note.textContent = text; note.className = cls || ''; note.hidden = false;
    note.style.animation = 'none'; void note.offsetWidth; note.style.animation = '';
    clearTimeout(noteTimer); noteTimer = setTimeout(() => { note.hidden = true; }, 2600);
  }
  function showBanner(w) {
    banner.innerHTML = '<span>🔊</span><span>' + (LIT.lang === 'zh' ? '找' : 'Find') + ':</span> <b>' +
      (LIT.lang === 'zh' ? w.zh + '</b> <i>' + w.py + '</i>' : w.en + '</b>');
    banner.hidden = false;
  }
  const hideBanner = () => { banner.hidden = true; };

  (function menu() {
    const host = document.querySelector('#menu .lang232'); if (!host) return;
    const lab = document.createElement('label'); lab.className = 'rfWordPick';
    lab.append(document.createTextNode('Words'));
    const sel = document.createElement('select'); sel.id = 'rfWordLang'; sel.setAttribute('aria-label', 'Word learning');
    for (const [v, t] of [['off', 'Off'], ['en', 'English'], ['zh', '中文']]) { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.append(o); }
    sel.value = LIT.lang;
    sel.addEventListener('change', () => { LIT.setLang(sel.value); if (sel.value !== 'off') LIT.say(LIT.words[0]); });
    lab.append(sel); host.after(lab);
  })();

  // ---------- gameplay ----------
  function lanesNear(px, lanes) {
    let i = 0; for (let k = 0; k < lanes.length; k++) if (Math.abs(lanes[k] - px) < Math.abs(lanes[i] - px)) i = k;
    const start = Math.max(0, Math.min(lanes.length - 3, i - 1));
    return lanes.slice(start, start + 3);
  }
  function spawn() {
    const h = H(), word = LIT.next(); if (!word) return false;
    const lanes = lanesNear(h.x, h.LANES), objs = h.objects();
    for (let z = SPAWN_Z; z <= SPAWN_Z + 40; z += 8) {
      const clear = lanes.every(l => !objs.some(o => !o.dead && Math.abs(o.x - l) < 1.9 && Math.abs(o.z - z) < 14));
      if (!clear) continue;
      const opts = LIT.choices(word, 3);
      G.active = { word, z, tokens: opts.map((w, i) => ({ w, x: lanes[i] })) };
      showBanner(word); LIT.say(word);
      return true;
    }
    LIT.skip(word.id); return false;
  }
  function resolve(tok) {
    const h = H(), w = G.active.word, ok = tok.w.id === w.id, meaning = w.pic + ' ' + LIT.label(w) + ' = ' + w.vi;
    LIT.answer(w.id, ok);
    if (ok) {
      const before = h.hp; h.hp = h.hp + 10; h.score = h.score + 50;
      let wpn = ''; try { wpn = window.RF_ARSENAL?.reward?.() || ''; } catch (_) {}
      say('✓ ' + meaning + ' · +' + Math.round(h.hp - before) + ' HP · +50' + (wpn ? ' · ' + wpn : ''), 'ok');
    } else {
      h.speed = h.speed * .8;
      say('✗ ' + tok.w.pic + ' ' + L('chưa đúng. Đúng là ', 'is not it. Answer: ') + meaning, 'bad');
      setTimeout(() => LIT.say(w, .7), 350);
    }
    G.flash = { z: G.active.z, tokens: G.active.tokens, okId: w.id, hitId: tok.w.id, until: G.clock + .9 };
    G.active = null; G.cool = COOL_NEXT; hideBanner();
  }
  function miss() {
    const w = G.active.word; LIT.skip(w.id);
    say(L('Bỏ lỡ: ', 'Missed: ') + w.pic + ' ' + LIT.label(w) + ' = ' + w.vi);
    G.active = null; G.cool = COOL_NEXT; hideBanner();
  }

  const RF_WORDS = {
    start() {
      G.on = LIT.lang !== 'off'; G.active = null; G.flash = null; G.cool = COOL_FIRST; G.clock = 0;
      hideBanner(); note.hidden = true;
      document.querySelectorAll('.rfWordSummary').forEach(n => n.remove());
      if (G.on) LIT.startSession();
    },
    tick(dt) {
      if (!G.on || !(dt > 0)) return;
      const h = H(); if (!h || h.state !== 'playing') return;
      G.clock += dt;
      const move = (h.speed || 0) * dt;
      if (G.flash) G.flash.z -= move;
      if (!G.active) { G.cool -= dt; if (G.cool <= 0 && !spawn()) G.cool = 1; return; }
      const a = G.active, prev = a.z; a.z -= move;
      if (Math.abs(a.z) < HIT_Z || (prev > 0 && a.z <= 0)) {
        const tok = a.tokens.slice().sort((p, q) => Math.abs(p.x - h.x) - Math.abs(q.x - h.x))[0];
        if (tok && Math.abs(tok.x - h.x) < HIT_X) { resolve(tok); return; }
        if (a.z <= 0) { miss(); return; }
      }
      if (a.z < -4) miss();
    },
    draw(c, project, fw, fh) {
      if (!G.on) return;
      const h = H(); if (!h) return;
      const t = performance.now();
      const paint = (tok, z, ring, glow) => {
        if (z < 1 || z > 150) return;
        const X = h.roadCenter(z) + tok.x, p = project(X, SIGN_Y, z), e = project(X + 1.05, SIGN_Y, z);
        if (!p || !e) return;
        const r = Math.max(6, Math.min(fh * .22, Math.abs(e[0] - p[0])));
        c.save();
        if (glow) { c.globalAlpha = .22 + .12 * Math.sin(t * .008); c.fillStyle = ring; c.beginPath(); c.arc(p[0], p[1], r * 1.25, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; }
        const g = project(X, 0, z); if (g) { c.strokeStyle = 'rgba(30,30,30,.8)'; c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.moveTo(p[0], p[1] + r); c.lineTo(g[0], g[1]); c.stroke(); }
        c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fill();
        c.lineWidth = Math.max(2, r * .14); c.strokeStyle = ring; c.stroke();
        c.font = Math.round(r * 1.2) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(tok.w.pic, p[0], p[1] + r * .05);
        c.restore();
      };
      // far signs first so near ones overlap them
      if (G.active) for (const tok of G.active.tokens) paint(tok, G.active.z, '#ffcf4a', true);
      else if (G.flash && G.clock < G.flash.until) {
        for (const tok of G.flash.tokens) {
          const good = tok.w.id === G.flash.okId, hit = tok.w.id === G.flash.hitId;
          if (good || hit) paint(tok, Math.max(G.flash.z, 4), good ? '#37d67a' : '#ff5a5a', good);
        }
      }
    },
    end() {
      const was = G.on; G.on = false; G.active = null; hideBanner();
      if (!was) return;
      setTimeout(() => {
        const host = document.getElementById('results'); if (!host) return;
        document.querySelectorAll('.rfWordSummary').forEach(n => n.remove());
        const s = LIT.session, missed = [...s.missed].map(id => LIT.byId.get(id)).filter(Boolean);
        const box = document.createElement('div'); box.className = 'rfWordSummary';
        box.innerHTML = '<h3>' + L('Học từ', 'Words') + ' · ' + (LIT.lang === 'zh' ? '中文' : 'English') + '</h3>' +
          '<p>' + L('Đúng', 'Right') + ' <b>' + s.right + '</b> · ' + L('Sai', 'Wrong') + ' <b>' + s.wrong + '</b> · ' + L('Đã thuộc', 'Known') + ' <b>' + LIT.known() + '</b>/' + LIT.words.length + '</p>' +
          (missed.length ? '<p>' + L('Ôn lại: ', 'Review: ') + missed.map(w => w.pic + ' ' + LIT.label(w) + ' – ' + w.vi).join(' · ') + '</p>' : '');
        host.after(box);
      }, 0);
    },
    get state() { return G; }
  };
  window.RF_WORDS = RF_WORDS;
})();
