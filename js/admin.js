/**
 * UMBRA REX — Hidden Owner / Admin Dashboard (Sections 6 & 7)
 * Not visible to ordinary customers in public navigation.
 */

import { ORDER_STAGES, PAYMENT_STATUSES } from './config.js';
import { escapeHtml, sanitizeExternalUrl } from './security.js';
import {
  createOrderAdmin,
  getFirebaseConfig,
  getSiteConfig,
  hasLocalAdminPasscode,
  isCloudConfigured,
  listAllOrdersAdmin,
  saveFirebaseConfig,
  saveSiteConfig,
  setupLocalAdminPasscode,
  signOutAdmin,
  updateOrderAdmin,
  verifyAdminSignIn
} from './store.js';

export function initAdminPortal({ onToast, onSiteConfigChanged }) {
  const authCard = document.getElementById('admin-auth-card');
  const workspaceEl = document.getElementById('admin-workspace');
  const authForm = document.getElementById('admin-auth-form');
  const authModeNote = document.getElementById('admin-auth-mode-note');
  const emailField = document.getElementById('admin-email-wrap');
  const emailInput = document.getElementById('admin-email');
  const passLabel = document.getElementById('admin-pass-label');
  const passInput = document.getElementById('admin-pass');
  const authBtn = document.getElementById('admin-auth-submit');
  const signOutBtn = document.getElementById('admin-signout');

  const tabButtons = document.querySelectorAll('[data-admin-tab]');
  const tabPanels = document.querySelectorAll('[data-admin-panel]');

  const createForm = document.getElementById('admin-create-order-form');
  const orderSearchInput = document.getElementById('admin-order-search');
  const sampleOrderBtn = document.getElementById('admin-create-sample');
  const orderListEl = document.getElementById('admin-order-list');
  const editorEl = document.getElementById('admin-order-editor');

  const visualCatalogueEl = document.getElementById('admin-visual-catalogue');
  const visualSizeChartEl = document.getElementById('admin-visual-sizechart');
  const scUnitInput = document.getElementById('admin-sc-unit');
  const scNoticeInput = document.getElementById('admin-sc-notice');
  const catalogueEditor = document.getElementById('admin-catalogue-json');
  const sizeChartEditor = document.getElementById('admin-sizechart-json');
  const supportNoteInput = document.getElementById('admin-support-note');
  const supportChannelInput = document.getElementById('admin-support-channel');
  const saveConfigBtn = document.getElementById('admin-save-site-config');

  const fbConfigInput = document.getElementById('admin-firebase-json');
  const saveFbBtn = document.getElementById('admin-save-firebase');
  const clearFbBtn = document.getElementById('admin-clear-firebase');
  const backendBadge = document.getElementById('admin-backend-badge');

  let sessionActor = null;
  let cachedOrders = [];
  let selectedRef = null;
  let searchFilter = '';
  let loadedSiteConfig = null;

  function refreshAuthUi() {
    const cloud = isCloudConfigured();
    backendBadge.textContent = cloud ? 'Cloud Firestore Connected' : 'Local Secure Sandbox Mode';
    if (sampleOrderBtn) sampleOrderBtn.hidden = cloud;
    if (cloud) {
      emailField.hidden = false;
      emailInput.required = true;
      passLabel.textContent = 'Owner Password (Firebase Auth)';
      authBtn.textContent = 'Sign In to Cloud Admin';
      authModeNote.textContent = 'Cloud mode is active. Sign in with your Firebase Owner email and password.';
    } else {
      emailField.hidden = true;
      emailInput.required = false;
      const hasPass = hasLocalAdminPasscode();
      passLabel.textContent = hasPass ? 'Owner Passcode' : 'Create First-Time Owner Passcode (min 6 chars)';
      authBtn.textContent = hasPass ? 'Unlock Owner Dashboard' : 'Set Passcode & Open Dashboard';
      authModeNote.textContent = hasPass
        ? 'Local Secure Sandbox Mode active. Enter your Owner Passcode.'
        : 'First-time setup: create a private Owner Passcode (stored locally as a salted SHA-256 hash).';
    }
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.adminTab;
      tabButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      tabPanels.forEach((p) => {
        p.hidden = p.dataset.adminPanel !== target;
      });
    });
  });

  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const cloud = isCloudConfigured();
      if (!cloud && !hasLocalAdminPasscode()) {
        await setupLocalAdminPasscode(passInput.value);
        onToast('Owner passcode created securely.');
      }
      const res = await verifyAdminSignIn({
        email: emailInput.value.trim(),
        password: passInput.value,
        localPasscode: passInput.value
      });
      sessionActor = res.actor;
      passInput.value = '';
      authCard.hidden = true;
      workspaceEl.hidden = false;
      await loadDashboardData();
      onToast(`Signed in as ${sessionActor}.`);
    } catch (err) {
      onToast(err.message || 'Authentication failed.', true);
    }
  });

  signOutBtn.addEventListener('click', async () => {
    await signOutAdmin();
    sessionActor = null;
    workspaceEl.hidden = true;
    authCard.hidden = false;
    refreshAuthUi();
    onToast('Signed out of Owner Dashboard.');
  });

  async function loadDashboardData() {
    cachedOrders = await listAllOrdersAdmin();
    renderOrderList();
    if (selectedRef) {
      const found = cachedOrders.find((o) => o.orderRef === selectedRef);
      if (found) renderOrderEditor(found);
    }

    const siteCfg = await getSiteConfig();
    loadedSiteConfig = structuredClone(siteCfg);
    renderVisualSiteEditors(loadedSiteConfig);
    catalogueEditor.value = JSON.stringify(siteCfg.catalogue, null, 2);
    sizeChartEditor.value = JSON.stringify(siteCfg.sizeChart, null, 2);
    supportNoteInput.value = siteCfg.supportInfo?.supportNote || '';
    supportChannelInput.value = siteCfg.supportInfo?.supportChannel || '';

    const fbCfg = getFirebaseConfig();
    fbConfigInput.value = fbCfg ? JSON.stringify(fbCfg, null, 2) : '';
    refreshAuthUi();
  }

  function renderVisualSiteEditors(siteCfg) {
    if (visualCatalogueEl && Array.isArray(siteCfg.catalogue)) {
      visualCatalogueEl.innerHTML = siteCfg.catalogue
        .map(
          (item, i) => `
          <div class="pillar-card" style="padding:14px;display:grid;gap:10px;" data-cat-idx="${i}">
            <div class="field-grid cols-3">
              <div class="field">
                <label>Product Name</label>
                <input class="input" data-cat-field="name" value="${escapeHtml(item.name)}" />
              </div>
              <div class="field">
                <label>Price Label</label>
                <input class="input" data-cat-field="priceLabel" value="${escapeHtml(item.priceLabel || '')}" />
              </div>
              <div class="field">
                <label>Sizes (comma-separated)</label>
                <input class="input" data-cat-field="sizes" value="${escapeHtml((item.sizes || []).join(', '))}" />
              </div>
            </div>
            <div class="field-grid cols-2">
              <div class="field">
                <label>Colours (comma-separated)</label>
                <input class="input" data-cat-field="colours" value="${escapeHtml((item.colours || []).join(', '))}" />
              </div>
              <div class="field">
                <label>Notes</label>
                <input class="input" data-cat-field="notes" value="${escapeHtml(item.notes || '')}" />
              </div>
            </div>
          </div>`
        )
        .join('');
    }

    if (visualSizeChartEl && siteCfg.sizeChart) {
      if (scUnitInput) scUnitInput.value = siteCfg.sizeChart.unit || '';
      if (scNoticeInput) scNoticeInput.value = siteCfg.sizeChart.notice || '';

      const renderGroupEditor = (groupKey, groupObj) => {
        if (!groupObj) return '';
        const rows = (groupObj.rows || [])
          .map(
            (row, i) => `
            <tr data-sc-group="${groupKey}" data-sc-idx="${i}">
              <td><input class="input" data-sc-field="size" value="${escapeHtml(row.size)}" style="padding:8px;" /></td>
              <td><input class="input" data-sc-field="chest" value="${escapeHtml(row.chest)}" style="padding:8px;" /></td>
              <td><input class="input" data-sc-field="waist" value="${escapeHtml(row.waist)}" style="padding:8px;" /></td>
              <td><input class="input" data-sc-field="hips" value="${escapeHtml(row.hips)}" style="padding:8px;" /></td>
            </tr>`
          )
          .join('');
        return `
          <div class="pillar-card" style="padding:14px;">
            <div style="font-weight:700;color:var(--gold-bright);margin-bottom:10px;">${escapeHtml(groupObj.title)}</div>
            <div class="table-scroll">
              <table class="royal-table" style="min-width:420px;">
                <thead><tr><th>Size</th><th>${escapeHtml(groupObj.chestLabel || 'Chest')}</th><th>Waist</th><th>Hips</th></tr></thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </div>`;
      };

      visualSizeChartEl.innerHTML =
        renderGroupEditor('mens', siteCfg.sizeChart.mens) +
        renderGroupEditor('womens', siteCfg.sizeChart.womens);
    }
  }

  function renderOrderList() {
    const q = searchFilter.trim().toLowerCase();
    const visible = q
      ? cachedOrders.filter(
          (o) =>
            (o.orderRef || '').toLowerCase().includes(q) ||
            (o.customerName || '').toLowerCase().includes(q) ||
            (o.paymentStatus || '').toLowerCase().includes(q) ||
            (ORDER_STAGES[o.currentStageIndex] || '').toLowerCase().includes(q)
        )
      : cachedOrders;

    if (!visible.length) {
      orderListEl.innerHTML = cachedOrders.length
        ? '<div class="notice-box">No orders match your search filter.</div>'
        : '<div class="notice-box">No orders registered yet. Register a Google Form order above to generate a unique Reference Number and secure tracking link.</div>';
      return;
    }

    orderListEl.innerHTML = visible
      .map((o) => {
        const active = o.orderRef === selectedRef ? 'is-selected' : '';
        return `
          <div class="admin-order-row ${active}" data-order-ref="${escapeHtml(o.orderRef)}">
            <div>
              <strong class="mono" style="color:var(--gold-bright);">${escapeHtml(o.orderRef)}</strong>
              <span style="margin-left:10px;font-weight:600;">${escapeHtml(o.customerName || 'Customer')}</span>
              <div style="font-size:0.82rem;color:var(--ink-secondary);">
                ${escapeHtml(o.itemType)} · Size ${escapeHtml(o.size)} · Qty ${escapeHtml(o.quantity)}
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <span class="stage-badge">${escapeHtml(o.paymentStatus)}</span>
              <span class="stage-badge badge-info">${escapeHtml(ORDER_STAGES[o.currentStageIndex] || ORDER_STAGES[0])}</span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  orderListEl.addEventListener('click', (e) => {
    const row = e.target.closest('[data-order-ref]');
    if (!row) return;
    selectedRef = row.dataset.orderRef;
    renderOrderList();
    const order = cachedOrders.find((o) => o.orderRef === selectedRef);
    if (order) renderOrderEditor(order);
  });

  function renderOrderEditor(order) {
    const secureUrl = `${window.location.origin}${window.location.pathname}?ref=${encodeURIComponent(order.orderRef)}&token=${encodeURIComponent(order.accessToken)}#track`;
    const stageOptions = ORDER_STAGES.map(
      (s, i) => `<option value="${i}" ${i === order.currentStageIndex ? 'selected' : ''}>${i + 1}. ${escapeHtml(s)}</option>`
    ).join('');
    const paymentOptions = PAYMENT_STATUSES.map(
      (p) => `<option value="${escapeHtml(p)}" ${p === order.paymentStatus ? 'selected' : ''}>${escapeHtml(p)}</option>`
    ).join('');

    const auditHtml = (order.auditTrail || [])
      .map(
        (a) => `
        <div style="padding:8px 10px;border-bottom:1px solid rgba(255,255,255,0.06);font-size:0.82rem;">
          <span class="mono" style="color:var(--gold-royal);">${escapeHtml(new Date(a.timestamp).toLocaleString())}</span>
          · <strong>${escapeHtml(a.actor)}</strong>: ${escapeHtml(a.details)}
        </div>`
      )
      .join('');

    editorEl.hidden = false;
    editorEl.innerHTML = `
      <div class="royal-card" style="margin-top:20px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;">
          <div>
            <span class="section-kicker" style="margin:0;">Managing Order</span>
            <h3 class="mono" style="margin:4px 0 0;color:var(--gold-bright);">${escapeHtml(order.orderRef)}</h3>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="copy-secure-link">Copy Customer Secure Tracking Link</button>
        </div>

        <div class="notice-box" style="margin-bottom:18px;">
          <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.1em;color:var(--gold-bright);margin-bottom:6px;">Private Customer & Proof Info (Owner-Only — Hidden from Public)</div>
          <div><strong>Name:</strong> ${escapeHtml(order.customerName)} · <strong>Email:</strong> ${escapeHtml(order.customerEmail || '—')} · <strong>Phone:</strong> ${escapeHtml(order.customerPhone || '—')}</div>
          <div><strong>Address:</strong> ${escapeHtml(order.shippingAddress || '—')}</div>
          <div><strong>UTR / Txn Ref:</strong> <span class="mono">${escapeHtml(order.utrReference || 'Not entered')}</span></div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:6px;">
            ${order.paymentProofLink ? `<a href="${escapeHtml(sanitizeExternalUrl(order.paymentProofLink))}" target="_blank" rel="noopener noreferrer">Open Payment Proof</a>` : '<span>No payment proof URL</span>'}
            ${order.artworkLink ? `<a href="${escapeHtml(sanitizeExternalUrl(order.artworkLink))}" target="_blank" rel="noopener noreferrer">Open Customer Artwork</a>` : '<span>No artwork URL</span>'}
          </div>
        </div>

        <form id="admin-update-order-form" class="field-grid">
          <div class="field-grid cols-3">
            <div class="field">
              <label for="ed-payment">Payment Status</label>
              <select id="ed-payment" class="select">${paymentOptions}</select>
            </div>
            <div class="field">
              <label for="ed-stage">Current Order Stage (10 Stages)</label>
              <select id="ed-stage" class="select">${stageOptions}</select>
            </div>
            <div class="field">
              <label for="ed-eta">Estimated Delivery Date (Optional)</label>
              <input id="ed-eta" type="date" class="input" value="${escapeHtml(order.estimatedDeliveryDate || '')}" />
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:18px;padding:10px 0;">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
              <input type="checkbox" id="ed-rights-ok" ${order.artworkRightsVerified ? 'checked' : ''} />
              Artwork & Copyright Verified
            </label>
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
              <input type="checkbox" id="ed-mockup-ok" ${order.mockupApprovedByCustomer ? 'checked' : ''} />
              Customer Mockup Approved
            </label>
          </div>

          <div class="field">
            <label for="ed-note">Customer-Facing Note (Visible on Customer Tracking Page)</label>
            <input id="ed-note" class="input" value="${escapeHtml(order.customerNote || '')}" placeholder="e.g., Mockup shared via email/WhatsApp for confirmation." />
          </div>

          <div class="notice-box" style="background:rgba(255,255,255,0.02);">
            <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.1em;color:var(--gold-bright);margin-bottom:8px;">
              Qikink Fulfilment & Shipment Details (Only after Payment + Design + Customer Approval)
            </div>
            <div class="field-grid cols-2">
              <div class="field">
                <label for="ed-qk-id">Qikink Order ID</label>
                <input id="ed-qk-id" class="input" value="${escapeHtml(order.qikink?.qikinkOrderId || '')}" placeholder="Entered after placing order in Qikink" />
              </div>
              <div class="field">
                <label for="ed-qk-sku">Qikink SKU / Variant</label>
                <input id="ed-qk-sku" class="input" value="${escapeHtml(order.qikink?.qikinkSku || '')}" placeholder="Optional Qikink SKU" />
              </div>
              <div class="field">
                <label for="ed-qk-carrier">Shipping Carrier / Courier</label>
                <input id="ed-qk-carrier" class="input" value="${escapeHtml(order.qikink?.carrier || '')}" placeholder="e.g., Delhivery / Bluedart" />
              </div>
              <div class="field">
                <label for="ed-qk-awb">Tracking / AWB Number</label>
                <input id="ed-qk-awb" class="input" value="${escapeHtml(order.qikink?.trackingNumber || '')}" placeholder="Shown to customer only once entered" />
              </div>
            </div>
            <div class="field" style="margin-top:12px;">
              <label for="ed-qk-url">Courier Tracking URL</label>
              <input id="ed-qk-url" type="url" class="input" value="${escapeHtml(order.qikink?.trackingUrl || '')}" placeholder="https://..." />
            </div>
          </div>

          <div class="field">
            <label for="ed-audit-note">Internal Audit Reason (Optional)</label>
            <input id="ed-audit-note" class="input" placeholder="e.g., Verified UTR & shared mockup with customer" />
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:12px;">
            <button type="submit" class="btn btn-royal">Save & Sync Tracking Status</button>
          </div>
        </form>

        <div style="margin-top:22px;">
          <h4 style="margin:0 0 8px;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.1em;color:var(--gold-bright);">Status Audit Trail</h4>
          <div style="max-height:200px;overflow-y:auto;border:1px solid var(--gold-border);border-radius:var(--radius-sm);background:rgba(0,0,0,0.3);">
            ${auditHtml}
          </div>
        </div>
      </div>
    `;

    document.getElementById('copy-secure-link').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(secureUrl);
        onToast('Order-specific secure tracking link copied.');
      } catch {
        onToast(secureUrl);
      }
    });

    document.getElementById('admin-update-order-form').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const paymentStatus = document.getElementById('ed-payment').value;
      const stageIdx = Number(document.getElementById('ed-stage').value);
      const rightsOk = document.getElementById('ed-rights-ok').checked;
      const mockupOk = document.getElementById('ed-mockup-ok').checked;
      const qkOrderId = document.getElementById('ed-qk-id').value.trim();
      const qkAwb = document.getElementById('ed-qk-awb').value.trim();
      const qkUrl = sanitizeExternalUrl(document.getElementById('ed-qk-url').value);

      // Guardrail: prevent advancing to Production (stage index >= 5) or linking Qikink unless payment, rights, and mockup are verified
      if ((stageIdx >= 5 || qkOrderId || qkAwb || qkUrl) && (paymentStatus !== 'Verified' || !rightsOk || !mockupOk)) {
        onToast('Cannot approve for production or link Qikink until Payment is Verified, Artwork Rights are Verified, and Customer Mockup is Approved.', true);
        return;
      }

      try {
        const updated = await updateOrderAdmin(
          order.orderRef,
          {
            paymentStatus,
            currentStageIndex: stageIdx,
            artworkRightsVerified: rightsOk,
            mockupApprovedByCustomer: mockupOk,
            estimatedDeliveryDate: document.getElementById('ed-eta').value,
            customerNote: document.getElementById('ed-note').value.trim(),
            qikink: {
              qikinkOrderId: document.getElementById('ed-qk-id').value.trim(),
              qikinkSku: document.getElementById('ed-qk-sku').value.trim(),
              carrier: document.getElementById('ed-qk-carrier').value.trim(),
              trackingNumber: document.getElementById('ed-qk-awb').value.trim(),
              trackingUrl: sanitizeExternalUrl(document.getElementById('ed-qk-url').value)
            }
          },
          sessionActor || 'Owner',
          document.getElementById('ed-audit-note').value.trim()
        );
        cachedOrders = await listAllOrdersAdmin();
        renderOrderList();
        renderOrderEditor(updated);
        onToast(`Order ${order.orderRef} updated successfully.`);
      } catch (err) {
        onToast(err.message || 'Update failed.', true);
      }
    });
  }

  orderSearchInput?.addEventListener('input', () => {
    searchFilter = orderSearchInput.value;
    renderOrderList();
  });

  sampleOrderBtn?.addEventListener('click', async () => {
    if (isCloudConfigured()) return;
    const sample = await createOrderAdmin(
      {
        customerName: 'Sandbox Test Customer',
        customerEmail: 'test@example.com',
        customerPhone: '9876543210',
        shippingAddress: 'Test Street, Demo City (Owner-only PII)',
        itemType: 'Custom Oversized Tee',
        category: 'Custom Streetwear',
        size: 'L',
        colour: 'Obsidian Black',
        quantity: 1,
        customDesignSummary: 'Front Left Crest + Back Graphic (Test)',
        utrReference: 'TEST-UTR-0001'
      },
      sessionActor || 'Owner'
    );
    cachedOrders = await listAllOrdersAdmin();
    selectedRef = sample.orderRef;
    renderOrderList();
    renderOrderEditor(sample);
    onToast(`Sandbox test order ${sample.orderRef} created! Test tracking with ref ${sample.orderRef} & email test@example.com.`);
  });

  createForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailVal = document.getElementById('new-email').value.trim();
    const phoneVal = document.getElementById('new-phone').value.trim();
    if (!emailVal && !phoneVal) {
      onToast('Enter at least Customer Email or Customer Phone so the customer can verify their order in TRACK YOUR ORDER.', true);
      return;
    }
    try {
      const created = await createOrderAdmin(
        {
          customerName: document.getElementById('new-name').value,
          customerEmail: emailVal,
          customerPhone: phoneVal,
          shippingAddress: document.getElementById('new-address').value,
          itemType: document.getElementById('new-item').value,
          category: document.getElementById('new-category').value,
          size: document.getElementById('new-size').value,
          colour: document.getElementById('new-colour').value,
          quantity: document.getElementById('new-qty').value,
          customDesignSummary: document.getElementById('new-design').value,
          utrReference: document.getElementById('new-utr').value,
          paymentProofLink: document.getElementById('new-pay-link').value,
          artworkLink: document.getElementById('new-art-link').value
        },
        sessionActor || 'Owner'
      );
      createForm.reset();
      cachedOrders = await listAllOrdersAdmin();
      selectedRef = created.orderRef;
      renderOrderList();
      renderOrderEditor(created);
      onToast(`Order ${created.orderRef} registered! Share the reference number & secure link with the customer.`);
    } catch (err) {
      onToast(err.message || 'Failed to register order.', true);
    }
  });

  saveConfigBtn.addEventListener('click', async () => {
    try {
      // Sync visual inputs back into catalogue/sizeChart if present, unless JSON was directly modified
      let catalogue = JSON.parse(catalogueEditor.value);
      let sizeChart = JSON.parse(sizeChartEditor.value);

      if (visualCatalogueEl && loadedSiteConfig && catalogueEditor.value === JSON.stringify(loadedSiteConfig.catalogue, null, 2)) {
        catalogue = Array.from(visualCatalogueEl.querySelectorAll('[data-cat-idx]')).map((card, i) => {
          const base = loadedSiteConfig.catalogue[i] || { id: `item-${i}`, category: 'Custom Streetwear' };
          const getF = (f) => card.querySelector(`[data-cat-field="${f}"]`)?.value.trim() || '';
          return {
            ...base,
            name: getF('name') || base.name,
            priceLabel: getF('priceLabel'),
            sizes: getF('sizes').split(',').map((s) => s.trim()).filter(Boolean),
            colours: getF('colours').split(',').map((s) => s.trim()).filter(Boolean),
            notes: getF('notes')
          };
        });
      }

      if (visualSizeChartEl && loadedSiteConfig && sizeChartEditor.value === JSON.stringify(loadedSiteConfig.sizeChart, null, 2)) {
        const readGroupRows = (groupKey) =>
          Array.from(visualSizeChartEl.querySelectorAll(`tr[data-sc-group="${groupKey}"]`)).map((tr) => {
            const getF = (f) => tr.querySelector(`[data-sc-field="${f}"]`)?.value.trim() || '';
            return {
              size: getF('size'),
              chest: getF('chest'),
              waist: getF('waist'),
              hips: getF('hips')
            };
          });
        sizeChart = {
          unit: scUnitInput?.value.trim() || loadedSiteConfig.sizeChart.unit,
          notice: scNoticeInput?.value.trim() || '',
          mens: {
            ...(loadedSiteConfig.sizeChart.mens || { title: "Men's Standard Body Measurements (Inches)", chestLabel: 'Chest' }),
            rows: readGroupRows('mens')
          },
          womens: {
            ...(loadedSiteConfig.sizeChart.womens || { title: "Women's Standard Body Measurements (Inches)", chestLabel: 'Bust / Chest' }),
            rows: readGroupRows('womens')
          }
        };
      }

      const next = {
        catalogue,
        sizeChart,
        supportInfo: {
          supportNote: supportNoteInput.value.trim(),
          supportChannel: supportChannelInput.value.trim()
        }
      };
      await saveSiteConfig(next);
      loadedSiteConfig = structuredClone(next);
      catalogueEditor.value = JSON.stringify(next.catalogue, null, 2);
      sizeChartEditor.value = JSON.stringify(next.sizeChart, null, 2);
      renderVisualSiteEditors(next);
      onSiteConfigChanged(next);
      onToast('Catalogue & Size Chart updated across the website.');
    } catch (err) {
      onToast(`Invalid JSON in catalogue or size chart: ${err.message}`, true);
    }
  });

  saveFbBtn.addEventListener('click', () => {
    try {
      const parsed = JSON.parse(fbConfigInput.value);
      if (!parsed.apiKey || !parsed.projectId || !parsed.appId) {
        throw new Error('Firebase config must include apiKey, projectId, and appId.');
      }
      saveFirebaseConfig(parsed);
      sessionActor = null;
      workspaceEl.hidden = true;
      authCard.hidden = false;
      refreshAuthUi();
      onToast('Firebase Cloud config saved. Please sign in with your Firebase Owner account.');
    } catch (err) {
      onToast(err.message, true);
    }
  });

  clearFbBtn.addEventListener('click', () => {
    saveFirebaseConfig(null);
    fbConfigInput.value = '';
    sessionActor = null;
    workspaceEl.hidden = true;
    authCard.hidden = false;
    refreshAuthUi();
    onToast('Switched back to Local Secure Sandbox Mode.');
  });

  refreshAuthUi();
}
