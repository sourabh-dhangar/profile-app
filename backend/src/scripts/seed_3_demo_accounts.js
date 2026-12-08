const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Profile = require('../models/Profile');
const Section = require('../models/Section');

const DEMO_PASSWORD = 'Demo@1234';

const ACCOUNTS = [
  {
    email: 'apex.tech@myprofile.in',
    mobile: '+919876500101',
    name: 'ApexTech Solutions',
    profile: {
      name: 'ApexTech Solutions',
      username: 'apextech_it',
      photoUrl: '', // Left empty so user can upload their own
      profileType: 'SmallBusiness',
      category: 'IT & Software',
      subCategory: 'Web, Mobile Apps & Cloud Engineering',
      city: 'Bengaluru',
      bio: 'ApexTech Solutions is a full-cycle software engineering studio helping startups and enterprises launch scalable web apps, mobile platforms, and AI-powered automation. With 8+ years of delivery excellence, we turn complex ideas into fast, reliable digital products.',
      theme: 'default',
      status: 'published',
      completionPercentage: 100,
      verifiedBadge: 'verified_engineer',
      isVerifiedBadge: true,
      businessDetails: {
        businessName: 'ApexTech Cloud & Software Studio',
        heroHeadline: 'We Build Scalable Web, Mobile & AI Products',
        tagline: 'Enterprise Web, Mobile Apps & Cloud Engineering',
        coverPhotoUrl: '', // Left empty so user can upload their own
        timing: 'Mon - Sat: 10:00 AM - 7:30 PM IST',
        address: '4th Floor, Indiranagar Tech Hub, 100 Feet Road, Bengaluru 560038',
        googleMapsUrl: 'https://maps.google.com/?q=Indiranagar+Bengaluru',
        whatsappNumber: '+919876500101',
        bookingUrl: 'https://calendly.com/apextech-demo',
        highlights: [
          { icon: '⚡', title: '8+ Years', subtitle: 'Engineering Experience' },
          { icon: '🚀', title: '120+ Apps', subtitle: 'Delivered Globally' },
          { icon: '☁️', title: 'AWS & Cloud', subtitle: '99.9% Uptime SLA' },
          { icon: '🛡️', title: '6-Month Support', subtitle: 'Post-Launch Warranty' },
        ],
        domainFields: {
          experienceYears: '8+ Years',
          techStack: 'React, Next.js, Node.js, Python, AWS, MongoDB',
          hourlyOrProjectRate: '₹2,000/hr or Fixed Milestone',
          availability: 'Remote & Pan-India Onsite',
        },
        customFields: [
          { icon: '🚀', label: 'Projects Delivered', value: '120+ Live Web & Mobile Apps' },
          { icon: '🛡️', label: 'Post-Launch Support', value: '6 Months Free Maintenance SLA' },
        ],
      },
      contactDetails: {
        phone: '+91 98765 00101',
        whatsapp: '+919876500101',
        email: 'hello@apextech-demo.in',
        showPhone: true,
        showWhatsapp: true,
        showEmail: true,
      },
      socialLinks: [
        { platform: 'website', url: 'https://apextech-demo.example.com' },
        { platform: 'github', url: 'https://github.com/apextech-demo' },
        { platform: 'linkedin', url: 'https://linkedin.com/company/apextech-demo' },
        { platform: 'instagram', url: 'https://instagram.com/apextech.demo' },
      ],
      testimonials: [
        {
          name: 'Rohan Mehta',
          role: 'Founder',
          company: 'FinFlow India',
          content: 'ApexTech delivered our SaaS dashboard and mobile app ahead of schedule. Clean architecture and super responsive team.',
          rating: 5,
        },
        {
          name: 'Priya Nair',
          role: 'Product Manager',
          company: 'RetailPulse',
          content: 'Their cloud migration reduced our server costs by 40% while doubling API speed. Highly recommended for serious tech builds.',
          rating: 5,
        },
        {
          name: 'Vikram Singh',
          role: 'Director',
          company: 'MedConnect',
          content: 'Transparent milestone pricing and zero surprises. Our clinic booking portal has been running smoothly for over a year.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'services',
        title: 'Engineering & IT Services',
        order: 1,
        content: {
          items: [
            { title: 'Full-Stack Web & SaaS Apps', price: 'From ₹45,000', description: 'Custom React, Next.js & Node.js web platforms with admin dashboards.' },
            { title: 'Android & iOS Mobile Apps', price: 'From ₹60,000', description: 'Cross-platform React Native / Expo apps ready for Play Store & App Store.' },
            { title: 'Cloud, DevOps & Scaling', price: 'From ₹25,000', description: 'AWS/Vercel deployment, CI/CD pipelines, and MongoDB optimization.' },
            { title: 'AI Chatbot & Automation', price: 'From ₹30,000', description: 'Custom Gemini AI workflows, WhatsApp bots, and CRM integrations.' },
          ],
        },
      },
      {
        type: 'portfolio',
        title: 'Featured Case Studies & Projects',
        order: 2,
        content: {
          items: [
            { title: 'FinFlow — Automated GST & Invoicing SaaS', description: 'Built for 15,000+ Indian SMBs with real-time Razorpay & bank reconciliation.', link: 'https://apextech-demo.example.com/finflow' },
            { title: 'MediTrack — Telehealth & OPD Booking Suite', description: 'Web + Android app handling 4,000+ monthly patient appointments.', link: 'https://apextech-demo.example.com/meditrack' },
          ],
        },
      },
      {
        type: 'experience',
        title: 'Company Track Record',
        order: 3,
        content: {
          items: [
            { role: 'Enterprise Cloud & SaaS Partner', company: '120+ Startups & SMEs', period: '2018 - Present', description: 'End-to-end product engineering, UI/UX design, and long-term maintenance.' },
          ],
        },
      },
    ],
  },
  {
    email: 'glamour.salon@myprofile.in',
    mobile: '+919876500102',
    name: 'Glamour Studio & Salon',
    profile: {
      name: 'Glamour Studio & Salon',
      username: 'glamour_lounge',
      photoUrl: '', // Left empty so user can upload their own
      profileType: 'SmallBusiness',
      category: 'Salon & Beauty',
      subCategory: 'Luxury Hair, Bridal Makeup & Skin Lounge',
      city: 'Pune',
      bio: 'Welcome to Glamour Studio & Bridal Lounge in Koregaon Park, Pune. Our certified hairstylists, makeup artists, and skin therapists craft personalized looks using L’Oréal Professionnel, Olaplex, and Dyson tools in a relaxing luxury setting.',
      theme: 'sunset-gradient',
      status: 'published',
      completionPercentage: 100,
      verifiedBadge: 'top_creator',
      isVerifiedBadge: true,
      businessDetails: {
        businessName: 'Glamour Studio & Bridal Lounge',
        heroHeadline: 'Luxury Hair, Skin & Bridal Makeovers',
        tagline: 'Signature Styling, Keratin & Bridal Transformations in Pune',
        coverPhotoUrl: '',
        timing: 'Tue - Sun: 10:00 AM - 9:00 PM (Mon Open by Appt)',
        address: 'Lane 7, Koregaon Park, Near German Bakery, Pune 411001',
        googleMapsUrl: 'https://maps.google.com/?q=Koregaon+Park+Pune',
        whatsappNumber: '+919876500102',
        bookingUrl: 'https://glamour-salon-demo.example.com/book',
        highlights: [
          { icon: '💇', title: '8 Senior Stylists', subtitle: 'L’Oréal Certified Team' },
          { icon: '👰', title: '500+ Brides', subtitle: 'HD & Airbrush Makeovers' },
          { icon: '🧴', title: 'Premium Brands', subtitle: 'Olaplex, Dyson & MAC' },
          { icon: '🅿️', title: 'Free Valet', subtitle: 'Walk-ins & Bookings' },
        ],
        domainFields: {
          specialties: 'Bridal Makeup, Keratin, Balayage, HydraFacial',
          startingPrice: '₹499 onwards',
          walkInAvailable: 'Walk-ins Welcome & Prior Booking',
          stylistTeamSize: '8 Certified Senior Stylists',
        },
        customFields: [
          { icon: '🧴', label: 'Products Used', value: 'L’Oréal Professionnel, Olaplex & MAC' },
          { icon: '🅿️', label: 'Parking & Comfort', value: 'Free Valet Parking & Complimentary Coffee' },
        ],
      },
      contactDetails: {
        phone: '+91 98765 00102',
        whatsapp: '+919876500102',
        email: 'bookings@glamoursalon-demo.in',
        showPhone: true,
        showWhatsapp: true,
        showEmail: true,
      },
      socialLinks: [
        { platform: 'website', url: 'https://glamour-salon-demo.example.com' },
        { platform: 'instagram', url: 'https://instagram.com/glamour.lounge.demo' },
        { platform: 'youtube', url: 'https://youtube.com/@glamourloungedemo' },
        { platform: 'facebook', url: 'https://facebook.com/glamourloungedemo' },
      ],
      testimonials: [
        {
          name: 'Sneha Kulkarni',
          role: 'Bride',
          company: 'Pune Wedding',
          content: 'Booked my bridal makeup and pre-bridal facial package here. Super natural HD finish that lasted 14 hours effortlessly!',
          rating: 5,
        },
        {
          name: 'Aarti Deshmukh',
          role: 'Regular Client',
          company: 'Koregaon Park',
          content: 'Best balayage and keratin treatment in Pune. Hygienic studio, polite staff, and transparent pricing.',
          rating: 5,
        },
        {
          name: 'Karan Malhotra',
          role: 'Client',
          company: 'Viman Nagar',
          content: 'Quick haircut and beard styling with zero wait time when booked via WhatsApp. Great ambiance.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'rate_card',
        title: 'Signature Salon Menu & Rate Card',
        order: 1,
        content: {
          items: [
            { title: 'Signature Haircut & Blow-Dry', price: '₹799', description: 'Consultation, relaxing hair wash, precision cut & Dyson styling.' },
            { title: 'Keratin / Nanoplastia Smoothening', price: '₹3,999', description: 'Frizz-free shine for up to 5 months with sulfate-free aftercare.' },
            { title: 'Balayage & Global Hair Color', price: '₹4,499', description: 'Ammonia-free L’Oréal color with Olaplex bond protection.' },
            { title: '7-Step HydraFacial Glow', price: '₹2,499', description: 'Deep pore cleansing, hydration & instant glass-skin radiance.' },
            { title: 'HD Bridal Makeup Package', price: '₹18,000', description: 'Includes trial, hairstyling, draping & MAC/Huda Beauty kit.' },
            { title: 'Luxury Manicure & Gel Nail Art', price: '₹1,199', description: 'Cuticle care, scrub, massage & custom gel polish.' },
          ],
        },
      },
      {
        type: 'portfolio',
        title: 'Bridal & Makeover Packages',
        order: 2,
        content: {
          items: [
            { title: 'Pre-Bridal Glow Ritual (4 Sessions)', description: 'Full-body polishing, HydraFacial, hair spa & manicure package at 20% off.' },
            { title: 'Groom & Family Party Styling', description: 'Group hair & grooming packages available at studio or venue.' },
          ],
        },
      },
    ],
  },
  {
    email: 'horizon.realty@myprofile.in',
    mobile: '+919876500103',
    name: 'Horizon Realty Group',
    profile: {
      name: 'Horizon Realty Group',
      username: 'horizon_realty',
      photoUrl: '', // Left empty so user can upload their own
      profileType: 'Businessman',
      category: 'Real Estate',
      subCategory: 'RERA-Verified Residential & Commercial Properties',
      city: 'Pune',
      bio: 'Horizon Realty Group is a MahaRERA-registered property consultancy with 12+ years of experience across Baner, Koregaon Park, Wakad, and Hinjewadi. We help families, NRIs, and businesses find verified homes, luxury villas, and high-yield commercial spaces with zero hidden charges.',
      theme: 'minimalist-luxe',
      status: 'published',
      completionPercentage: 100,
      verifiedBadge: 'verified_pro',
      isVerifiedBadge: true,
      businessDetails: {
        businessName: 'Horizon Realty & Luxury Properties',
        heroHeadline: 'Verified Homes, Villas & Commercial Spaces',
        tagline: 'MahaRERA Registered Advisory • Transparent Deals in Pune',
        coverPhotoUrl: '',
        timing: 'All Days: 9:30 AM - 8:00 PM (Weekend Site Visits)',
        address: 'Suite 302, Balewadi High Street, Baner, Pune 411045',
        googleMapsUrl: 'https://maps.google.com/?q=Balewadi+High+Street+Pune',
        whatsappNumber: '+919876500103',
        bookingUrl: 'https://horizon-realty-demo.example.com/visit',
        highlights: [
          { icon: '🏛️', title: 'MahaRERA', subtitle: 'Reg. A52100048921' },
          { icon: '🏢', title: '350+ Deals', subtitle: 'Happy Families & Investors' },
          { icon: '🏦', title: 'Loan Tie-Ups', subtitle: 'SBI, HDFC & ICICI' },
          { icon: '🚗', title: 'Free Site Visit', subtitle: 'Pick-up & Drop Available' },
        ],
        domainFields: {
          reraNumber: 'MahaRERA A52100048921',
          operatingAreas: 'Baner, Koregaon Park, Wakad, Hinjewadi',
          propertyTypes: '2/3/4 BHK Flats, Luxury Villas, Commercial Offices',
          experienceYears: '12+ Years in Pune Real Estate',
        },
        customFields: [
          { icon: '🏦', label: 'Home Loan Desk', value: 'Zero-Fee SBI, HDFC & ICICI Approval' },
          { icon: '🚗', label: 'Weekend Site Visits', value: 'Complimentary Cab Pick-up & Drop' },
        ],
      },
      contactDetails: {
        phone: '+91 98765 00103',
        whatsapp: '+919876500103',
        email: 'sales@horizonrealty-demo.in',
        showPhone: true,
        showWhatsapp: true,
        showEmail: true,
      },
      socialLinks: [
        { platform: 'website', url: 'https://horizon-realty-demo.example.com' },
        { platform: 'linkedin', url: 'https://linkedin.com/company/horizon-realty-demo' },
        { platform: 'instagram', url: 'https://instagram.com/horizon.realty.demo' },
        { platform: 'youtube', url: 'https://youtube.com/@horizonrealtydemo' },
      ],
      testimonials: [
        {
          name: 'Amit & Neha Joshi',
          role: 'Homebuyers',
          company: 'Baner, Pune',
          content: 'Horizon Realty showed us 6 RERA-verified projects in one weekend and handled our entire HDFC loan + registration smoothly.',
          rating: 5,
        },
        {
          name: 'Sanjay Kapoor',
          role: 'NRI Investor',
          company: 'Dubai / Pune',
          content: 'Bought two commercial office units in Hinjewadi remotely. Complete legal transparency and great rental yield.',
          rating: 5,
        },
        {
          name: 'Meera Patil',
          role: 'Business Owner',
          company: 'Wakad',
          content: 'Zero pushy sales tactics—they genuinely understood our budget and family needs.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'services',
        title: 'Real Estate & Advisory Services',
        order: 1,
        content: {
          items: [
            { title: 'Residential Buy & Sell', price: 'Zero Brokerage (New)', description: 'Direct builder-tie-up flats and verified resale homes in prime Pune.' },
            { title: 'Commercial & Office Leasing', price: '6–8% Yield', description: 'Pre-leased IT offices, retail showrooms, and high-street shops.' },
            { title: 'Home Loan & Legal Desk', price: 'Complimentary', description: 'Title verification, RERA checks, stamp duty & bank loan processing.' },
            { title: 'NRI Property Management', price: 'End-to-End', description: 'Virtual video tours, tenant verification & annual rental management.' },
          ],
        },
      },
      {
        type: 'portfolio',
        title: 'Featured Verified Properties',
        order: 2,
        content: {
          items: [
            { title: 'Skyline Residences — 3 BHK Luxury Flats, Baner', description: '1,450 sq.ft. carpet • Possession Dec 2026 • Starting ₹1.45 Cr • Rooftop infinity pool.', link: 'https://horizon-realty-demo.example.com/skyline' },
            { title: 'Emerald Business Park — Office Spaces, Hinjewadi', description: '800–4,500 sq.ft. • Ready to Move • Starting ₹85 Lakh • Metro connectivity.', link: 'https://horizon-realty-demo.example.com/emerald' },
            { title: 'Palm Grove Villas — 4 BHK Gated Villas, Wakad', description: '2,800 sq.ft. private garden villas • Starting ₹2.60 Cr • Clubhouse & EV charging.', link: 'https://horizon-realty-demo.example.com/palmgrove' },
          ],
        },
      },
    ],
  },
];

async function run() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing in backend/.env');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  for (const item of ACCOUNTS) {
    let user = await User.findOne({ email: item.email });
    if (!user) {
      user = new User({
        email: item.email,
        password: DEMO_PASSWORD,
        name: item.name,
        mobile: item.mobile,
        countryCode: '+91',
        isVerified: true,
        role: 'user',
        accountStatus: 'active',
      });
    } else {
      user.password = DEMO_PASSWORD;
      user.name = item.name;
      user.mobile = item.mobile;
      user.isVerified = true;
      user.accountStatus = 'active';
    }
    await user.save();

    let profile = await Profile.findOne({ userId: user._id });
    if (!profile) {
      profile = new Profile({ userId: user._id, ...item.profile });
    } else {
      Object.assign(profile, item.profile);
    }
    profile.markModified('businessDetails');
    await profile.save();

    // Replace sections cleanly for these demo accounts
    await Section.deleteMany({ profileId: profile._id });
    for (const sec of item.sections) {
      await Section.create({
        profileId: profile._id,
        ...sec,
        visibility: 'public',
      });
    }

    console.log(`Seeded ${item.profile.category}: @${profile.username} (${item.email})`);
  }

  await mongoose.disconnect();
  console.log('Done seeding all 3 demo accounts.');
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
