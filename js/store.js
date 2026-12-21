/**
 * UMBRA REX — Dual-Mode Secure Order & Config Store
 *
 * Supports:
 * 1) Cloud Firestore + Firebase Auth (when owner configures Firebase Web App keys)
 * 2) Local Secure Sandbox Store (localStorage) for immediate testing without exposing PII publicly.
 *
 * Privacy Separation (Section 5.4):
 * - Public-safe tracking projections contain NO customer addresses, phone numbers,
 *   emails, uploaded artwork URLs, payment screenshots, or UTRs.
 * - Lookups require SHA-256(ref + verifiedContact) OR SHA-256(ref + secureToken),
 *   preventing any customer from viewing another order by guessing a reference number.
 */

import {
  DEFAULT_CATALOGUE,
  DEFAULT_FIREBASE_CONFIG,
  DEFAULT_SIZE_CHART,
  DEFAULT_SUPPORT_INFO,
  ORDER_STAGES,
  PAYMENT_STATUSES
} from './config.js';
import {
  buildContactLookupKey,
  buildTokenLookupKey,
  generateOrderRef,
  generateSecureToken,
  normalizeContact,
  normalizeOrderRef,
  sanitizeExternalUrl,
  sha256Hex
} from './security.js';

const KEYS = {
  ORDERS_PRIVATE: 'umbrarex_orders_private_v1',
  TRACKING_INDEX: 'umbrarex_tracking_index_v1',
  SITE_CONFIG: 'umbrarex_site_config_v1',
  FIREBASE_CFG: 'umbrarex_firebase_cfg_v1',
  ADMIN_AUTH: 'umbrarex_admin_auth_v1'
};

let firebaseRuntime = null;

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getFirebaseConfig() {
  const saved = readJson(KEYS.FIREBASE_CFG, null);
  return saved || DEFAULT_FIREBASE_CONFIG;
}

export function saveFirebaseConfig(configObj) {
  if (!configObj) {
    localStorage.removeItem(KEYS.FIREBASE_CFG);
    firebaseRuntime = null;
    return;
  }
  writeJson(KEYS.FIREBASE_CFG, configObj);
  firebaseRuntime = null;
}

export function isCloudConfigured() {
  const cfg = getFirebaseConfig();
  return Boolean(cfg && cfg.apiKey && cfg.projectId && cfg.appId);
}

async function ensureFirebase() {
  if (!isCloudConfigured()) return null;
  if (firebaseRuntime) return firebaseRuntime;

  const cfg = getFirebaseConfig();
  const [appMod, authMod, fsMod] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js')
  ]);

  const existingApps = appMod.getApps();
  const app = existingApps.length ? existingApps[0] : appMod.initializeApp(cfg);
  const auth = authMod.getAuth(app);
  const db = fsMod.getFirestore(app);

  firebaseRuntime = { app, auth, db, authMod, fsMod };
  return firebaseRuntime;
}

/**
 * Strip all private PII before writing or returning customer-facing tracking data.
 */
export function buildSafeTrackingProjection(order) {
  const hasTracking = Boolean(order.qikink?.trackingNumber || order.qikink?.trackingUrl);
  return {
    orderRef: order.orderRef,
    orderDate: order.orderDate,
    itemType: order.itemType,
    category: order.category,
    quantity: Number(order.quantity) || 1,
    size: order.size,
    colour: order.colour,
    customDesignSummary: order.customDesignSummary || 'Custom UMBRA REX Design',
    paymentStatus: order.paymentStatus || PAYMENT_STATUSES[0],
    currentStageIndex: Number.isInteger(order.currentStageIndex) ? order.currentStageIndex : 0,
    currentStage: ORDER_STAGES[order.currentStageIndex] || ORDER_STAGES[0],
    completedStageDates: order.completedStageDates || {},
    statusUpdateDate: order.statusUpdateDate,
    carrier: hasTracking ? order.qikink.carrier || '' : '',
    trackingNumber: hasTracking ? order.qikink.trackingNumber || '' : '',
    trackingLink: hasTracking ? sanitizeExternalUrl(order.qikink.trackingUrl) : '',
    estimatedDeliveryDate: order.estimatedDeliveryDate || '',
    customerNote: order.customerNote || ''
  };
}

export async function getSiteConfig() {
  if (isCloudConfigured()) {
    try {
      const fb = await ensureFirebase();
      if (!fb.auth.currentUser) {
        await fb.authMod.signInAnonymously(fb.auth);
      }
      const snap = await fb.fsMod.getDoc(fb.fsMod.doc(fb.db, 'site_config', 'public'));
      if (snap.exists()) {
        return snap.data();
      }
    } catch {
      // Fall back safely to local config if cloud doc isn't initialized yet
    }
  }
  const saved = readJson(KEYS.SITE_CONFIG, null);
  if (saved && saved.sizeChart?.mens && saved.sizeChart?.womens) {
    return saved;
  }
  return {
    catalogue: saved?.catalogue || DEFAULT_CATALOGUE,
    sizeChart: DEFAULT_SIZE_CHART,
    supportInfo: saved?.supportInfo || DEFAULT_SUPPORT_INFO
  };
}

export async function saveSiteConfig(nextConfig) {
  writeJson(KEYS.SITE_CONFIG, nextConfig);
  if (isCloudConfigured()) {
    const fb = await ensureFirebase();
    if (fb.auth.currentUser && !fb.auth.currentUser.isAnonymous) {
      await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, 'site_config', 'public'), nextConfig, { merge: true });
    }
  }
}

/**
 * Customer Tracking Lookup (Privacy-Enforced).
 * Requires either (orderRef + verifiedContact) OR (orderRef + secureToken).
 */
export async function lookupCustomerOrder({ orderRef, contact, token }) {
  const cleanRef = normalizeOrderRef(orderRef);
  if (!cleanRef) {
    return { ok: false, error: 'Please enter your Order Reference Number.' };
  }

  let lookupKey = '';
  if (token) {
    lookupKey = await buildTokenLookupKey(cleanRef, token);
  } else if (contact) {
    lookupKey = await buildContactLookupKey(cleanRef, contact);
  } else {
    return {
      ok: false,
      error: 'For your privacy, please enter both your Order Reference Number and your verified Email or Phone Number (or open your order-specific tracking link).'
    };
  }

  if (isCloudConfigured()) {
    try {
      const fb = await ensureFirebase();
      if (!fb.auth.currentUser) {
        await fb.authMod.signInAnonymously(fb.auth);
      }
      const snap = await fb.fsMod.getDoc(fb.fsMod.doc(fb.db, 'order_tracking', lookupKey));
      if (snap.exists()) {
        return { ok: true, order: snap.data(), source: 'cloud' };
      }
      return {
        ok: false,
        error: 'No matching order was found. Double-check your Order Reference Number and verified Email/Phone.'
      };
    } catch (err) {
      return {
        ok: false,
        error: `Unable to reach tracking backend (${err.message || 'connection error'}).`
      };
    }
  }

  const index = readJson(KEYS.TRACKING_INDEX, {});
  const match = index[lookupKey];
  if (!match) {
    return {
      ok: false,
      error: 'No matching order was found. Double-check your Order Reference Number and verified Email/Phone.'
    };
  }
  return { ok: true, order: match, source: 'local' };
}

/* ============================================================================
   ADMIN AUTHENTICATION & ORDER MANAGEMENT
   ============================================================================ */

export function hasLocalAdminPasscode() {
  const auth = readJson(KEYS.ADMIN_AUTH, null);
  return Boolean(auth && auth.salt && auth.hash);
}

export async function setupLocalAdminPasscode(passcode) {
  if (!passcode || String(passcode).trim().length < 6) {
    throw new Error('Passcode must be at least 6 characters.');
  }
  const salt = generateSecureToken(12);
  const hash = await sha256Hex(`${salt}:${passcode}`);
  writeJson(KEYS.ADMIN_AUTH, { salt, hash, createdAt: new Date().toISOString() });
}

export async function verifyAdminSignIn({ email, password, localPasscode }) {
  if (isCloudConfigured()) {
    const fb = await ensureFirebase();
    const cred = await fb.authMod.signInWithEmailAndPassword(fb.auth, email, password);
    return { mode: 'cloud', actor: cred.user.email || 'Owner' };
  }
  const saved = readJson(KEYS.ADMIN_AUTH, null);
  if (!saved) {
    throw new Error('Owner passcode not configured yet.');
  }
  const candidate = await sha256Hex(`${saved.salt}:${localPasscode}`);
  if (candidate !== saved.hash) {
    throw new Error('Invalid owner passcode.');
  }
  return { mode: 'local', actor: 'Owner (Local)' };
}

export async function signOutAdmin() {
  if (isCloudConfigured() && firebaseRuntime?.auth?.currentUser) {
    await firebaseRuntime.authMod.signOut(firebaseRuntime.auth);
  }
}

async function syncOrderToTrackingIndices(order, prevLookupKeys = []) {
  const projection = buildSafeTrackingProjection(order);
  const keys = [];
  if (order.customerEmail) {
    keys.push(await buildContactLookupKey(order.orderRef, order.customerEmail));
  }
  if (order.customerPhone) {
    keys.push(await buildContactLookupKey(order.orderRef, order.customerPhone));
  }
  if (order.accessToken) {
    keys.push(await buildTokenLookupKey(order.orderRef, order.accessToken));
  }
  const uniqueKeys = [...new Set(keys.filter(Boolean))];

  if (isCloudConfigured()) {
    const fb = await ensureFirebase();
    for (const oldKey of prevLookupKeys) {
      if (!uniqueKeys.includes(oldKey)) {
        await fb.fsMod.deleteDoc(fb.fsMod.doc(fb.db, 'order_tracking', oldKey)).catch(() => undefined);
      }
    }
    for (const k of uniqueKeys) {
      await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, 'order_tracking', k), projection);
    }
    await fb.fsMod.setDoc(fb.fsMod.doc(fb.db, 'orders_private', order.orderRef), {
      ...order,
      lookupKeys: uniqueKeys
    });
    return uniqueKeys;
  }

  const index = readJson(KEYS.TRACKING_INDEX, {});
  for (const oldKey of prevLookupKeys) {
    if (!uniqueKeys.includes(oldKey)) {
      delete index[oldKey];
    }
  }
  for (const k of uniqueKeys) {
    index[k] = projection;
  }
  writeJson(KEYS.TRACKING_INDEX, index);
  return uniqueKeys;
}

export async function listAllOrdersAdmin() {
  if (isCloudConfigured()) {
    const fb = await ensureFirebase();
    const q = fb.fsMod.query(
      fb.fsMod.collection(fb.db, 'orders_private'),
      fb.fsMod.orderBy('createdAt', 'desc')
    );
    const snap = await fb.fsMod.getDocs(q);
    return snap.docs.map((d) => d.data());
  }
  const orders = readJson(KEYS.ORDERS_PRIVATE, []);
  return [...orders].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function createOrderAdmin(input, actor = 'Owner') {
  const existing = await listAllOrdersAdmin();
  let orderRef = normalizeOrderRef(input.orderRef) || generateOrderRef();
  while (existing.some((o) => o.orderRef === orderRef)) {
    orderRef = generateOrderRef();
  }

  const now = new Date().toISOString();
  const accessToken = generateSecureToken(16);
  const initialStage = 0;

  const order = {
    orderRef,
    accessToken,
    orderDate: input.orderDate || now.slice(0, 10),
    createdAt: now,
    statusUpdateDate: now,
    // Private customer & verification data (never exposed in public tracking projection)
    customerName: String(input.customerName || '').trim(),
    customerEmail: String(input.customerEmail || '').trim(),
    customerPhone: normalizeContact(input.customerPhone) ? String(input.customerPhone).trim() : '',
    shippingAddress: String(input.shippingAddress || '').trim(),
    utrReference: String(input.utrReference || '').trim(),
    paymentProofLink: sanitizeExternalUrl(input.paymentProofLink),
    artworkLink: sanitizeExternalUrl(input.artworkLink),
    // Product & customization details
    itemType: String(input.itemType || '').trim(),
    category: String(input.category || 'Custom Streetwear').trim(),
    quantity: Math.max(1, Number(input.quantity) || 1),
    size: String(input.size || '').trim(),
    colour: String(input.colour || '').trim(),
    customDesignSummary: String(input.customDesignSummary || '').trim(),
    // Verification & workflow state
    paymentStatus: PAYMENT_STATUSES.includes(input.paymentStatus)
      ? input.paymentStatus
      : 'Pending Verification',
    artworkRightsVerified: Boolean(input.artworkRightsVerified),
    mockupApprovedByCustomer: Boolean(input.mockupApprovedByCustomer),
    currentStageIndex: initialStage,
    completedStageDates: {
      [ORDER_STAGES[0]]: now
    },
    estimatedDeliveryDate: String(input.estimatedDeliveryDate || '').trim(),
    customerNote: String(input.customerNote || '').trim(),
    qikink: {
      mode: 'Manual / Assisted (API not connected)',
      qikinkOrderId: '',
      qikinkSku: '',
      carrier: '',
      trackingNumber: '',
      trackingUrl: ''
    },
    auditTrail: [
      {
        timestamp: now,
        actor,
        action: 'Order Registered',
        details: `Assigned reference ${orderRef} at stage "${ORDER_STAGES[0]}".`
      }
    ],
    lookupKeys: []
  };

  order.lookupKeys = await syncOrderToTrackingIndices(order, []);

  if (!isCloudConfigured()) {
    const orders = readJson(KEYS.ORDERS_PRIVATE, []);
    orders.unshift(order);
    writeJson(KEYS.ORDERS_PRIVATE, orders);
  }
  return order;
}

export async function updateOrderAdmin(orderRef, updates, actor = 'Owner', auditNote = '') {
  const orders = await listAllOrdersAdmin();
  const idx = orders.findIndex((o) => o.orderRef === orderRef);
  if (idx === -1) {
    throw new Error(`Order ${orderRef} not found.`);
  }

  const current = orders[idx];
  const prevKeys = current.lookupKeys || [];
  const now = new Date().toISOString();

  const nextStageIndex =
    typeof updates.currentStageIndex === 'number'
      ? Math.min(ORDER_STAGES.length - 1, Math.max(0, updates.currentStageIndex))
      : current.currentStageIndex;

  const completedStageDates = { ...(current.completedStageDates || {}) };
  // Record actual timestamps only up to reached stages (never mark future stages complete)
  for (let i = 0; i <= nextStageIndex; i += 1) {
    const stageName = ORDER_STAGES[i];
    if (!completedStageDates[stageName]) {
      completedStageDates[stageName] = now;
    }
  }
  // If corrected backwards by admin, remove completion dates for stages beyond current
  for (let i = nextStageIndex + 1; i < ORDER_STAGES.length; i += 1) {
    delete completedStageDates[ORDER_STAGES[i]];
  }

  const auditEntries = [...(current.auditTrail || [])];
  const changes = [];
  if (nextStageIndex !== current.currentStageIndex) {
    changes.push(`Stage: ${ORDER_STAGES[current.currentStageIndex]} -> ${ORDER_STAGES[nextStageIndex]}`);
  }
  if (updates.paymentStatus && updates.paymentStatus !== current.paymentStatus) {
    changes.push(`Payment: ${current.paymentStatus} -> ${updates.paymentStatus}`);
  }
  if (typeof updates.artworkRightsVerified === 'boolean' && updates.artworkRightsVerified !== current.artworkRightsVerified) {
    changes.push(`Artwork Rights Verified: ${updates.artworkRightsVerified}`);
  }
  if (typeof updates.mockupApprovedByCustomer === 'boolean' && updates.mockupApprovedByCustomer !== current.mockupApprovedByCustomer) {
    changes.push(`Mockup Approved: ${updates.mockupApprovedByCustomer}`);
  }
  if (updates.qikink && JSON.stringify(updates.qikink) !== JSON.stringify(current.qikink)) {
    changes.push('Updated Qikink fulfilment/shipment details');
  }
  if (auditNote) {
    changes.push(auditNote);
  }

  if (changes.length) {
    auditEntries.unshift({
      timestamp: now,
      actor,
      action: 'Order Updated',
      details: changes.join(' | ')
    });
  }

  const nextOrder = {
    ...current,
    ...updates,
    qikink: updates.qikink ? { ...current.qikink, ...updates.qikink } : current.qikink,
    currentStageIndex: nextStageIndex,
    completedStageDates,
    statusUpdateDate: now,
    auditTrail: auditEntries
  };

  nextOrder.lookupKeys = await syncOrderToTrackingIndices(nextOrder, prevKeys);

  if (!isCloudConfigured()) {
    orders[idx] = nextOrder;
    writeJson(KEYS.ORDERS_PRIVATE, orders);
  }
  return nextOrder;
}
