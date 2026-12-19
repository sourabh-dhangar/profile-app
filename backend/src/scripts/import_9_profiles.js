const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Profile = require('../models/Profile');
const ProfileLookup = require('../models/ProfileLookup');
const config = require('../config/env');
const { hashPhone, normalizePhone } = require('../utils/crypto');
const { generateQRCodeDataURL } = require('../utils/qr');
const { claimCleanUsername } = require('../utils/starterWebsite');
const { ensureUserEconomyInitialized } = require('../utils/coins');

const DEFAULT_PASSWORD = '123456789';

const PROFILES = [
  {
    name: 'Mahesh Raut',
    loginId: 'mahesh@swid.in',
    designation: 'Sales Operations Head',
    company: 'Swid Renewables Limited (Industrial Solar PV | Energy Storage)',
    phones: ['+91-91122 55000'],
    email: 'mahesh@swid.in',
    secondaryEmail: '',
    website: 'www.swid.in',
    address: 'HQ: A201, Lohia Jain IT Park, Kothrud, Pune - 411030',
    city: 'Pune',
    notes: '30+ cities, 9+ states',
    profileType: 'SmallBusiness',
    category: 'Other Business',
    gstNumber: '',
    domainFields: {},
  },
  {
    name: 'Gaurav Garud',
    loginId: 'saptasheel@gmail.com',
    designation: 'Marketing Head',
    company: 'Saptasheel Group Real Estate',
    phones: ['9527930299'],
    email: 'saptasheel@gmail.com',
    secondaryEmail: '',
    website: '',
    address: '503 Serene Spaces, Opp Kunal Aspiree, Balewadi, Pune - 411045',
    city: 'Pune',
    notes: '',
    profileType: 'Professional',
    category: 'Real Estate',
    gstNumber: '',
    domainFields: {},
  },
  {
    name: 'Ashish Shrigire',
    loginId: 'ashish.shrigire@gmail.com',
    designation: 'Advocate (LL.M)',
    company: 'Independent practice',
    phones: ['09423775364', '08329594510'],
    email: 'ashish.shrigire@gmail.com',
    secondaryEmail: '',
    website: '',
    address: 'Shop No 4, Kale Elite, Next to Sub Registrar Office Haveli 15, Pashan, Pune - 411021',
    city: 'Pune',
    notes: '',
    profileType: 'Professional',
    category: 'Professional Services',
    gstNumber: '',
    domainFields: {},
  },
  {
    name: 'Praksh Nawargaonkar',
    loginId: 'prakashn@dhootbuilders.com',
    designation: 'CEO Projects',
    company: 'Dhoot Builders (Engineers, Contractors & Promotors)',
    phones: ['9766330188'],
    email: 'prakashn@dhootbuilders.com',
    secondaryEmail: '',
    website: '',
    address: '302, Sanskruti Lifespaces, Next to My Car Maruti Showroom, Bhumkar Chowk, Wakad, Pune - 411057',
    city: 'Pune',
    notes: '',
    profileType: 'Businessman',
    category: 'Real Estate',
    gstNumber: '',
    domainFields: {},
  },
  {
    name: 'Vijay Manakikar',
    loginId: 'manakikarvijay@gmail.com',
    designation: 'Director',
    company: 'Vijay Enterprises (Property and F&B Franchise Consultant)',
    phones: ['9657746655'],
    email: 'manakikarvijay@gmail.com',
    secondaryEmail: 'manakikarvijay@yahoo.co.in',
    website: '',
    address: '9, Meena Sai Apartment, 4th Floor, Pushpak Park, Aundh, Pune',
    city: 'Pune',
    notes: 'RERA No: A52100000028 | GSTN: 27BDGPM8402A1ZW',
    profileType: 'Businessman',
    category: 'Real Estate',
    gstNumber: '27BDGPM8402A1ZW',
    domainFields: {
      reraNumber: 'A52100000028',
    },
  },
  {
    name: 'Dr. Pravin V. Masurkar',
    loginId: 'pravin.masurkar@myprofile.in',
    designation: 'Doctor (B.A.M.S. (Bom.), D.Ac. (I.M.A.A.))',
    company: 'Clinic',
    phones: ['9422373453', '9422071617'],
    email: '',
    authEmail: 'pravin.masurkar@myprofile.in',
    secondaryEmail: '',
    website: '',
    address: 'Clinic: Behind Hotel TARA, Nevagi Galli, Sawantwadi | Residence: A/P Kolgaon, Tal. Sawantwadi, Dist. Sindhudurg',
    city: 'Sawantwadi',
    notes: 'Reg. No. I-23273 A-1',
    profileType: 'Professional',
    category: 'Doctor & Clinic',
    gstNumber: '',
    domainFields: {
      qualifications: 'B.A.M.S. (Bom.), D.Ac. (I.M.A.A.)',
      medicalRegNo: 'I-23273 A-1',
    },
  },
  {
    name: 'Dr. Mrs. Prajakta P. Masurkar',
    loginId: 'prajakta.masurkar@myprofile.in',
    designation: 'Doctor (B.H.M.S. (Mumbai))',
    company: 'Clinic',
    phones: ['9422596090'],
    email: '',
    authEmail: 'prajakta.masurkar@myprofile.in',
    secondaryEmail: '',
    website: '',
    address: 'Clinic: Behind Hotel TARA, Nevagi Galli, Sawantwadi | Residence: A/P Kolgaon, Tal. Sawantwadi, Dist. Sindhudurg',
    city: 'Sawantwadi',
    notes: 'Reg. No. 39674',
    profileType: 'Professional',
    category: 'Doctor & Clinic',
    gstNumber: '',
    domainFields: {
      qualifications: 'B.H.M.S. (Mumbai)',
      medicalRegNo: '39674',
    },
  },
  {
    name: 'Vijay Singh',
    loginId: 'vijay.singh3@sbicapsec.com',
    designation: 'Home Loan Sales Executive',
    company: 'SBICAP Securities Limited (Home Loan Division), authorized distribution arm for SBI Home Loan',
    phones: ['+91 9834105093'],
    email: 'vijay.singh3@sbicapsec.com',
    secondaryEmail: '',
    website: '',
    address: 'Mezzanine Floor, C/o State Bank of India, Erandvane Branch, In front of SNDT College Gate, Karve Road, Pune - 411004',
    city: 'Pune',
    notes: '',
    profileType: 'Professional',
    category: 'Finance & Accounting',
    gstNumber: '',
    domainFields: {},
  },
  {
    name: 'Saurabh Ajgaonkar',
    loginId: 'sajgaonkar@chaitanyagroup.info',
    designation: 'Sr. Manager - Sales',
    company: 'Chaitanya Corp (Industrial Land | Compliance | Execution | Delivered)',
    phones: ['9156065091'],
    email: 'sajgaonkar@chaitanyagroup.info',
    secondaryEmail: '',
    website: 'www.chaitanyagroup.info',
    address: "Bldg 'M', No. 1 & 2, Pinnac Memories - II, Kothrud, Pune - 38",
    city: 'Pune',
    notes: '',
    profileType: 'Professional',
    category: 'Real Estate',
    gstNumber: '',
    domainFields: {},
  },
];

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function getLast10(phone = '') {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function normalizeWebsiteUrl(raw = '') {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

async function ensureIndexesForImport() {
  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  const names = new Set(collections.map((c) => c.name));

  if (names.has('users')) {
    const userIndexes = await db.collection('users').indexes();
    const legacyMobileIdx = userIndexes.find(
      (idx) => idx.key && idx.key.mobile === 1 && idx.unique
    );
    if (legacyMobileIdx) {
      await db.collection('users').dropIndex(legacyMobileIdx.name);
      console.log(`Dropped legacy unique index ${legacyMobileIdx.name} on users`);
    }
    await User.syncIndexes();
  }

  if (names.has('profilelookups')) {
    const lookupIndexes = await db.collection('profilelookups').indexes();
    const legacyHashedIdx = lookupIndexes.find(
      (idx) => idx.key && idx.key.hashedPhone === 1 && Object.keys(idx.key).length === 1 && idx.unique
    );
    if (legacyHashedIdx) {
      await db.collection('profilelookups').dropIndex(legacyHashedIdx.name);
      console.log(`Dropped legacy unique index ${legacyHashedIdx.name} on profilelookups`);
    }
    await ProfileLookup.syncIndexes();
  }
}

async function findDuplicate(entry) {
  const emails = [entry.email, entry.authEmail, entry.secondaryEmail]
    .map((e) => String(e || '').trim().toLowerCase())
    .filter(Boolean);

  const phoneLast10s = entry.phones.map(getLast10).filter((d) => d.length === 10);
  const phoneVariants = new Set();
  for (const raw of entry.phones) {
    const trimmed = String(raw || '').trim();
    if (trimmed) phoneVariants.add(trimmed);
    const last10 = getLast10(trimmed);
    if (last10.length === 10) {
      phoneVariants.add(last10);
      phoneVariants.add(`+91${last10}`);
      phoneVariants.add(`0${last10}`);
    }
  }

  const userOr = [];
  if (emails.length > 0) {
    userOr.push({ email: { $in: emails } });
  }
  if (phoneVariants.size > 0) {
    userOr.push({ mobile: { $in: Array.from(phoneVariants) } });
  }
  for (const d10 of phoneLast10s) {
    const pattern = d10.split('').map(escapeRegex).join('[\\s\\-]*');
    userOr.push({ mobile: { $regex: new RegExp(`${pattern}$`) } });
  }

  if (userOr.length > 0) {
    const existingUser = await User.findOne({ $or: userOr }).lean();
    if (existingUser) {
      return `Existing User matched (${existingUser.email || existingUser.mobile})`;
    }
  }

  const profileOr = [];
  if (emails.length > 0) {
    const emailRegexes = emails.map((e) => new RegExp(`^${escapeRegex(e)}$`, 'i'));
    profileOr.push({ 'contactDetails.email': { $in: emailRegexes } });
  }
  for (const d10 of phoneLast10s) {
    const pattern = d10.split('').map(escapeRegex).join('[\\s\\-]*');
    const regex = new RegExp(`${pattern}$`);
    profileOr.push(
      { 'contactDetails.phone': { $regex: regex } },
      { 'contactDetails.whatsapp': { $regex: regex } },
      { 'businessDetails.whatsappNumber': { $regex: regex } }
    );
  }

  if (profileOr.length > 0) {
    const existingProfile = await Profile.findOne({ $or: profileOr }).lean();
    if (existingProfile) {
      return `Existing Profile matched (@${existingProfile.username})`;
    }
  }

  return null;
}

function buildCustomFields(entry) {
  const fields = [];
  if (entry.designation) {
    fields.push({ icon: '💼', label: 'Designation', value: entry.designation });
  }
  if (entry.company) {
    fields.push({ icon: '🏢', label: 'Company', value: entry.company });
  }
  if (entry.phones.length > 1) {
    entry.phones.slice(1).forEach((secPhone, idx) => {
      fields.push({
        icon: '📞',
        label: entry.phones.length > 2 ? `Secondary Phone ${idx + 1}` : 'Secondary Phone',
        value: secPhone,
      });
    });
  }
  if (entry.secondaryEmail) {
    fields.push({ icon: '✉️', label: 'Secondary Email', value: entry.secondaryEmail });
  }
  if (entry.notes) {
    fields.push({ icon: '📝', label: 'Notes', value: entry.notes });
  }
  return fields;
}

async function createProfileAccount(entry) {
  const primaryPhoneRaw = entry.phones[0] || '';
  const primaryLast10 = getLast10(primaryPhoneRaw);
  const normalizedPrimaryMobile = primaryLast10.length === 10
    ? `+91${primaryLast10}`
    : normalizePhone(primaryPhoneRaw, '+91');

  const normalizedContactEmail = entry.email ? entry.email.trim().toLowerCase() : '';
  const authEmail = (entry.authEmail || normalizedContactEmail || '').trim().toLowerCase();

  const user = new User({
    email: authEmail,
    password: DEFAULT_PASSWORD,
    name: entry.name,
    mobile: normalizedPrimaryMobile,
    countryCode: '+91',
    isVerified: true,
    role: 'user',
    accountStatus: 'active',
  });
  await user.save();
  await ensureUserEconomyInitialized(user);

  const { username } = await claimCleanUsername(entry.name);
  const baseFrontendUrl = (config.frontendUrl && !config.frontendUrl.includes('localhost'))
    ? config.frontendUrl.replace(/\/+$/, '')
    : 'https://myprofile-official-web.vercel.app';
  const profileWebUrl = `${baseFrontendUrl}/p/${username}`;

  let qrCodeUrl = '';
  try {
    qrCodeUrl = await generateQRCodeDataURL(profileWebUrl);
  } catch (qrErr) {
    console.warn(`QR generation warning for ${entry.name}: ${qrErr.message}`);
  }

  const websiteUrl = normalizeWebsiteUrl(entry.website);
  const socialLinks = websiteUrl ? [{ platform: 'website', url: websiteUrl }] : [];
  const bioParts = [];
  if (entry.designation && entry.company) {
    bioParts.push(`${entry.designation} — ${entry.company}`);
  } else if (entry.designation || entry.company) {
    bioParts.push(entry.designation || entry.company);
  }
  if (entry.notes) {
    bioParts.push(entry.notes);
  }

  const profile = new Profile({
    userId: user._id,
    name: entry.name,
    username,
    photoUrl: '',
    profileType: entry.profileType,
    category: entry.category,
    customCategory: '',
    subCategory: entry.designation,
    bio: bioParts.join('\n'),
    city: entry.city,
    status: 'published',
    qrCodeUrl,
    theme: 'default',
    verifiedBadge: 'verified_pro',
    isVerifiedBadge: true,
    socialLinks,
    contactDetails: {
      phone: primaryPhoneRaw,
      whatsapp: '',
      email: normalizedContactEmail,
      showPhone: Boolean(primaryPhoneRaw),
      showWhatsapp: false,
      showEmail: Boolean(normalizedContactEmail),
    },
    businessDetails: {
      businessName: entry.company,
      heroHeadline: entry.name,
      tagline: entry.designation,
      coverPhotoUrl: '',
      timing: '',
      address: entry.address,
      googleMapsUrl: '',
      whatsappNumber: '',
      bookingUrl: '',
      upiId: '',
      gstNumber: entry.gstNumber || '',
      highlights: [],
      galleryImages: [],
      domainFields: entry.domainFields || {},
      customFields: buildCustomFields(entry),
    },
  });

  profile.calculateCompletion();
  await profile.save();

  for (const phone of entry.phones) {
    const last10 = getLast10(phone);
    if (!last10) continue;
    const hashed = hashPhone(last10, '+91');
    await ProfileLookup.findOneAndUpdate(
      { hashedPhone: hashed, profileId: profile._id },
      { hashedPhone: hashed, profileId: profile._id, allowDiscovery: true },
      { upsert: true, new: true }
    );
  }

  return { user, profile };
}

async function run() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing in backend/.env');
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });
  console.log('Connected to MongoDB');

  await ensureIndexesForImport();

  const results = [];

  for (const entry of PROFILES) {
    try {
      const dupReason = await findDuplicate(entry);
      if (dupReason) {
        results.push({
          name: entry.name,
          loginId: entry.loginId,
          status: 'Duplicate',
          reason: dupReason,
        });
        console.log(`SKIP (Duplicate): ${entry.name} [${entry.loginId}] -> ${dupReason}`);
        continue;
      }

      const { profile } = await createProfileAccount(entry);
      results.push({
        name: entry.name,
        loginId: entry.loginId,
        status: 'Created',
        reason: `@${profile.username}`,
      });
      console.log(`CREATED: ${entry.name} [${entry.loginId}] -> @${profile.username}`);
    } catch (err) {
      results.push({
        name: entry.name,
        loginId: entry.loginId,
        status: 'Failed',
        reason: err.message,
      });
      console.error(`FAILED: ${entry.name} [${entry.loginId}] -> ${err.message}`);
    }
  }

  console.log('\n=== SUMMARY TABLE ===');
  console.log('| Name | Login ID | Status | Reason if failed |');
  console.log('|---|---|---|---|');
  for (const r of results) {
    const reasonCol = r.status === 'Failed' ? r.reason : (r.status === 'Duplicate' ? `Duplicate (${r.reason})` : '');
    console.log(`| ${r.name} | ${r.loginId} | ${r.status} | ${reasonCol} |`);
  }

  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error('Fatal import error:', err);
  try {
    await mongoose.disconnect();
  } catch {}
  process.exit(1);
});
