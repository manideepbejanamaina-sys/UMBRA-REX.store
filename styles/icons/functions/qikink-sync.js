/**
 * UMBRA REX — Qikink Fulfilment & Shipment Webhook Template (Section 6)
 *
 * IMPORTANT INTEGRATION LIMITATION:
 * Confirm the currently available Qikink Developer REST API & Webhook payload
 * specifications from your Qikink Dashboard (Help / Connectors) before deploying.
 * Never send unpaid or unapproved orders to Qikink, and never promise automatic
 * synchronisation until this function has been configured with live Qikink
 * credentials and tested end-to-end.
 */

import crypto from 'node:crypto';

/**
 * Maps Qikink post-approval fulfilment & shipment events onto UMBRA REX
 * stage indices (pre-production stages 0..5 stay strictly under UMBRA REX control).
 */
export const QIKINK_STAGE_MAP = Object.freeze({
  'In Production': 6,
  'Printing': 6,
  'Quality Check': 7,
  'Packaging': 7,
  'Pickup Scheduled': 8,
  'Shipped': 8,
  'In-Transit': 8,
  'Out for Delivery': 8,
  'Delivered': 9
});

function timingSafeCompare(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Validates and normalizes an incoming Qikink webhook payload once live credentials
 * are configured via environment variable `QIKINK_WEBHOOK_SECRET`.
 */
export function parseVerifiedQikinkWebhook({ headers, rawBody, secret }) {
  if (!secret) {
    return {
      ok: false,
      status: 501,
      error: 'Qikink webhook integration is not yet connected to live credentials.'
    };
  }

  const providedSig =
    headers?.['x-qikink-signature'] || headers?.['x-webhook-secret'] || '';
  const expectedHmac = crypto
    .createHmac('sha256', secret)
    .update(String(rawBody || ''))
    .digest('hex');

  if (!timingSafeCompare(providedSig, expectedHmac) && !timingSafeCompare(providedSig, secret)) {
    return { ok: false, status: 401, error: 'Invalid webhook signature.' };
  }

  const payload = typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody;
  const stageIndex = QIKINK_STAGE_MAP[payload?.status] ?? null;

  return {
    ok: true,
    status: 200,
    update: {
      qikinkOrderId: String(payload?.qikink_order_id || ''),
      carrier: String(payload?.courier_name || ''),
      trackingNumber: String(payload?.awb_number || ''),
      trackingUrl: String(payload?.tracking_url || ''),
      stageIndex
    }
  };
}

export async function handleQikinkWebhook(req, res) {
  const secret = process.env.QIKINK_WEBHOOK_SECRET || '';
  const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  const result = parseVerifiedQikinkWebhook({
    headers: req.headers,
    rawBody,
    secret
  });

  if (!result.ok) {
    res.status(result.status).json({ ok: false, message: result.error });
    return;
  }

  // After connecting your Firestore Admin SDK or Netlify DB client:
  // 1) Verify the order in `orders_private` already passed Payment Verification,
  //    Artwork Rights Verification, and Customer Mockup Approval.
  // 2) Update `qikink`, advance `currentStageIndex` if `result.update.stageIndex !== null`,
  //    append an `auditTrail` entry, and refresh `order_tracking/{lookupKeys}`.
  res.status(200).json({ ok: true, normalized: result.update });
}
