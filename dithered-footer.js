/**
 * Shared DitheredFooter component (ported from React Bits / shadcn DitheredFooter).
 */
(function (global) {
  function buildMarkup(opts) {
    const base = opts.baseHref || '';
    const brandHref = base || '#top';
    const playUrl = 'https://play.google.com/store/apps/details?id=com.bunbun.app';
    const privacyHref = 'privacy-policy.html';
    const columns = [
      {
        title: 'Product',
        links: [
          { label: 'Walkthrough', href: `${base}#walkthrough` },
          { label: 'Features', href: `${base}#features` },
          { label: 'Permissions', href: `${base}#permissions` },
          { label: 'Get on Google Play', href: playUrl, external: true }
        ]
      },
      {
        title: 'Capabilities',
        links: [
          { label: 'Reel & Shorts Guard', href: `${base}#walkthrough` },
          { label: 'YouTube Study Mode', href: `${base}#features` },
          { label: 'Timers & Auto DND', href: `${base}#features` },
          { label: 'Memos & Overlay', href: `${base}#walkthrough` }
        ]
      },
      {
        title: 'Anantvyom',
        links: [
          { label: 'anantvyom.tech', href: 'https://anantvyom.tech', external: true },
          { label: 'bunbun.anantvyom.tech', href: 'https://bunbun.anantvyom.tech', external: true },
          { label: 'Privacy Policy', href: privacyHref },
          { label: 'bunbun@anantvyom.tech', href: 'mailto:bunbun@anantvyom.tech' }
        ]
      }
    ];

    const colHtml = columns
      .map(
        col => `
      <nav aria-label="${col.title}">
        <p class="df-col-title">${col.title}</p>
        <ul class="df-col-list">
          ${col.links
            .map(
              l =>
                `<li><a href="${l.href}" class="df-link"${
                  l.external ? ' target="_blank" rel="noopener"' : ''
                }>${l.label}</a></li>`
            )
            .join('')}
        </ul>
      </nav>`
      )
      .join('');

    return `
      <div class="df-main">
        <div class="df-brand-col">
          <a href="${brandHref}" class="df-brand-link">
            <img src="assets/app-icon.webp" alt="BunBun" class="df-brand-icon" width="24" height="24">
            <span>BunBun</span>
          </a>
          <p class="df-tagline">Offline Android focus companion for blocking Reels &amp; Shorts, locking apps, and keeping private notes on your phone.</p>

          <form class="df-form" novalidate>
            <label for="df-email" class="df-label">Get release notes or reach support</label>
            <div class="df-input-row">
              <input
                id="df-email"
                type="email"
                required
                autocomplete="email"
                placeholder="you@example.com"
                class="df-input"
              >
              <button type="submit" class="df-submit">Notify me</button>
            </div>
            <p role="status" class="df-status-msg"></p>
          </form>
        </div>
        ${colHtml}
      </div>

      <div aria-hidden="true" class="df-band">
        <div class="df-field">
          <div class="df-dots"></div>
        </div>
        <p class="df-mark">BunBun</p>
      </div>

      <div class="df-bottom">
        <div class="df-bottom-inner">
          <div class="df-meta-group">
            <span>&copy; 2026 BunBun &middot; Made by <a href="https://anantvyom.tech" class="df-link" target="_blank" rel="noopener">Anantvyom</a></span>
            <a href="${privacyHref}" class="df-link">Privacy Policy</a>
            <a href="${base}#permissions" class="df-status-badge">
              <span class="df-status-dot" aria-hidden="true"></span>
              100% On-Device
            </a>
          </div>
          <div class="df-actions">
            <a href="${playUrl}" class="df-icon-btn" aria-label="BunBun on Google Play" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.609 1.814L13.792 12 3.61 22.186a1.99 1.99 0 0 1-.61-.912c-.22-.68-.22-1.46-.22-2.31V5.036c0-.85 0-1.63.22-2.31.14-.43.36-.75.61-.912zm1.414-.644l10.184 5.88-2.793 2.793-7.391-8.673zm0 21.66l7.391-8.673 2.793 2.793-10.184 5.88zm11.598-7.247l2.88-1.663c1.03-.596 1.03-1.564 0-2.16l-2.88-1.663-2.02 2.02 2.02 2.02z"/></svg>
            </a>
            <a href="https://anantvyom.tech" class="df-icon-btn" aria-label="Anantvyom Website" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
            </a>
            <a href="mailto:bunbun@anantvyom.tech" class="df-icon-btn" aria-label="Email bunbun@anantvyom.tech">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            </a>
            <span class="df-sep" aria-hidden="true"></span>
            <button type="button" class="df-top-btn">
              Back to top
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function mountDitheredFooter(footerEl, opts = {}) {
    if (!footerEl) return;
    footerEl.classList.add('df-footer');
    footerEl.innerHTML = buildMarkup(opts);

    const field = footerEl.querySelector('.df-field');
    const band = footerEl.querySelector('.df-band');
    const form = footerEl.querySelector('.df-form');
    const input = footerEl.querySelector('.df-input');
    const submitBtn = footerEl.querySelector('.df-submit');
    const statusMsg = footerEl.querySelector('.df-status-msg');
    const topBtn = footerEl.querySelector('.df-top-btn');
    let raf = 0;

    band?.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !field) return;
      const r = field.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        field.style.setProperty('--df-x', `${x}px`);
        field.style.setProperty('--df-y', `${y}px`);
        field.classList.add('df-lit');
      });
    });

    band?.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf);
      field?.classList.remove('df-lit');
    });

    input?.addEventListener('input', () => {
      if (statusMsg) statusMsg.textContent = '';
    });

    form?.addEventListener('submit', e => {
      e.preventDefault();
      if (!input || !input.checkValidity()) {
        statusMsg.textContent = 'Please enter a valid email address.';
        input?.focus();
        return;
      }
      const val = input.value.trim();
      submitBtn.disabled = true;
      const subject = encodeURIComponent('BunBun Release Updates');
      const body = encodeURIComponent(`Please notify me about new BunBun releases (${val}).`);
      statusMsg.textContent = 'Opening your mail app to subscribe via bunbun@anantvyom.tech.';
      input.value = '';
      submitBtn.disabled = false;
      const link = document.createElement('a');
      link.href = `mailto:bunbun@anantvyom.tech?subject=${subject}&body=${body}`;
      link.click();
    });

    topBtn?.addEventListener('click', () => {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  global.mountDitheredFooter = mountDitheredFooter;
})(window);
