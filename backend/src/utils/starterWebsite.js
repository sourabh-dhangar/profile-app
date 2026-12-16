const Profile = require('../models/Profile');

const RESERVED_USERNAMES = [
  'admin', 'administrator', 'root', 'api', 'dashboard', 'login', 'signup',
  'register', 'auth', 'reels', 'feed', 'discover', 'discovery', 'settings',
  'profile', 'profiles', 'p', 'help', 'support', 'terms', 'privacy',
  'about', 'contact', 'system', 'me', 'inquiries', 'analytics', 'null',
  'undefined', 'test', 'official', 'app', 'myprofile', 'profilego', 'messages',
  'ref', 'r',
];

/**
 * Normalize any business/creator name into a clean URL handle
 * matching ProfileSchema username rules (/^[a-z0-9][a-z0-9._-]*[a-z0-9]$/).
 */
function sanitizeUsernameBase(raw = '') {
  let slug = String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 22);

  if (slug.length < 3) {
    slug = `${slug || 'site'}-pro`;
  }
  slug = slug.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
  if (slug.length < 3) slug = 'my-site';
  if (RESERVED_USERNAMES.includes(slug)) {
    slug = `${slug}-site`;
  }
  return slug;
}

/**
 * Claim the cleanest available website handle for a user/business.
 */
async function claimCleanUsername(preferredOrName = '') {
  const base = sanitizeUsernameBase(preferredOrName);
  const baseTaken = RESERVED_USERNAMES.includes(base) || (await Profile.exists({ username: base }));
  if (!baseTaken) {
    return { username: base, exactMatch: true };
  }

  for (let i = 2; i <= 25; i += 1) {
    const candidate = `${base.slice(0, 25)}-${i}`;
    // eslint-disable-next-line no-await-in-loop
    const taken = RESERVED_USERNAMES.includes(candidate) || (await Profile.exists({ username: candidate }));
    if (!taken) {
      return { username: candidate, exactMatch: false };
    }
  }

  const fallback = `${base.slice(0, 20)}-${Math.random().toString(36).substring(2, 6)}`;
  return { username: fallback, exactMatch: false };
}

const STARTER_TEMPLATES = {
  'Salon & Beauty': {
    theme: 'sunset-gradient',
    tagline: 'Signature Styling, Bridal Care & Walk-In Appointments',
    heroHeadline: (name) => `${name} — Crafted Looks & Effortless Self-Care`,
    bio: (name, city) =>
      `Welcome to ${name}${city ? ` in ${city}` : ''}. Explore our transparent service rate card, transformation reels, and book your next appointment directly on WhatsApp.`,
    highlights: (city) => [
      { icon: '💇', title: 'Hair & Bridal', subtitle: 'Signature Styling' },
      { icon: '📋', title: 'Clear Pricing', subtitle: 'No Hidden Fees' },
      { icon: '⚡', title: 'Instant Booking', subtitle: '1-Tap WhatsApp' },
      { icon: '📍', title: city || 'Local Studio', subtitle: 'Walk-ins Welcome' },
    ],
    sections: (name) => [
      {
        type: 'about',
        title: 'Our Studio Story',
        content: {
          text: `${name} brings modern hair, skin, and bridal care with transparent pricing and personal attention.`,
        },
      },
      {
        type: 'services',
        title: 'Popular Services & Starting Rates',
        content: {
          items: [
            'Signature Haircut & Styling • ₹499+',
            'Keratin & Smoothening Care • ₹2,999+',
            'Bridal & Party Makeover • ₹8,500+',
            'Relaxing Facial & Skin Ritual • ₹1,199+',
          ],
        },
      },
      {
        type: 'business_info',
        title: 'Visit & Timings',
        content: {
          text: 'Open Tuesday – Sunday, 10:00 AM – 8:30 PM. Tap WhatsApp or Call to reserve your slot.',
        },
      },
    ],
  },
  'Doctor & Clinic': {
    theme: 'clean-light',
    tagline: 'Compassionate Consultations & Evidence-Based Care',
    heroHeadline: (name) => `${name} — Trusted Medical Care Without the Wait`,
    bio: (name, city) =>
      `${name}${city ? ` in ${city}` : ''} provides personalized consultations, clear treatment plans, and quick appointment scheduling for patients and families.`,
    highlights: (city) => [
      { icon: '🩺', title: 'Consultations', subtitle: 'Morning & Evening' },
      { icon: '✅', title: 'Verified Care', subtitle: 'Evidence-Based' },
      { icon: '💬', title: 'Direct Inquiry', subtitle: 'Fast Response' },
      { icon: '📍', title: city || 'Clinic Visit', subtitle: 'Easy Directions' },
    ],
    sections: (name) => [
      {
        type: 'about',
        title: 'About the Clinic',
        content: {
          text: `${name} is committed to attentive, patient-first diagnosis and transparent guidance.`,
        },
      },
      {
        type: 'services',
        title: 'Consultations & Care',
        content: {
          items: [
            'In-Clinic Consultation & Checkup',
            'Follow-Up & Care Plan Review',
            'Preventive Health Screening',
          ],
        },
      },
      {
        type: 'business_info',
        title: 'Clinic Hours & Appointments',
        content: {
          text: 'Morning: 10:00 AM – 1:30 PM • Evening: 5:00 PM – 8:30 PM. Message directly to confirm your slot.',
        },
      },
    ],
  },
  'Restaurant & Food': {
    theme: 'minimalist-luxe',
    tagline: 'Fresh Ingredients, Signature Dishes & Fast Ordering',
    heroHeadline: (name) => `${name} — Freshly Made, Ready to Taste`,
    bio: (name, city) =>
      `Discover ${name}${city ? ` in ${city}` : ''}. Browse our digital menu, chef specials, and message us directly for table reservations or takeaway.`,
    highlights: (city) => [
      { icon: '🍽️', title: 'Fresh Menu', subtitle: 'Chef Specials Daily' },
      { icon: '🛵', title: 'Zero Commission', subtitle: 'Order Direct' },
      { icon: '☕', title: 'Dine-In & Cafe', subtitle: 'Warm Hospitality' },
      { icon: '📍', title: city || 'Visit Us', subtitle: 'Open Today' },
    ],
    sections: (name) => [
      {
        type: 'about',
        title: 'Our Kitchen',
        content: {
          text: `${name} serves freshly prepared specialties crafted daily with quality ingredients.`,
        },
      },
      {
        type: 'menu',
        title: 'House Favorites Menu',
        content: {
          items: [
            'Chef Signature Platter • ₹349',
            'House Special Combo • ₹249',
            'Freshly Brewed Beverages • ₹129+',
          ],
        },
      },
      {
        type: 'business_info',
        title: 'Reservations & Takeaway',
        content: {
          text: 'Open Daily 11:00 AM – 11:00 PM. Tap WhatsApp to book a table or place a direct pickup order.',
        },
      },
    ],
  },
  'Retail & Commerce': {
    theme: 'default',
    tagline: 'Curated Collections, Fair Prices & Instant WhatsApp Orders',
    heroHeadline: (name) => `${name} — Browse Our Storefront Anytime`,
    bio: (name, city) =>
      `Shop ${name}${city ? ` in ${city}` : ''}. Browse featured collections, check availability, and message us directly on WhatsApp with zero middleman fees.`,
    highlights: (city) => [
      { icon: '🛍️', title: 'Curated Stock', subtitle: 'Fresh Arrivals' },
      { icon: '💬', title: 'Direct Orders', subtitle: 'Chat & Reserve' },
      { icon: '🏷️', title: 'Best Value', subtitle: 'Store Prices' },
      { icon: '📍', title: city || 'Local Store', subtitle: 'Pickup & Delivery' },
    ],
    sections: (name) => [
      {
        type: 'about',
        title: 'About Our Store',
        content: {
          text: `${name} offers handpicked products with honest pricing and quick customer support.`,
        },
      },
      {
        type: 'products',
        title: 'Featured Catalog',
        content: {
          items: [
            'New Season Bestsellers',
            'Value Bundles & Gift Packs',
            'Custom Orders Available on Request',
          ],
        },
      },
      {
        type: 'business_info',
        title: 'Store Hours & Ordering',
        content: {
          text: 'Open 10:30 AM – 9:00 PM. Tap WhatsApp or Send Inquiry to check stock and delivery.',
        },
      },
    ],
  },
  'Fitness & Health': {
    theme: 'cyberpunk-emerald',
    tagline: 'Strength, Transformation Programs & Personal Coaching',
    heroHeadline: (name) => `${name} — Train Smarter, Transform Faster`,
    bio: (name, city) =>
      `${name}${city ? ` in ${city}` : ''} helps members build real strength, stamina, and sustainable fitness habits through guided training and nutrition support.`,
    highlights: (city) => [
      { icon: '🏋️', title: 'Coaching', subtitle: '1-on-1 & Group' },
      { icon: '🥗', title: 'Diet Plans', subtitle: 'Goal-Focused' },
      { icon: '🔥', title: 'Free Trial', subtitle: 'Book First Visit' },
      { icon: '📍', title: city || 'Studio', subtitle: 'Morning & Evening' },
    ],
    sections: (name) => [
      {
        type: 'about',
        title: 'Training Philosophy',
        content: {
          text: `${name} combines structured strength training, mobility work, and practical nutrition.`,
        },
      },
      {
        type: 'services',
        title: 'Programs & Memberships',
        content: {
          items: [
            '12-Week Transformation Program',
            '1-on-1 Personal Training',
            'Monthly Gym & Group Conditioning',
          ],
        },
      },
    ],
  },
  'IT & Software': {
    theme: 'default',
    tagline: 'Modern Web, Mobile & Cloud Solutions That Ship Fast',
    heroHeadline: (name) => `${name} — Building Reliable Digital Products`,
    bio: (name, city) =>
      `${name}${city ? ` based in ${city}` : ''} designs and ships fast websites, mobile apps, and scalable backend systems for growing teams.`,
    highlights: (city) => [
      { icon: '💻', title: 'Full-Stack', subtitle: 'Web & Mobile Apps' },
      { icon: '🚀', title: 'Fast Delivery', subtitle: 'Production Ready' },
      { icon: '🤝', title: 'Direct Chat', subtitle: 'Discuss Scope' },
      { icon: '📍', title: city || 'Remote Ready', subtitle: 'Global Clients' },
    ],
    sections: (name) => [
      {
        type: 'about',
        title: 'About My Work',
        content: {
          text: `${name} focuses on clean engineering, responsive interfaces, and dependable systems.`,
        },
      },
      {
        type: 'skills',
        title: 'Core Capabilities',
        content: {
          items: ['Web Applications', 'Mobile Apps', 'APIs & Databases', 'UI/UX Polish'],
        },
      },
      {
        type: 'portfolio',
        title: 'Featured Services',
        content: {
          items: [
            { title: 'Product & Website Build', description: 'End-to-end responsive design and launch.' },
            { title: 'Technical Consultation', description: 'Architecture audit and performance tuning.' },
          ],
        },
      },
    ],
  },
};

function buildStarterWebsitePayload({
  name = 'My Website',
  category = 'Content Creator & Artist',
  subCategory = '',
  city = '',
  profileType = 'Creator',
} = {}) {
  const cleanName = String(name || 'My Website').trim() || 'My Website';
  const cleanCity = String(city || '').trim();
  const tmpl = STARTER_TEMPLATES[category];

  if (tmpl) {
    return {
      theme: tmpl.theme,
      heroHeadline: tmpl.heroHeadline(cleanName),
      tagline: tmpl.tagline,
      bio: tmpl.bio(cleanName, cleanCity),
      highlights: tmpl.highlights(cleanCity),
      sections: tmpl.sections(cleanName),
    };
  }

  const label = subCategory || category || profileType || 'Services';
  return {
    theme: 'default',
    heroHeadline: `${cleanName} — Official Free Website`,
    tagline: `${label} • Direct Contact, Offerings & Portfolio`,
    bio: `${cleanName}${cleanCity ? ` in ${cleanCity}` : ''} shares ${label.toLowerCase()} offerings, portfolio highlights, and instant WhatsApp & direct messaging — all in one free website.`,
    highlights: [
      { icon: '✨', title: label, subtitle: 'Verified Website' },
      { icon: '💬', title: 'Direct Chat', subtitle: 'Quick Replies' },
      { icon: '📱', title: 'Instant QR', subtitle: 'Easy Sharing' },
      { icon: '📍', title: cleanCity || 'Available Now', subtitle: 'Always Online' },
    ],
    sections: [
      {
        type: 'about',
        title: 'About',
        content: {
          text: `Welcome to ${cleanName}. Explore our key offerings below and message us directly anytime.`,
        },
      },
      {
        type: 'services',
        title: 'What We Offer',
        content: {
          items: [
            `${label} Consultation`,
            'Custom Packages & Quotes',
            'Direct Support & Booking',
          ],
        },
      },
    ],
  };
}

module.exports = {
  RESERVED_USERNAMES,
  sanitizeUsernameBase,
  claimCleanUsername,
  buildStarterWebsitePayload,
};
