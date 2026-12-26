/**
 * UMBRA REX — Central Configuration
 * Public Google Form Customer Link ONLY (private Owner/Edit link is never stored or published).
 * No invented product prices, fabric claims, delivery promises, contact details, or payment details.
 */

export const PUBLIC_GOOGLE_FORM_URL =
  'https://script.google.com/macros/s/AKfycbyFYpuZzqwFIaBjktdIIWOEOAoDDhjZ_qrno2EWaOdCE8tTV3iqgSFnFM0ootktIH16/exec';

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
    category: 'Custom Streetwear • 240 GSM',
    name: 'Custom Oversized Tee (240 GSM)',
    image: './js/oversized-tee.jpg.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colours: ['Black', 'White', 'Navy Blue', 'Olive Green', 'Lavender', 'Beige', 'Off White', 'Maroon', 'Mustard Yellow', 'Sage Green', 'Coffee Brown', 'Dusty Pink', 'Charcoal Grey', 'Royal Blue'],
    priceLabel: '₹949 (Free Shipping)',
    notes: '240 GSM 100% heavy combed cotton. Preview your custom artwork in the Realistic Studio before ordering via SHOP NOW.'
  },
  {
    id: 'classic-tee',
    category: 'Custom Streetwear • 180 GSM',
    name: 'Custom Regular Fit Tee (180 GSM)',
    image: './js/classic-tee.jpg.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colours: ['Black', 'White', 'Navy Blue', 'Charcoal Melange', 'Grey Melange', 'Royal Blue', 'Sky Blue', 'Olive Green', 'Bottle Green', 'Mustard Yellow', 'Golden Yellow', 'Maroon', 'Red', 'Orange', 'Baby Pink', 'Lavender', 'Beige'],
    priceLabel: '₹899 (Free Shipping)',
    notes: '180 GSM 100% breathable cotton. Available in vibrant DTF or ultra-soft DTG printing.'
  },
  {
    id: 'heavyweight-hoodie',
    category: 'Custom Outerwear • 400 GSM',
    name: 'Custom Oversized Hoodie (400 GSM)',
    image: './js/singlecolor-heavy-hoodie.jpg.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colours: ['Black', 'White', 'Navy Blue', 'Olive Green', 'Beige', 'Lavender', 'Maroon', 'Charcoal Grey'],
    priceLabel: '₹1,649 (Free Shipping)',
    notes: '400 GSM ultra-heavyweight cotton fleece. Front, back, or both-sides printing supported.'
  },
  {
    id: 'trilayer-hoodie',
    category: 'Custom Outerwear • 300 GSM',
    name: 'Custom TriLayer Hoodie (300 GSM)',
    image: './js/heavy-hoodie.jpg (2).jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colours: ['Black', 'White', 'Navy Blue', 'Grey Melange', 'Olive Green', 'Maroon', 'Lavender', 'Beige', 'Royal Blue'],
    priceLabel: '₹1,349 (Free Shipping)',
    notes: '300 GSM TriLayer cotton fleece with smooth print surface and structured hood.'
  },
  {
    id: 'crewneck-sweatshirt',
    category: 'Custom Outerwear • 300 GSM',
    name: 'Custom TriLayer Sweatshirt (300 GSM)',
    image: './js/sweatshirt.jpg.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colours: ['Black', 'White', 'Navy Blue', 'Grey Melange', 'Olive Green', 'Maroon', 'Lavender', 'Beige', 'Mustard Yellow'],
    priceLabel: '₹1,249 (Free Shipping)',
    notes: '300 GSM TriLayer cotton fleece crewneck. Instant AI artwork verification before order.'
  },
  {
    id: 'comfort-joggers',
    category: 'Custom Bottomwear • 260 GSM',
    name: 'Custom TriLayer Joggers (260 GSM)',
    image: './js/joggers.jpg.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colours: ['Black', 'Navy Blue', 'Grey Melange', 'Olive Green', 'Charcoal Grey'],
    priceLabel: '₹1,299 (Free Shipping)',
    notes: '260 GSM cotton joggers with custom Left Thigh / Pocket or Right Leg artwork placement.'
  },
  {
    id: 'baggy-sweatpants',
    category: 'Custom Bottomwear • 260 GSM',
    name: 'Custom Baggy Sweatpants (260 GSM)',
    image: './js/baggy-pants.jpg.jpg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colours: ['Black', 'Navy Blue', 'Grey Melange', 'Olive Green', 'Beige'],
    priceLabel: '₹1,299 (Free Shipping)',
    notes: '260 GSM relaxed loose-fit baggy sweatpants with custom thigh/leg graphic printing.'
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
