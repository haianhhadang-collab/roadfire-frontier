// V45.19: play in landscape on phones (same behaviour as Steel Wildlands V192.1). Starting a race on a
// touch device asks for fullscreen and locks landscape; where the browser cannot lock (iPhone Safari),
// a "turn your phone" card pauses the race while the phone is upright.
(function () {
  'use strict';
  if (!matchMedia('(pointer: coarse)').matches) return;
  const H = () => window.RF_HOOK4515 || {};
  const G = {
    playing: () => H().state === 'playing', paused: () => H().state === 'paused',
    pause: () => H().pause(), resume: () => H().resume(), start: '#touchStart'
  };
  const L = (vi, en) => (H().lang === 'vn' ? vi : en);
  const portrait = () => innerHeight > innerWidth * 1.05;
  let keepPortrait = false, pausedByUs = false;
  try { keepPortrait = sessionStorage.getItem('roadfire.keepPortrait4519') === '1'; } catch (_) {}

  async function lockLandscape() {
    try {
      const el = document.documentElement;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        const fn = el.requestFullscreen || el.webkitRequestFullscreen;
        if (fn) await fn.call(el, { navigationUI: 'hide' });
      }
    } catch (_) {}
    try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (_) {}
    setTimeout(check, 400);
  }

  const card = document.createElement('div');
  card.id = 'rotate192'; card.hidden = true; card.setAttribute('role', 'dialog');
  card.innerHTML = '<div class="phone192" aria-hidden="true">📱</div><p class="t192"></p><div class="row192"><button type="button" class="turn192"></button><button type="button" class="keep192"></button></div>';
  document.body.appendChild(card);
  const text = () => {
    card.querySelector('.t192').textContent = L('Xoay ngang điện thoại để chơi', 'Turn your phone sideways to play');
    card.querySelector('.turn192').textContent = L('Xoay màn hình', 'Rotate screen');
    card.querySelector('.keep192').textContent = L('Chơi màn dọc', 'Keep portrait');
  };
  const on = (sel, fn) => { const b = card.querySelector(sel); b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); fn(); }); };
  on('.turn192', () => { lockLandscape(); });
  on('.keep192', () => { keepPortrait = true; try { sessionStorage.setItem('roadfire.keepPortrait4519', '1'); } catch (_) {} hide(); });

  function hide() {
    if (card.hidden) return;
    card.hidden = true;
    if (pausedByUs && G.paused()) { try { G.resume(); } catch (_) {} }
    pausedByUs = false;
  }
  function check() {
    const want = !keepPortrait && portrait() && (G.playing() || (G.paused() && pausedByUs));
    if (!want) { hide(); return; }
    if (card.hidden) {
      text(); card.hidden = false;
      if (G.playing()) { try { G.pause(); pausedByUs = G.paused(); } catch (_) {} }
    }
  }
  addEventListener('resize', () => setTimeout(check, 120));
  if (screen.orientation) screen.orientation.addEventListener?.('change', () => setTimeout(check, 120));
  setInterval(check, 700);

  // Ask for fullscreen + landscape when a race is started from the menu (needs the tap's user gesture).
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest(G.start); if (b && portrait() && !keepPortrait) lockLandscape(); }, true);
})();
