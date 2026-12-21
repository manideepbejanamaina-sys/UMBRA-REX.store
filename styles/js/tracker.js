/**
 * UMBRA REX — Secure Customer Order Tracker (Section 5)
 *
 * Enforces privacy:
 * - Lookup requires Order Reference Number + Verified Email/Phone OR Order-Specific Secure Link.
 * - Never displays customer addresses, phone numbers, uploaded artwork, payment screenshots, or UTRs.
 * - Shows all 10 stages, never marking future stages complete.
 * - Displays shipping tracking only when generated, and estimated delivery only when set.
 */

import { ORDER_STAGES } from './config.js';
import { escapeHtml, sanitizeExternalUrl } from './security.js';
import { lookupCustomerOrder } from './store.js';

function getPaymentBadgeClass(status) {
  if (status === 'Verified') return 'badge-verified';
  if (status === 'Action Required') return 'badge-action';
  return 'badge-pending';
}

function formatDateDisplay(isoOrDate) {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return escapeHtml(isoOrDate);
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function initOrderTracker() {
  const form = document.getElementById('track-order-form');
  const refInput = document.getElementById('track-ref-input');
  const contactInput = document.getElementById('track-contact-input');
  const feedbackEl = document.getElementById('track-feedback');
  const resultEl = document.getElementById('track-result');

  if (!form) return;

  async function runLookup({ orderRef, contact, token }) {
    feedbackEl.hidden = false;
    feedbackEl.className = 'notice-box';
    feedbackEl.textContent = 'Verifying your order reference securely...';
    resultEl.hidden = true;

    const res = await lookupCustomerOrder({ orderRef, contact, token });
    if (!res.ok) {
      feedbackEl.className = 'notice-box is-error';
      feedbackEl.textContent = res.error;
      return;
    }

    feedbackEl.hidden = true;
    renderOrderDetails(res.order);
  }

  function renderOrderDetails(order) {
    const stageIdx = Number.isInteger(order.currentStageIndex) ? order.currentStageIndex : 0;
    const trackingUrl = sanitizeExternalUrl(order.trackingLink);
    const hasTracking = Boolean(order.trackingNumber || trackingUrl);

    const timelineHtml = ORDER_STAGES.map((stageName, idx) => {
      const isComplete = idx < stageIdx || (idx === ORDER_STAGES.length - 1 && stageIdx === ORDER_STAGES.length - 1);
      const isCurrent = idx === stageIdx && !(idx === ORDER_STAGES.length - 1 && isComplete);
      const cls = isComplete ? 'is-complete' : isCurrent ? 'is-current' : '';
      const statusText = isComplete ? 'Completed' : isCurrent ? 'Current Stage' : 'Pending';
      const stageDate = order.completedStageDates?.[stageName];
      const dateLabel = stageDate && (isComplete || isCurrent) ? formatDateDisplay(stageDate) : '';

      return `
        <div class="stage-item ${cls}">
          <div class="stage-dot">${isComplete ? '✓' : idx + 1}</div>
          <div>
            <strong>${escapeHtml(stageName)}</strong>
            ${dateLabel ? `<div style="font-size:0.78rem;color:var(--ink-muted)">Updated ${escapeHtml(dateLabel)}</div>` : ''}
          </div>
          <span class="stage-badge ${isComplete ? 'badge-verified' : isCurrent ? 'badge-pending' : ''}" style="opacity:${isComplete || isCurrent ? 1 : 0.45}">
            ${statusText}
          </span>
        </div>
      `;
    }).join('');

    resultEl.hidden = false;
    resultEl.innerHTML = `
      <div class="royal-card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:14px;margin-bottom:20px;">
          <div>
            <span class="section-kicker" style="margin-bottom:4px;display:block;">Verified Order Summary</span>
            <h3 class="mono" style="margin:0;font-size:1.45rem;color:var(--gold-bright);">${escapeHtml(order.orderRef)}</h3>
            <p style="margin:4px 0 0;color:var(--ink-secondary);font-size:0.9rem;">
              Order Date: <strong>${formatDateDisplay(order.orderDate)}</strong> · Last Updated: <strong>${formatDateDisplay(order.statusUpdateDate)}</strong>
            </p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <span class="stage-badge ${getPaymentBadgeClass(order.paymentStatus)}">Payment: ${escapeHtml(order.paymentStatus)}</span>
            <span class="stage-badge badge-info">${escapeHtml(order.currentStage)}</span>
          </div>
        </div>

        <div class="field-grid cols-3" style="margin-bottom:20px;">
          <div class="pillar-card" style="padding:16px;">
            <div class="product-tag">Item & Category</div>
            <div style="font-weight:600;margin-top:4px;">${escapeHtml(order.itemType)}</div>
            <div style="color:var(--ink-secondary);font-size:0.86rem;">${escapeHtml(order.category)} · Qty: ${escapeHtml(order.quantity)}</div>
          </div>
          <div class="pillar-card" style="padding:16px;">
            <div class="product-tag">Size & Colour</div>
            <div style="font-weight:600;margin-top:4px;">Size ${escapeHtml(order.size)}</div>
            <div style="color:var(--ink-secondary);font-size:0.86rem;">Colour: ${escapeHtml(order.colour)}</div>
          </div>
          <div class="pillar-card" style="padding:16px;">
            <div class="product-tag">Custom Design Details</div>
            <div style="font-size:0.9rem;margin-top:4px;color:var(--ink-primary);">${escapeHtml(order.customDesignSummary)}</div>
          </div>
        </div>

        ${
          hasTracking || order.estimatedDeliveryDate
            ? `
          <div class="notice-box is-success" style="margin-bottom:18px;">
            <div style="font-weight:700;margin-bottom:6px;letter-spacing:0.06em;text-transform:uppercase;font-size:0.78rem;">Shipment & Fulfilment Updates</div>
            ${order.carrier ? `<div>Courier / Carrier: <strong>${escapeHtml(order.carrier)}</strong></div>` : ''}
            ${order.trackingNumber ? `<div>Tracking / AWB Number: <span class="mono"><strong>${escapeHtml(order.trackingNumber)}</strong></span></div>` : ''}
            ${order.estimatedDeliveryDate ? `<div>Estimated Delivery Date: <strong>${formatDateDisplay(order.estimatedDeliveryDate)}</strong></div>` : ''}
            ${
              trackingUrl
                ? `<div style="margin-top:10px;"><a class="btn btn-royal btn-sm" href="${escapeHtml(trackingUrl)}" target="_blank" rel="noopener noreferrer">Open Courier Tracking</a></div>`
                : ''
            }
          </div>`
            : `
          <div class="notice-box" style="margin-bottom:18px;">
            Shipment courier details and tracking links will appear here once your order is dispatched and a tracking reference is generated.
          </div>`
        }

        ${
          order.customerNote
            ? `<div class="notice-box" style="margin-bottom:18px;"><strong>Note from UMBRA REX:</strong> ${escapeHtml(order.customerNote)}</div>`
            : ''
        }

        <div>
          <h4 style="margin:0 0 6px;font-family:var(--font-display);letter-spacing:0.08em;">10-Stage Order Progress</h4>
          <p style="margin:0;color:var(--ink-muted);font-size:0.86rem;">Stages are marked complete only after verification and completion by UMBRA REX or the fulfilment carrier.</p>
          <div class="stage-timeline">${timelineHtml}</div>
        </div>
      </div>
    `;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    runLookup({
      orderRef: refInput.value,
      contact: contactInput.value
    });
  });

  // Check for order-specific secure tracking link (?ref=...&token=...)
  const params = new URLSearchParams(window.location.search);
  const urlRef = params.get('ref');
  const urlToken = params.get('token');
  if (urlRef && urlToken) {
    refInput.value = urlRef;
    runLookup({ orderRef: urlRef, token: urlToken });
    return { autoTracked: true };
  }
  return { autoTracked: false };
}
