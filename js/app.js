/**
 * UMBRA REX — Application Controller
 * Manages opening animation, multi-device navigation, dynamic catalogue/size-chart rendering,
 * PWA install prompt, Service Worker registration, and discreet Owner Portal access.
 */

import { PUBLIC_GOOGLE_FORM_URL } from './config.js';
import { escapeHtml } from './security.js';
import { getSiteConfig } from './store.js';
import { initVirtualStudio } from './virtual-studio.js';
import { initOrderTracker } from './tracker.js';
import { initAdminPortal } from './admin.js';

function showToast(message, isError = false) {
  const el = document.getElementById('app-toast');
  if (!el) return;
  el.textContent = message;
  el.style.borderColor = isError ? 'rgba(226, 100, 100, 0.7)' : 'var(--gold-border-strong)';
  el.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.hidden = true;
  }, 4200);
}

let activeSizeChartView = 'both';
let latestSiteCfg = null;

function renderSingleSizeTable(chart) {
  if (!chart || !Array.isArray(chart.rows)) return '';
  const rowsHtml = chart.rows
    .map(
      (row) => `
      <tr>
        <td><strong>${escapeHtml(row.size)}</strong></td>
        <td>${escapeHtml(row.chest)}</td>
        <td>${escapeHtml(row.waist)}</td>
        <td>${escapeHtml(row.hips)}</td>
      </tr>
    `
    )
    .join('');

  return `
    <div class="royal-card" style="padding:20px;">
      <h4 style="font-family:var(--font-display);margin:0 0 12px;color:var(--gold-bright);font-size:1.05rem;">${escapeHtml(chart.title)}</h4>
      <div class="table-scroll">
        <table class="royal-table" style="min-width:340px;" aria-label="${escapeHtml(chart.title)}">
          <thead>
            <tr>
              <th>Size</th>
              <th>${escapeHtml(chart.chestLabel || 'Chest')}</th>
              <th>Waist</th>
              <th>Hips</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </div>
  `;
}

function renderCatalogueAndSizeChart(siteCfg) {
  latestSiteCfg = siteCfg;
  const catGrid = document.getElementById('catalogue-grid');
  const scContainer = document.getElementById('size-chart-container');
  const sizeNotice = document.getElementById('size-chart-notice');
  const sizeUnit = document.getElementById('size-chart-unit');
  const supportEl = document.getElementById('support-info-line');

  if (catGrid && Array.isArray(siteCfg.catalogue)) {
    catGrid.innerHTML = siteCfg.catalogue
      .map(
        (item) => `
        <article class="product-card">
          ${item.image ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" style="width:100%;height:240px;object-fit:cover;border-radius:10px;margin-bottom:12px;border:1px solid var(--gold-border-strong);" loading="lazy" />` : ''}
          <span class="product-tag">${escapeHtml(item.category)}</span>
          <h3>${escapeHtml(item.name)}</h3>
          <p class="product-meta"><strong>Sizes:</strong> ${escapeHtml((item.sizes || []).join(', '))}</p>
          <p class="product-meta"><strong>Colours:</strong> ${escapeHtml((item.colours || []).join(', '))}</p>
          <p class="product-meta"><strong>Pricing:</strong> ${escapeHtml(item.priceLabel || 'Confirmed in Official Order Form')}</p>
          ${item.notes ? `<p class="product-meta" style="color:var(--ink-muted);">${escapeHtml(item.notes)}</p>` : ''}
          <div style="margin-top:auto;padding-top:10px;display:flex;gap:10px;flex-wrap:wrap;">
            <a class="btn btn-royal btn-sm" href="${PUBLIC_GOOGLE_FORM_URL}" target="_blank" rel="noopener noreferrer">SHOP NOW</a>
            <a class="btn btn-outline btn-sm" href="#virtual-studio" data-go-section="virtual-studio">Try Virtual Preview</a>
          </div>
        </article>
      `
      )
      .join('');
  }

  if (scContainer && siteCfg.sizeChart) {
    if (sizeNotice) sizeNotice.textContent = siteCfg.sizeChart.notice || '';
    if (sizeUnit) sizeUnit.textContent = siteCfg.sizeChart.unit ? `Unit: ${siteCfg.sizeChart.unit}` : '';
    const blocks = [];
    if (activeSizeChartView === 'both' || activeSizeChartView === 'mens') {
      blocks.push(renderSingleSizeTable(siteCfg.sizeChart.mens));
    }
    if (activeSizeChartView === 'both' || activeSizeChartView === 'womens') {
      blocks.push(renderSingleSizeTable(siteCfg.sizeChart.womens));
    }
    scContainer.className = activeSizeChartView === 'both' ? 'field-grid cols-2' : 'field-grid';
    scContainer.innerHTML = blocks.join('');
  }

  if (supportEl && siteCfg.supportInfo) {
    const channel = siteCfg.supportInfo.supportChannel ? ` · Support: ${siteCfg.supportInfo.supportChannel}` : '';
    supportEl.textContent = `${siteCfg.supportInfo.supportNote || ''}${channel}`;
  }
}

function initSizeChartTabs() {
  const tabs = document.getElementById('size-chart-tabs');
  tabs?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sc-view]');
    if (!btn) return;
    activeSizeChartView = btn.dataset.scView;
    tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
    if (latestSiteCfg) renderCatalogueAndSizeChart(latestSiteCfg);
  });
}

function initOpeningAnimation(onFinish) {
  const overlay = document.getElementById('intro-overlay');
  const skipBtn = document.getElementById('intro-skip-btn');
  if (!overlay) {
    onFinish();
    return;
  }

  let closed = false;
  const finish = () => {
    if (closed) return;
    closed = true;
    overlay.classList.add('is-exiting');
    setTimeout(() => {
      overlay.hidden = true;
      onFinish();
    }, 520);
  };

  skipBtn?.addEventListener('click', finish);
  window.addEventListener(
    'keydown',
    (e) => {
      if (!closed && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
        finish();
      }
    },
    { once: true }
  );

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(finish, reduced ? 450 : 2300);
}

function initRouter() {
  const views = {
    home: document.getElementById('view-home'),
    track: document.getElementById('view-track'),
    admin: document.getElementById('view-admin')
  };

  function setActiveNav(routeKey, sectionId) {
    document.querySelectorAll('[data-route]').forEach((el) => {
      const hasSection = Boolean(el.dataset.section);
      const match =
        el.dataset.route === routeKey &&
        (sectionId ? el.dataset.section === sectionId : !hasSection);
      el.classList.toggle('is-active', match);
    });
  }

  function showView(viewKey, scrollTargetId = null) {
    Object.entries(views).forEach(([k, el]) => {
      if (el) el.hidden = k !== viewKey;
    });
    setActiveNav(viewKey, scrollTargetId);

    if (scrollTargetId) {
      requestAnimationFrame(() => {
        const target = document.getElementById(scrollTargetId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-route],[data-go-section]');
    if (!trigger) return;
    const route = trigger.dataset.route || 'home';
    const sec = trigger.dataset.section || trigger.dataset.goSection || null;
    if (trigger.tagName === 'A' && trigger.getAttribute('href')?.startsWith('#')) {
      e.preventDefault();
    }
    showView(route, sec);
  });

  // Hidden Owner Portal triggers:
  // 1) URL hash #/owner-portal
  // 2) Keyboard shortcut Ctrl+Shift+A
  // 3) 5 rapid clicks/taps on the footer royal crest emblem
  if (window.location.hash === '#/owner-portal') {
    showView('admin');
  }
  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#/owner-portal') {
      showView('admin');
    } else if (window.location.hash === '#track') {
      showView('track');
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      showView('admin');
    }
  });

  const crest = document.getElementById('footer-secret-crest');
  let tapCount = 0;
  let tapTimer = null;
  crest?.addEventListener('click', () => {
    tapCount += 1;
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => {
      tapCount = 0;
    }, 1800);
    if (tapCount >= 5) {
      tapCount = 0;
      showView('admin');
    }
  });

  return { showView };
}

function initPwaSupport() {
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  }

  let deferredPrompt = null;
  const installBtn = document.getElementById('pwa-install-btn');
  const guideBtn = document.getElementById('pwa-guide-btn');
  const modal = document.getElementById('install-guide-modal');
  const closeModalBtn = document.getElementById('install-guide-close');

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (!isStandalone && guideBtn) {
    guideBtn.hidden = false;
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.hidden = false;
    if (guideBtn) guideBtn.hidden = true;
  });

  installBtn?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.hidden = true;
  });

  guideBtn?.addEventListener('click', () => {
    if (modal) modal.hidden = false;
  });
  closeModalBtn?.addEventListener('click', () => {
    if (modal) modal.hidden = true;
  });
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.hidden = true;
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  // Enforce exact public Google Form Customer Link across all SHOP NOW buttons
  document.querySelectorAll('[data-shop-now]').forEach((btn) => {
    btn.setAttribute('href', PUBLIC_GOOGLE_FORM_URL);
    btn.setAttribute('target', '_blank');
    btn.setAttribute('rel', 'noopener noreferrer');
  });

  const siteCfg = await getSiteConfig();
  renderCatalogueAndSizeChart(siteCfg);
  initSizeChartTabs();

  initVirtualStudio({ onToast: showToast });
  const trackerState = initOrderTracker();
  const { showView } = initRouter();

  initAdminPortal({
    onToast: showToast,
    onSiteConfigChanged: renderCatalogueAndSizeChart
  });

  initPwaSupport();

  initOpeningAnimation(() => {
    const h = window.location.hash;
    if (trackerState?.autoTracked || h === '#track') {
      showView('track');
    } else if (h === '#/owner-portal') {
      showView('admin');
    } else if (h && h.startsWith('#') && document.getElementById(h.slice(1))) {
      showView('home', h.slice(1));
    }
  });
});
