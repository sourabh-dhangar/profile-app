const express = require('express');
const router = express.Router();
const {
  claimCleanUsername,
  buildStarterWebsitePayload,
  sanitizeUsernameBase,
} = require('../utils/starterWebsite');

/**
 * Built-in generative templates for intelligent, offline-resilient bio generation
 */
const BIO_PATTERNS = {
  professional: [
    (p, kw) => `${p} dedicated to delivering high-impact solutions. Specialized in ${kw || 'scalable systems and innovation'}. Focused on engineering excellence and measurable results.`,
    (p, kw) => `Experienced ${p} bridging the gap between vision and execution. Passionate about ${kw || 'quality craft, collaboration, and modern technology'}.`,
    (p, kw) => `Results-driven ${p} transforming complex challenges into elegant solutions. Core focus: ${kw || 'sustainable growth, performance, and best practices'}.`,
  ],
  creative: [
    (p, kw) => `Crafting digital magic as a ${p} ✨ Exploring the intersection of design, code, and story. Building with ${kw || 'passion and bold ideas'}.`,
    (p, kw) => `Daydreamer & disciplined ${p} 🎨 Obsessed with thoughtful details and experiences that resonate. Focused on ${kw || 'curating impactful work'}.`,
    (p, kw) => `Creative ${p} making waves across digital spaces. Shaping stories and products around ${kw || 'authenticity and expression'}.`,
  ],
  minimalist: [
    (p, kw) => `${p}. Building with ${kw || 'purpose, simplicity, and speed'}.`,
    (p, kw) => `${p} • Focus: ${kw || 'clean execution & craft'} • Less noise, more signal.`,
    (p, kw) => `${p} based in the digital world. Curating ${kw || 'minimalist solutions and ideas'}.`,
  ],
  punchy: [
    (p, kw) => `${p} on a mission. Shipping fast, iterating relentlessly, mastering ${kw || 'the modern stack'}. Let's build something unforgettable. 🚀`,
    (p, kw) => `High-energy ${p} turning bold concepts into reality. Driven by curiosity and ${kw || 'relentless execution'}. ⚡`,
    (p, kw) => `Zero fluff. Pure impact. ${p} innovating in ${kw || 'modern tech & products'}. Check out my work below 👇`,
  ],
};

const CAPTION_PATTERNS = {
  engaging: [
    (topic) => `Here's a behind-the-scenes look at ${topic || 'what we are building today'}! What do you think of this approach? Drop your thoughts below 👇 #buildinpublic #creator #viral #reels`,
    (topic) => `The one thing I wish I knew earlier about ${topic || 'this journey'}. Save this for your next project! 💡 #tips #lifehacks #process #creatorgrowth`,
    (topic) => `Watch till the end to see how ${topic || 'this came together'}! 🎬 #reelsvideo #bts #dailygrind #foryou`,
  ],
  punchy: [
    (topic) => `No shortcuts, just consistency. ${topic || 'Leveling up every single day'} 🚀 #grind #focus #levels #reels`,
    (topic) => `This changed everything for me: ${topic || 'working in public'} ⚡ #mindset #shipit #execute`,
    (topic) => `30 seconds of pure focus on ${topic || 'building the craft'}. Let's get it. 💥 #creator #explore #reelsindia`,
  ],
  creative: [
    (topic) => `Finding rhythm and flow through ${topic || 'every detail of the process'} ✨ #aesthetic #mood #creativeprocess #vlog`,
    (topic) => `A little spark of inspiration for anyone working on ${topic || 'their passions'} today 🌿 #artofcraft #storytelling #reels`,
    (topic) => `Turning raw ideas into reality: ${topic || 'from concept to execution'} 🎨 #creativelife #dailyvlog #inspire`,
  ],
};

/**
 * POST /api/v1/ai/generate-bio
 * Body: { profession, tone, keywords, currentBio }
 */
router.post('/generate-bio', async (req, res, next) => {
  try {
    const {
      profession = 'Creator',
      tone = 'professional',
      keywords = [],
      currentBio = '',
    } = req.body;

    const normalizedTone = (tone && BIO_PATTERNS[tone.toLowerCase()]) ? tone.toLowerCase() : 'professional';
    const kwString = Array.isArray(keywords)
      ? keywords.filter(Boolean).join(', ')
      : typeof keywords === 'string'
      ? keywords
      : '';

    const generators = BIO_PATTERNS[normalizedTone] || BIO_PATTERNS.professional;
    const suggestions = generators.map((fn) => fn(profession, kwString));

    if (currentBio && currentBio.trim().length > 0) {
      suggestions.unshift(
        `Polished version: ${currentBio.trim()} (Refined for ${normalizedTone} tone with emphasis on ${profession}).`
      );
    }

    res.status(200).json({
      success: true,
      data: {
        profession,
        tone: normalizedTone,
        suggestions,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/ai/generate-caption
 * Body: { topic, tone }
 */
router.post('/generate-caption', async (req, res, next) => {
  try {
    const { topic = 'my work', tone = 'engaging' } = req.body;
    const normalizedTone = (tone && CAPTION_PATTERNS[tone.toLowerCase()]) ? tone.toLowerCase() : 'engaging';
    const generators = CAPTION_PATTERNS[normalizedTone] || CAPTION_PATTERNS.engaging;
    const suggestions = generators.map((fn) => fn(topic));

    res.status(200).json({
      success: true,
      data: {
        topic,
        tone: normalizedTone,
        suggestions,
      },
    });
  } catch (error) {
    next(error);
  }
});

const DOMAIN_FALLBACK_CONTENT = {
  'IT & Software': {
    tagline: 'Scalable Web, Cloud & Software Engineering Solutions',
    bio: (name, city) => `${name} builds reliable, high-performance web applications, APIs, and cloud systems${city ? ` from ${city}` : ''}. Focused on clean architecture, rapid delivery, and measurable business outcomes.`,
  },
  'Finance & Accounting': {
    tagline: 'Trusted Tax, Audit, Wealth & Financial Advisory',
    bio: (name, city) => `${name} provides transparent financial planning, GST/tax compliance, and strategic advisory${city ? ` in ${city}` : ''}. Helping individuals and businesses make confident financial decisions.`,
  },
  'Salon & Beauty': {
    tagline: 'Precision Styling, Bridal Makeover & Luxury Self-Care',
    bio: (name, city) => `Welcome to ${name}${city ? ` in ${city}` : ''}. We specialize in signature haircuts, bridal transformations, skin rituals, and relaxing spa experiences tailored to your look.`,
  },
  'Doctor & Clinic': {
    tagline: 'Compassionate, Evidence-Based Medical Care',
    bio: (name, city) => `${name} offers personalized consultations, accurate diagnostics, and modern treatment plans${city ? ` in ${city}` : ''}. Committed to patient comfort and long-term wellness.`,
  },
  'Fitness & Health': {
    tagline: 'Transformative Strength, Mobility & Nutrition Coaching',
    bio: (name, city) => `${name} helps clients build sustainable strength, fat loss, and peak athletic conditioning${city ? ` in ${city}` : ''}. Structured 1-on-1 and group programs built around your goals.`,
  },
  'Restaurant & Food': {
    tagline: 'Fresh Ingredients, Signature Recipes & Memorable Dining',
    bio: (name, city) => `${name} serves freshly crafted dishes, chef specials, and warm hospitality${city ? ` in ${city}` : ''}. Available for dine-in, takeaway, and quick local delivery.`,
  },
  'Professional Services': {
    tagline: 'Dedicated Legal, Advisory & Business Consulting',
    bio: (name, city) => `${name} delivers clear, actionable counsel and end-to-end compliance support${city ? ` in ${city}` : ''}. Trusted by founders, families, and growing enterprises.`,
  },
  'Education & Coaching': {
    tagline: 'Concept Clarity, Mentorship & Result-Driven Learning',
    bio: (name, city) => `${name} empowers students and professionals with structured courses, live doubt-solving, and personalized mentorship${city ? ` in ${city}` : ''}.`,
  },
  'Real Estate': {
    tagline: 'Verified Properties, Transparent Deals & Site Visits',
    bio: (name, city) => `${name} helps buyers, investors, and tenants discover verified residential and commercial spaces${city ? ` across ${city}` : ''}.`,
  },
  'Retail & Commerce': {
    tagline: 'Curated Quality Products & Seamless Storefront Experience',
    bio: (name, city) => `${name} brings handpicked collections, fair pricing, and personalized customer service${city ? ` in ${city}` : ''}.`,
  },
  'Content Creator & Artist': {
    tagline: 'Visual Storytelling, Brand Collaborations & Digital Craft',
    bio: (name, city) => `${name} creates engaging video reels, visual design, and authentic brand campaigns${city ? ` from ${city}` : ''}.`,
  },
};

/**
 * POST /api/v1/ai/generate-domain-content
 * Body: { category, subCategory, name, city }
 */
router.post('/generate-domain-content', async (req, res, next) => {
  try {
    const {
      category = 'Other Business',
      subCategory = '',
      name = 'Our Business',
      city = '',
    } = req.body;

    // Optional Gemini API generation if @google/genai and GEMINI_API_KEY are configured
    if (process.env.GEMINI_API_KEY) {
      try {
        const { GoogleGenAI } = require('@google/genai');
        const ai = new GoogleGenAI({ apiVersion: 'v1' });
        const prompt = `Generate concise website copy in JSON for a "${category}" business named "${name}"${subCategory ? ` specializing in "${subCategory}"` : ''}${city ? ` located in "${city}"` : ''}. Return ONLY valid JSON with keys: "tagline" (max 10 words) and "bio" (max 45 words, professional and welcoming).`;
        const interaction = await ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: prompt,
        });
        const rawText = (interaction?.output_text || '').trim();
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.tagline && parsed.bio) {
            return res.status(200).json({
              success: true,
              data: {
                tagline: String(parsed.tagline).slice(0, 140),
                bio: String(parsed.bio).slice(0, 480),
                source: 'gemini',
              },
            });
          }
        }
      } catch (aiErr) {
        // Fall back silently to deterministic domain templates
      }
    }

    const template = DOMAIN_FALLBACK_CONTENT[category];
    const tagline = template
      ? template.tagline
      : `${subCategory || category} — Quality Service & Trusted Expertise`;
    const bio = template
      ? template.bio(name, city)
      : `${name} provides specialized ${subCategory || category} services${city ? ` in ${city}` : ''}. Connect directly to explore offerings, read client reviews, and book an appointment.`;

    return res.status(200).json({
      success: true,
      data: {
        tagline,
        bio,
        source: 'template',
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/ai/starter-preview
 * Body: { name, category, subCategory, city, profileType, preferredUsername }
 */
router.post('/starter-preview', async (req, res, next) => {
  try {
    const {
      name = '',
      category = 'Content Creator & Artist',
      subCategory = '',
      city = '',
      profileType = 'Creator',
      preferredUsername = '',
    } = req.body || {};

    const cleanInput = preferredUsername?.trim() || name?.trim() || 'my-site';
    const { username, exactMatch } = await claimCleanUsername(cleanInput);
    const starter = buildStarterWebsitePayload({
      name: name?.trim() || 'Your Website',
      category,
      subCategory,
      city,
      profileType,
    });

    return res.status(200).json({
      success: true,
      data: {
        suggestedUsername: username,
        requestedSlug: sanitizeUsernameBase(cleanInput),
        exactMatch,
        starter,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
