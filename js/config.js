/**
 * UMBRA REX — Central Configuration
 * Public Google Form Customer Link ONLY (private Owner/Edit link is never stored or published).
 * No invented product prices, fabric claims, delivery promises, contact details, or payment details.
 */

export const PUBLIC_GOOGLE_FORM_URL =
  'https://script.google.com/macros/s/AKfycbyFYpuZzqwFIaBjktdIIWOEOAoDDhjZ_qrno2EWaOdCE8tTV3iqgSFnFM0ootktIH16/exec'
export const TRACK_ORDER_URL =
  'https://script.google.com/macros/s/AKfycbyFYpuZzqwFIaBjktdIIWOEOAoDDhjZ_qrno2EWaOdCE8tTV3iqgSFnFM0ootktIH16/exec?page=track';

export const ORDER_STAGES = [
  'Order Received',
  'Payment Verification',
  'Design Review',
  'Mockup Preparation',
  'Customer Approval',
  'Order Approved for Production',
  'In Production',
  'Quality Check',
  'Ready for Dispatch / Shipped',
  'Delivered'
];

export const PAYMENT_STATUSES = [
  'Pending Verification',
  'Verified',
  'Action Required'
];

/**
 * Default Catalogue Structure (no invented prices or fabric claims).
 * Owner can update exact prices, colours, sizes, and descriptions in the Owner Dashboard
 * or directly here once verified against the existing Netlify catalogue.
 */
export const DEFAULT_CATALOGUE = [
  {
    id: 'oversized-tee',
    category: 'Custom Streetwear',
    name: 'Custom Oversized Tee',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colours: ['Obsidian Black', 'Charcoal Slate', 'Royal Ivory', 'Deep Espresso'],
    priceLabel: 'Confirmed in Official Order Form',
    notes: 'Preview your custom artwork placement in the Virtual Studio before ordering via SHOP NOW.'
  },
  {
    id: 'classic-tee',
    category: 'Custom Streetwear',
    name: 'Custom Classic Tee',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colours: ['Obsidian Black', 'Charcoal Slate', 'Royal Ivory', 'Midnight Navy'],
    priceLabel: 'Confirmed in Official Order Form',
    notes: 'Verify your chosen size, colour, and print placement in the official order form.'
  },
  {
    id: 'heavyweight-hoodie',
    category: 'Custom Outerwear',
    name: 'Custom Hoodie',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colours: ['Obsidian Black', 'Charcoal Slate', 'Royal Burgundy', 'Forest Shadow'],
    priceLabel: 'Confirmed in Official Order Form',
    notes: 'Front and back virtual preview supported; final mockup is confirmed by UMBRA REX before production.'
  },
  {
    id: 'crewneck-sweatshirt',
    category: 'Custom Outerwear',
    name: 'Custom Sweatshirt',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colours: ['Obsidian Black', 'Charcoal Slate', 'Royal Ivory'],
    priceLabel: 'Confirmed in Official Order Form',
    notes: 'Verify size chart measurements and artwork rights before submitting.'
  }
];

/**
 * Verified Standard Body Measurements (Inches) — Men's & Women's
 */
export const DEFAULT_SIZE_CHART = {
  unit: 'Inches',
  notice:
    'Check both Men’s and Women’s Standard Body Measurements carefully and verify your selected size, colour, and order details before submitting.',
  mens: {
    title: "Men's Standard Body Measurements (Inches)",
    chestLabel: 'Chest',
    rows: [
      { size: 'XS', chest: '34" – 36"', waist: '28" – 30"', hips: '34" – 36"' },
      { size: 'S', chest: '36" – 38"', waist: '30" – 32"', hips: '36" – 38"' },
      { size: 'M', chest: '38" – 40"', waist: '32" – 34"', hips: '38" – 40"' },
      { size: 'L', chest: '40" – 42"', waist: '34" – 36"', hips: '40" – 42"' },
      { size: 'XL', chest: '42" – 44"', waist: '36" – 38"', hips: '42" – 44"' },
      { size: 'XXL', chest: '44" – 46"', waist: '38" – 40"', hips: '44" – 46"' }
    ]
  },
  womens: {
    title: "Women's Standard Body Measurements (Inches)",
    chestLabel: 'Bust / Chest',
    rows: [
      { size: 'XS', chest: '32" – 33"', waist: '24" – 25"', hips: '34.5" – 35.5"' },
      { size: 'S', chest: '34" – 35"', waist: '26" – 27"', hips: '36" – 37"' },
      { size: 'M', chest: '36" – 37"', waist: '28" – 29"', hips: '38.5" – 39.5"' },
      { size: 'L', chest: '38.5" – 40"', waist: '30.5" – 32"', hips: '41" – 42.5"' },
      { size: 'XL', chest: '41.5" – 43"', waist: '33.5" – 35"', hips: '44" – 45.5"' },
      { size: 'XXL', chest: '44" – 46"', waist: '36" – 38"', hips: '46.5" – 48"' }
    ]
  }
};

export const DEFAULT_SUPPORT_INFO = {
  supportNote: 'Keep your unique Order Reference Number safe for tracking and support enquiries.',
  supportChannel: ''
};

/**
 * Optional Firebase Web App Config (paste in Owner Setup -> Cloud Backend, or hardcode after project creation).
 * When left empty, the app uses the Local Secure Sandbox Store so every feature works for testing.
 */
export const DEFAULT_FIREBASE_CONFIG = null;
