
  /* Visual Plus 11 — isolated UI effects. Observes the existing UI without handling game actions. */
  (() => {
    'use strict';
    const ui = document.getElementById('uiLayer');
    const overlay = document.getElementById('modalOverlay');
    const body = document.getElementById('modalBody');
    const title = document.getElementById('modalTitle');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!ui || !overlay || !body || !title) return;
    const easing = 'cubic-bezier(.22,.8,.25,1)';
    const animations = new WeakMap();
    function animate(el, frames, options) {
      if (!el || reduced.matches || typeof el.animate !== 'function') return;
      const old = animations.get(el);
      if (old) old.cancel();
      const a = el.animate(frames, options);
      animations.set(el, a);
      a.onfinish = () => { if (animations.get(el) === a) animations.delete(el); };
      return a;
    }
    const flashes = new Set();
    let pendingNav = false;
    document.addEventListener('click', event => {
      const target = event.target instanceof Element ? event.target : null;
      const control = target?.closest('button, [data-act]');
      if (!control || !control.closest('#uiLayer, #modalOverlay') ||
          control.matches(':disabled, [aria-disabled="true"]') || reduced.matches) return;
      const action = control.dataset.act || '';
      // Only explicit navigation gets a section transition; typing and purchases do not.
      if (action.startsWith('open-') || action === 'codex-filter') {
        pendingNav = true;
        // Clear after the mutation observer for this click has been queued.
        setTimeout(() => { pendingNav = false; }, 0);
      }
      if (typeof control.animate !== 'function') return;
      const r = control.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      const x = event.detail === 0 ? r.width / 2 : Math.max(0, Math.min(r.width, event.clientX-r.left));
      const y = event.detail === 0 ? r.height / 2 : Math.max(0, Math.min(r.height, event.clientY-r.top));
      const radius = Math.max(24, Math.hypot(r.width, r.height));
      const flash = document.createElement('div');
      flash.className = 'ui-click-flash';
      flash.setAttribute('aria-hidden', 'true');
      Object.assign(flash.style, { left: r.left+'px', top: r.top+'px', width: r.width+'px', height: r.height+'px',
        borderRadius: getComputedStyle(control).borderRadius, zIndex: control.closest('#modalOverlay') ? '41' : '39' });
      const light = document.createElement('span');
      Object.assign(light.style, { left: (x-radius)+'px', top: (y-radius)+'px', width: (radius*2)+'px', height: (radius*2)+'px' });
      flash.append(light);
      // The effect survives replacement of the HUD, and never captures input.
      while (flashes.size >= 8) { const first = flashes.values().next().value; first.remove(); flashes.delete(first); }
      flashes.add(flash); document.body.append(flash);
      const a = light.animate([{ transform:'scale(.06)', opacity:.8 }, { transform:'scale(1)', opacity:0 }],
        { duration: 330, easing });
      const cleanup = () => { flashes.delete(flash); flash.remove(); };
      a.onfinish = cleanup; a.oncancel = cleanup;
      setTimeout(cleanup, 450);
    }, { capture: true, passive: true });

    let wasOpen = overlay.classList.contains('open');
    let lastTitle = title.textContent;
    overlay.inert = !wasOpen;
    const modalObserver = new MutationObserver(records => {
      const isOpen = overlay.classList.contains('open');
      const changed = records.some(r => r.target === body);
      overlay.inert = !isOpen;
      if (isOpen && wasOpen && changed && (pendingNav || lastTitle !== title.textContent)) {
        animate(body, [{opacity:.65, transform:'translateY(5px)'}, {opacity:1,transform:'none'}],
          {duration:210,easing});
      }
      if (!isOpen) { const a=animations.get(body); if (a) a.cancel(); }
      wasOpen = isOpen; lastTitle = title.textContent;
      if (changed) pendingNav = false;
    });
    modalObserver.observe(overlay, {attributes:true, attributeFilter:['class']});
    modalObserver.observe(body, {childList:true});
    modalObserver.observe(title, {childList:true});

    // Animate only on real screen changes, not on the recurring battle HUD refresh.
    let lastView = '';
    const syncView = () => {
      const logo = ui.querySelector('.title-logo');
      const view = logo ? 'lobby' : ui.querySelector('.hud-bottom') ? 'battle' : '';
      if (!view || view === lastView) return;
      lastView = view;
      if (view === 'lobby') {
        const panel = ui.querySelector('.war-room');
        animate(panel, [{opacity:.2,transform:'translateY(9px) scale(.988)'},{opacity:1,transform:'none'}], {duration:280,easing});
        const buttons = panel?.querySelectorAll('.nav-grid > .btn') || [];
        buttons.forEach((b,i) => animate(b, [{opacity:.2,translate:'0 6px'},{opacity:1,translate:'0 0'}],
          {duration:200,delay:35+i*22,easing,fill:'backwards'}));
      } else {
        animate(ui.querySelector('.hud-bottom'), [{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:155,easing});
      }
    };
    new MutationObserver(syncView).observe(ui,{childList:true});
    syncView();
  })();
  