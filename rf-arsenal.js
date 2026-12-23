// V45.17/V45.18: Special weapons ("Arsenal") for Roadfire Frontier.
// Weapon crates roll toward the car on the road, and a correct word-gate answer also gives one.
// Specials fire together with the main gun (they use no bullets or rockets) while charges last:
//   🚀 homing missile · ✨ seeker rounds · 💥 cluster bomb · 🔥 fire shell · ❄️ ice shell.
// Projectiles home on hostile vehicles only (never civilians or allies). Uses RF_HOOK4515. V45.18: some enemies ahead get specials and fire them back at the player.
(function () {
  'use strict';
  const H = () => window.RF_HOOK4515;
  const L = (vi, en) => (H() && H().lang === 'vn' ? vi : en);
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const W = {
    missile: { icon: '🚀', vi: 'Tên lửa đuổi', en: 'Homing missile', charges: 3, cool: 1.0, vz: 62, life: 3.2, steer: 32, dmg: 6, src: 'rocket', color: '#ff8a3c' },
    seeker:  { icon: '✨', vi: 'Đạn đuổi',     en: 'Seeker rounds',  charges: 5, cool: .55, vz: 85, life: 1.6, steer: 32, dmg: 1.5, src: 'gun', color: '#7df9ff' },
    cluster: { icon: '💥', vi: 'Đạn chùm',     en: 'Cluster bomb',   charges: 2, cool: 1.2, vz: 60, life: 1.0, steer: 22, dmg: 2, src: 'other', color: '#ffd84a' },
    flame:   { icon: '🔥', vi: 'Đạn lửa',      en: 'Fire shell',     charges: 4, cool: .7,  vz: 70, life: 1.8, steer: 28, dmg: 1.5, src: 'gun', color: '#ff5a24' },
    ice:     { icon: '❄️', vi: 'Đạn băng',     en: 'Ice shell',      charges: 4, cool: .7,  vz: 70, life: 1.8, steer: 28, dmg: 1, src: 'gun', color: '#8fd8ff' }
  };
  const ORDER = ['missile', 'seeker', 'cluster', 'flame', 'ice'];
  const HOSTILE = new Set(['enemy', 'rear', 'truck', 'boss', 'heli']);
  const name = t => W[t].icon + ' ' + L(W[t].vi, W[t].en);
  const A = { ai: true, eproj: [], aiClock: 12, pBurn: 0, pFreeze: 0, on: false, inv: {}, cur: null, cool: 0, crate: null, crateCool: 6, proj: [], bomblets: [], patches: [], frost: [], flash: 0, clock: 0 };
  const hostile = o => o && !o.dead && HOSTILE.has(o.type) && !o.ally220;

  function foes() { const h = H(); return h ? h.objects().filter(hostile) : []; }
  function pickTarget(px, pz, maxZ = 95) {
    let best = null, bs = Infinity;
    for (const o of foes()) {
      const dz = o.z - pz; if (dz < 2 || o.z > maxZ) continue;
      const s = dz + Math.abs(o.x - px) * 3; if (s < bs) { bs = s; best = o; }
    }
    return best;
  }
  function hit(o, amount, src) { const h = H(); try { return h.hit(o, amount, src); } catch (_) { return false; } }
  function boom(x, z, col, n, sound) { const h = H(); try { h.burst(x, z, col, n); } catch (_) {} if (sound) try { h.sound(sound, z, clampN((x - h.x) / 10, -1, 1)); } catch (_) {} }

  // ---------- launch ----------
  function launch(type) {
    const h = H(), w = W[type], tgt = pickTarget(h.x, 2);
    const offs = type === 'seeker' ? [-1.1, 0, 1.1] : [0];
    for (const off of offs) A.proj.push({ type, x: h.x + off * .35, z: 2.4, vx: off * 2.5, vz: (h.speed || 0) + w.vz, life: w.life, tgt, y: .9 });
    try { h.sound(type === 'missile' || type === 'cluster' ? 'rocket' : 'gun', 0, 0); } catch (_) {}
    A.inv[type]--; if (A.inv[type] <= 0) { delete A.inv[type]; A.cur = ORDER.find(k => A.inv[k] > 0) || null; }
    A.cool = w.cool; chip(true);
  }

  // ---------- effects ----------
  function impact(p, o) {
    const w = W[p.type];
    if (o) hit(o, w.dmg, w.src);
    switch (p.type) {
      case 'missile':
        boom(p.x, p.z, 'orange', 24, 'rocketBlast');
        for (const f of foes()) if (f !== o && Math.abs(f.z - p.z) < 6 && Math.abs(f.x - p.x) < 3.6) hit(f, 2.5, 'other');
        break;
      case 'cluster':
        boom(p.x, p.z, 'yellow', 10, 'rocketBlast');
        for (let i = 0; i < 6; i++) A.bomblets.push({ x: p.x + rnd(-3.2, 3.2), z: p.z + rnd(-3, 5), t: .07 + i * .08 });
        break;
      case 'flame':
        if (o) o.burn4517 = Math.max(o.burn4517 || 0, 3.2);
        A.patches.push({ x: p.x, z: p.z, life: 2.6, max: 2.6 });
        boom(p.x, p.z, 'orange', 8);
        break;
      case 'ice':
        for (const f of foes()) if (f === o || (Math.abs(f.z - p.z) < 7 && Math.abs(f.x - p.x) < 4)) chill(f, f === o ? 3.2 : 1.8);
        A.frost.push({ x: p.x, z: p.z, life: .7, max: .7 });
        break;
      default:
        boom(p.x, p.z, 'yellow', 4);
    }
  }
  function chill(o, t) {
    if (!(o.freeze4517 > 0) && Number.isFinite(o.baseSpeed)) { o.baseSpeed *= .45; o.iceSlow4517 = true; }
    o.freeze4517 = Math.max(o.freeze4517 || 0, t);
  }
  function thaw(o) { if (o.iceSlow4517 && !o.dead && Number.isFinite(o.baseSpeed)) o.baseSpeed /= .45; o.iceSlow4517 = false; o.freeze4517 = 0; }

  // ---------- per-frame tick (start of update) ----------
  function tick(dt) {
    const h = H(); if (!A.on || !h || h.state !== 'playing' || !(dt > 0)) return;
    A.clock += dt; A.cool = Math.max(0, A.cool - dt); A.flash = Math.max(0, A.flash - dt);
    const armed = !h.armed || h.armed();
    if (armed && h.fire() && A.cur && A.inv[A.cur] > 0 && A.cool <= 0) launch(A.cur);
    const sp = h.speed || 0;
    for (const p of A.proj) {
      const w = W[p.type]; p.life -= dt;
      if (!hostile(p.tgt)) p.tgt = w.steer ? pickTarget(p.x, p.z) : null;
      if (p.tgt) {
        const t = p.tgt, ahead = Math.max(.4, t.z - p.z), close = Math.max(8, p.vz - sp);
        const want = clampN((t.x - p.x) / Math.max(.12, ahead / close), -w.steer, w.steer);
        p.vx += clampN(want - p.vx, -w.steer * 6 * dt, w.steer * 6 * dt);
      }
      p.x += p.vx * dt; p.z += (p.vz - sp) * dt;
      if (Math.abs(p.x) > 12) p.life = 0;
      let victim = null;
      for (const o of h.objects()) {
        if (o.dead || o.type === 'player') continue;
        if (Math.abs(o.z - p.z) < 2.4 && Math.abs(o.x - p.x) < 1.5) { if (hostile(o)) { victim = o; break; } if (o.type === 'civil' || o.ally220) { p.life = 0; break; } }
      }
      if (victim) { impact(p, victim); p.life = -1; }
      else if (p.life <= 0 && p.life > -1 && (p.type === 'cluster' || p.type === 'missile')) { impact(p, null); p.life = -1; }
      else if (p.z > 140) p.life = -1;
    }
    A.proj = A.proj.filter(p => p.life > 0);
    for (const b of A.bomblets) {
      b.z -= sp * dt; b.t -= dt;
      if (b.t <= 0) { boom(b.x, b.z, 'orange', 10, 'rocketBlast'); for (const f of foes()) if (Math.abs(f.z - b.z) < 3.4 && Math.abs(f.x - b.x) < 2.2) hit(f, 1.5, 'other'); }
    }
    A.bomblets = A.bomblets.filter(b => b.t > 0);
    for (const p of A.patches) { p.z -= sp * dt; p.life -= dt; for (const f of foes()) if (Math.abs(f.z - p.z) < 3 && Math.abs(f.x - p.x) < 2.2) f.burn4517 = Math.max(f.burn4517 || 0, 1.2); }
    A.patches = A.patches.filter(p => p.life > 0 && p.z > -6);
    for (const f of A.frost) { f.z -= sp * dt; f.life -= dt; } A.frost = A.frost.filter(f => f.life > 0);
    for (const o of h.objects()) {
      if (o.burn4517 > 0) {
        if (o.dead) { o.burn4517 = 0; continue; }
        o.burn4517 -= dt; o.burnAcc4517 = (o.burnAcc4517 || 0) + dt * .8;
        if (o.burnAcc4517 >= .4) { o.burnAcc4517 -= .4; hit(o, .4, 'other'); }
      }
      if (o.freeze4517 > 0) { o.freeze4517 -= dt; if (o.freeze4517 <= 0) thaw(o); }
    }
    if (A.ai && armed) aiTick(dt, h, sp);
    crates(dt, h, sp, armed);
    chip(false);
  }

  // ---------- AI enemies with specials (V45.18) ----------
  // From time to time an enemy ahead gets a special (red badge over the car) and fires it back at the
  // player. Damage is kept small; ice only slows the car for a moment, fire burns for about 2 s.
  const AI_HIT = { missile: 9, seeker: 2.5, cluster: 3, flame: 4, ice: 3 };
  function aiTick(dt, h, sp) {
    A.aiClock -= dt;
    if (A.aiClock <= 0) {
      A.aiClock = rnd(13, 19);
      const pool = foes().filter(o => o.z > 15 && o.z < 85 && !o.sp4518);
      const o = pool[Math.floor(Math.random() * pool.length)];
      if (o) o.sp4518 = { type: ORDER[Math.floor(Math.random() * ORDER.length)], n: 2, next: A.clock + 1.2 };
      else A.aiClock = 3;
    }
    for (const o of foes()) {
      const it = o.sp4518; if (!it) continue;
      if (o.z < 6 || o.z > 90 || A.clock < it.next) continue;
      const offs = it.type === 'seeker' ? [-1, 0, 1] : [0];
      for (const off of offs) A.eproj.push({ type: it.type, x: o.x + off * .4, z: o.z - 2.4, vx: off * 2, vz: sp - 40, life: 3, y: 1, enemy: true });
      try { h.sound(it.type === 'missile' || it.type === 'cluster' ? 'rocket' : 'gun', o.z, clampN((o.x - h.x) / 10, -1, 1)); } catch (_) {}
      it.n--; it.next = A.clock + 2.6; if (it.n <= 0) o.sp4518 = null;
    }
    for (const p of A.eproj) {
      p.life -= dt;
      const want = clampN((h.x - p.x) / Math.max(.15, p.z / 40), -14, 14);
      p.vx += clampN(want - p.vx, -40 * dt, 40 * dt);
      p.x += p.vx * dt; p.z += (p.vz - sp) * dt;
      if (Math.abs(p.z) < 2.2 && Math.abs(p.x - h.x) < 1.35) { aiHit(p, h); p.life = -1; continue; }
      if (p.z < -4) { if (p.type === 'cluster') aiHit(p, h, true); p.life = -1; }
    }
    A.eproj = A.eproj.filter(p => p.life > 0);
    if (A.pBurn > 0) { A.pBurn -= dt; A.pBurnAcc = (A.pBurnAcc || 0) + dt * 2; if (A.pBurnAcc >= 1) { A.pBurnAcc -= 1; try { h.hurtPlayer(1, 0); } catch (_) {} } }
    if (A.pFreeze > 0) { A.pFreeze -= dt; h.speed = h.speed * Math.pow(.55, dt); }
  }
  function aiHit(p, h, nearMiss) {
    const side = Math.sign(p.x - h.x) || 1;
    if (!nearMiss) try { h.hurtPlayer(AI_HIT[p.type], side); } catch (_) {}
    boom(p.x, p.z, p.type === 'ice' ? 'blue' : 'orange', p.type === 'missile' ? 16 : 8, p.type === 'missile' || p.type === 'cluster' ? 'rocketBlast' : null);
    if (p.type === 'cluster') for (let i = 0; i < 4; i++) setTimeout(() => { try { const hh = H(); if (hh.state === 'playing') { if (Math.random() < .5) hh.hurtPlayer(1.5, side); hh.burst(hh.x + rnd(-2.5, 2.5), rnd(-1, 3), hh.C ? 'orange' : 'orange', 8); } } catch (_) {} }, 90 * (i + 1));
    if (p.type === 'flame') A.pBurn = Math.max(A.pBurn, 2);
    if (p.type === 'ice') { A.pFreeze = Math.max(A.pFreeze, 1.3); A.frost.push({ x: h.x, z: 1, life: .7, max: .7 }); }
  }

  // ---------- crates ----------
  function crates(dt, h, sp, armed) {
    if (!armed) { A.crate = null; return; }
    if (!A.crate) {
      A.crateCool -= dt; if (A.crateCool > 0) return;
      const lanes = h.LANES.filter(l => !h.objects().some(o => !o.dead && Math.abs(o.x - l) < 2 && Math.abs(o.z - 95) < 14));
      if (!lanes.length) { A.crateCool = 1; return; }
      A.crate = { x: lanes[Math.floor(Math.random() * lanes.length)], z: 95, type: ORDER[Math.floor(Math.random() * ORDER.length)] };
      return;
    }
    const k = A.crate, prev = k.z; k.z -= sp * dt;
    if ((Math.abs(k.z) < 2.35 || (prev > 0 && k.z <= 0)) && Math.abs(k.x - h.x) < 1.7) { grant(k.type, true); A.crate = null; A.crateCool = rnd(8, 12); return; }
    if (k.z < -4) { A.crate = null; A.crateCool = rnd(3, 5); }
  }
  function grant(type, say) {
    const w = W[type]; A.inv[type] = (A.inv[type] || 0) + w.charges; A.cur = type; A.flash = 1.2;
    if (say) note(L('Vũ khí: ', 'Weapon: ') + name(type) + ' ×' + A.inv[type]);
    try { H().sound('pickup', 0, 0); } catch (_) {}
    chip(true);
    return w.icon + ' ×' + A.inv[type];
  }

  // ---------- HUD ----------
  let el = null, html = '', noteEl = null, noteT = 0;
  function note(t) {
    if (!noteEl) { noteEl = document.createElement('div'); noteEl.id = 'rfArsenalNote'; document.body.appendChild(noteEl); }
    noteEl.textContent = t; noteEl.hidden = false; clearTimeout(noteT); noteT = setTimeout(() => { noteEl.hidden = true; }, 1800);
  }
  function chip(force) {
    if (!el) {
      const host = document.getElementById('gearReadout'); if (!host) return;
      el = document.createElement('button'); el.type = 'button'; el.id = 'rfArsenal'; el.hidden = true;
      el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); cycle(); });
      host.after(el);
    }
    const show = A.on && !!A.cur;
    if (el.hidden !== !show) el.hidden = !show;
    if (!show) return;
    const others = ORDER.filter(k => k !== A.cur && A.inv[k] > 0).map(k => W[k].icon + A.inv[k]).join(' ');
    const t = '<b>' + W[A.cur].icon + ' ×' + A.inv[A.cur] + '</b>' + (others ? ' <small>' + others + '</small>' : '');
    if (force || t !== html) { el.innerHTML = t; html = t; el.title = L('Đổi vũ khí đặc biệt (Q)', 'Switch special weapon (Q)'); }
    el.classList.toggle('flash4517', A.flash > 0);
  }
  function cycle() {
    const have = ORDER.filter(k => A.inv[k] > 0); if (!have.length) return;
    A.cur = have[(have.indexOf(A.cur) + 1) % have.length];
    note(name(A.cur) + ' ×' + A.inv[A.cur]); chip(true);
  }
  addEventListener('keydown', e => { if (e.code === 'KeyQ' && !e.repeat && A.on && H() && H().state === 'playing') cycle(); });

  // ---------- drawing on the fx overlay ----------
  function draw(c, project) {
    const h = H(); if (!A.on || !h) return;
    const t = performance.now();
    const P = (x, y, z) => (z < .8 || z > 150) ? null : project(h.roadCenter(z) + x, y, z);
    const size = (x, y, z, m) => { const a = P(x, y, z), b = P(x + m, y, z); return a && b ? [a, Math.abs(b[0] - a[0])] : null; };
    c.save();
    for (const p of A.patches) {
      const k = p.life / p.max;
      for (let i = 0; i < 6; i++) {
        const q = size(p.x + Math.cos(i * 2.4) * 1.3, .15 + .25 * Math.abs(Math.sin(t * .01 + i)), p.z + Math.sin(i * 2.4) * 1.4, .55); if (!q) continue;
        c.fillStyle = i % 2 ? `rgba(255,120,30,${.7 * k})` : `rgba(255,215,90,${.7 * k})`;
        c.beginPath(); c.ellipse(q[0][0], q[0][1], q[1] * .7, q[1], 0, 0, Math.PI * 2); c.fill();
      }
    }
    for (const f of A.frost) {
      const q = size(f.x, .6, f.z, 2 + (1 - f.life / f.max) * 3); if (!q) continue;
      c.strokeStyle = `rgba(200,243,255,${f.life / f.max})`; c.lineWidth = Math.max(2, q[1] * .08);
      c.beginPath(); c.arc(q[0][0], q[0][1], q[1], 0, Math.PI * 2); c.stroke();
    }
    for (const o of h.objects()) {
      if (o.dead) continue;
      if (o.burn4517 > 0) for (let i = 0; i < 4; i++) {
        const q = size(o.x + (i - 1.5) * .6, 1.3 + .3 * Math.sin(t * .02 + i), o.z, .5); if (!q) continue;
        c.fillStyle = i % 2 ? 'rgba(255,110,30,.8)' : 'rgba(255,220,90,.85)';
        c.beginPath(); c.ellipse(q[0][0], q[0][1], q[1] * .5, q[1], 0, 0, Math.PI * 2); c.fill();
      }
      if (o.freeze4517 > 0) {
        const q = size(o.x, 1, o.z, 1.7); if (!q) continue;
        c.fillStyle = 'rgba(170,225,255,.38)'; c.beginPath(); c.arc(q[0][0], q[0][1], q[1], 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(235,250,255,.9)'; c.lineWidth = Math.max(1.5, q[1] * .06);
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(q[0][0] + Math.cos(a) * q[1] * .4, q[0][1] + Math.sin(a) * q[1] * .4); c.lineTo(q[0][0] + Math.cos(a) * q[1], q[0][1] + Math.sin(a) * q[1]); c.stroke(); }
      }
    }
    for (const o of foes()) if (o.sp4518) {
      const q = size(o.x, 2.4 + Math.sin(t * .008) * .1, o.z, .55); if (!q) continue;
      const r = Math.max(7, Math.min(40, q[1]));
      c.fillStyle = 'rgba(120,20,20,.88)'; c.beginPath(); c.arc(q[0][0], q[0][1], r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#ff6a50'; c.lineWidth = Math.max(1.5, r * .12); c.stroke();
      c.font = Math.round(r * 1.2) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(W[o.sp4518.type].icon, q[0][0], q[0][1] + r * .05);
    }
    if (A.pBurn > 0 || A.pFreeze > 0) {
      const q = size(h.x, .9, 2.6, 1.3);
      if (q) { c.fillStyle = A.pFreeze > 0 ? 'rgba(170,225,255,.30)' : 'rgba(255,120,30,.28)'; c.beginPath(); c.arc(q[0][0], q[0][1], q[1], 0, Math.PI * 2); c.fill(); }
    }
    for (const p of [...A.proj, ...A.eproj]) {
      const w = W[p.type], q = size(p.x, p.y, p.z, p.type === 'seeker' ? .18 : .32); if (!q) continue;
      const r = Math.max(2, q[1]);
      c.globalAlpha = .55; c.fillStyle = w.color; c.beginPath(); c.arc(q[0][0], q[0][1], r * 2.2, 0, Math.PI * 2); c.fill();
      const tail = P(p.x - p.vx * .06, p.y, p.z + (p.enemy ? 2.2 : -2.2));
      if (tail) { c.strokeStyle = p.type === 'missile' ? 'rgba(220,220,215,.6)' : w.color; c.lineWidth = r * 1.2; c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.lineTo(tail[0], tail[1]); c.stroke(); }
      c.globalAlpha = 1; c.fillStyle = p.type === 'ice' ? '#effcff' : p.type === 'flame' ? '#ffe0a0' : '#ffffff';
      c.beginPath(); c.arc(q[0][0], q[0][1], r, 0, Math.PI * 2); c.fill();
    }
    if (A.crate) {
      const k = A.crate, w = W[k.type], q = size(k.x, .9 + Math.sin(t * .006) * .08, k.z, .95);
      if (q) {
        const r = Math.max(5, Math.min(140, q[1]));
        c.globalAlpha = .28 + .14 * Math.sin(t * .01); c.fillStyle = w.color; c.beginPath(); c.arc(q[0][0], q[0][1], r * 1.5, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
        c.fillStyle = '#2b3138'; c.fillRect(q[0][0] - r, q[0][1] - r, r * 2, r * 2);
        c.strokeStyle = w.color; c.lineWidth = Math.max(2, r * .14); c.strokeRect(q[0][0] - r * .9, q[0][1] - r * .9, r * 1.8, r * 1.8);
        c.font = Math.round(r * 1.25) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(w.icon, q[0][0], q[0][1] + r * .06);
      }
    }
    c.restore();
  }

  window.RF_ARSENAL = {
    start() {
      for (const o of (H()?.objects() || [])) if (o.freeze4517 > 0) thaw(o);
      A.on = true; A.inv = {}; A.cur = null; A.cool = 0; A.crate = null; A.crateCool = 6; A.proj = []; A.bomblets = []; A.patches = []; A.frost = []; A.clock = 0; A.eproj = []; A.aiClock = 12; A.pBurn = 0; A.pFreeze = 0;
      chip(true);
    },
    end() { A.on = false; A.crate = null; A.proj = []; A.eproj = []; chip(true); },
    tick, draw,
    reward() { if (!A.on) return ''; return grant(ORDER[Math.floor(Math.random() * ORDER.length)], false); },
    give: grant, get state() { return A; }, W, ORDER
  };
})();
