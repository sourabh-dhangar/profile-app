const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Profile = require('../models/Profile');
const Section = require('../models/Section');

const IMG = {
  solar1: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=900&auto=format&fit=crop&q=80',
  solar2: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=900&auto=format&fit=crop&q=80',
  solar3: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=900&auto=format&fit=crop&q=80',
  reTower: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900&auto=format&fit=crop&q=80',
  reHome: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=900&auto=format&fit=crop&q=80',
  reApt: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=900&auto=format&fit=crop&q=80',
  reVilla: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=900&auto=format&fit=crop&q=80',
  constSite: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900&auto=format&fit=crop&q=80',
  reKeys: 'https://images.unsplash.com/photo-1560520653-9e0e4c89eb11?w=900&auto=format&fit=crop&q=80',
  rePlot: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=900&auto=format&fit=crop&q=80',
  law1: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=900&auto=format&fit=crop&q=80',
  law2: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?w=900&auto=format&fit=crop&q=80',
  med1: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=900&auto=format&fit=crop&q=80',
  med2: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=900&auto=format&fit=crop&q=80',
  med3: 'https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=900&auto=format&fit=crop&q=80',
  fin1: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=900&auto=format&fit=crop&q=80',
  avatarM1: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80',
  avatarM2: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
  avatarM3: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
  avatarM4: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
  avatarM5: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
  avatarM6: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80',
  avatarDocM: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&auto=format&fit=crop&q=80',
  avatarDocF: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&auto=format&fit=crop&q=80',
};

const ENRICHMENTS = [
  {
    loginEmail: 'mahesh@swid.in',
    profilePatch: {
      photoUrl: IMG.avatarM1,
      profileType: 'SmallBusiness',
      category: 'Other Business',
      subCategory: 'Sales Operations Head',
      city: 'Pune',
      theme: 'cyberpunk-emerald',
      verifiedBadge: 'verified_pro',
      bio: 'Sales Operations Head at Swid Renewables Limited, delivering utility-grade Industrial Solar PV and Energy Storage solutions across 30+ cities and 9+ states from our Kothrud, Pune HQ.',
      socialLinks: [
        { platform: 'website', url: 'https://www.swid.in' },
        { platform: 'linkedin', url: 'https://www.linkedin.com/company/swid-renewables' },
      ],
      contactDetails: {
        phone: '+91-91122 55000',
        whatsapp: '+919112255000',
        email: 'mahesh@swid.in',
        showPhone: true,
        showWhatsapp: true,
        showEmail: true,
      },
      businessDetails: {
        businessName: 'Swid Renewables Limited (Industrial Solar PV | Energy Storage)',
        heroHeadline: 'Mahesh Raut — Industrial Solar PV & Energy Storage',
        tagline: 'Sales Operations Head • 30+ Cities, 9+ States',
        coverPhotoUrl: IMG.solar1,
        timing: 'Mon – Sat: 9:30 AM – 6:30 PM IST',
        address: 'HQ: A201, Lohia Jain IT Park, Kothrud, Pune - 411030',
        googleMapsUrl: 'https://maps.google.com/?q=Lohia+Jain+IT+Park+Kothrud+Pune+411030',
        whatsappNumber: '+919112255000',
        bookingUrl: 'https://www.swid.in',
        gstNumber: '',
        highlights: [
          { icon: '☀️', title: 'Industrial Solar PV', subtitle: 'Captive & Rooftop EPC' },
          { icon: '🔋', title: 'Energy Storage', subtitle: 'Commercial BESS Systems' },
          { icon: '📍', title: '30+ Cities', subtitle: 'Pan-India 9+ States' },
          { icon: '⚡', title: 'Turnkey O&M', subtitle: 'End-to-End Execution' },
        ],
        galleryImages: [
          { url: IMG.solar1, caption: 'Industrial Rooftop Solar PV Installation' },
          { url: IMG.solar2, caption: 'Utility-Scale Renewable Energy Grid' },
          { url: IMG.solar3, caption: 'Commercial Solar & Battery Storage Array' },
        ],
        domainFields: {
          experienceYears: '10+ Years in Industrial Solar & BESS',
          serviceArea: '30+ Cities across 9+ Indian States',
          startingPrice: 'Custom MW / kWp CAPEX & OPEX Quotes',
          certifications: 'MNRE / ISO Compliant Industrial EPC',
        },
        customFields: [
          { icon: '💼', label: 'Designation', value: 'Sales Operations Head' },
          { icon: '🏢', label: 'Company', value: 'Swid Renewables Limited (Industrial Solar PV | Energy Storage)' },
          { icon: '📝', label: 'Notes', value: '30+ cities, 9+ states' },
        ],
      },
      testimonials: [
        {
          name: 'Nitin Kulkarni',
          role: 'Plant Director',
          company: 'Chakan Auto Components',
          content: 'Swid Renewables commissioned our 500 kWp rooftop solar plant on time, cutting our daytime power bill by 45%.',
          rating: 5,
        },
        {
          name: 'Rajesh Deshpande',
          role: 'VP Operations',
          company: 'Satara Cold Storage',
          content: 'Seamless coordination from Mahesh and team—strong technical design and clear ROI numbers.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'photos',
        title: 'Solar & Energy Storage Showcase',
        visibility: 'public',
        content: {
          text: 'Selected industrial solar PV and battery energy storage deployments across manufacturing hubs.',
          imageUrl: IMG.solar1,
          images: [IMG.solar1, IMG.solar2, IMG.solar3],
          imageCaptions: [
            '500 kWp Industrial Rooftop Solar Array',
            'Grid-Synchronized Clean Energy Generation',
            'High-Efficiency Mono-PERC & Storage Setup',
          ],
        },
      },
      {
        type: 'services',
        title: 'Solar & Storage Solutions',
        visibility: 'public',
        content: {
          text: 'Customized clean energy systems for factories, warehouses, IT parks, and commercial campuses.',
          imageUrl: IMG.solar3,
          images: [IMG.solar3],
          imageCaptions: ['Commercial & Industrial Solar PV Turnkey Solutions'],
          items: [
            { title: 'Industrial Rooftop Solar PV', price: 'CAPEX / OPEX', description: '100 kWp to 5 MWp turnkey rooftop installations for factories & logistics parks.' },
            { title: 'Battery Energy Storage (BESS)', price: 'Custom Quote', description: 'Peak-shaving, DG-sync, and backup lithium energy storage systems.' },
            { title: 'Open Access & Group Captive', price: 'Zero Capex Options', description: 'Long-term green power procurement with significant tariff savings.' },
            { title: 'Solar O&M & Performance Audit', price: 'Annual AMC', description: 'SCADA monitoring, thermography, and guaranteed generation uptime.' },
          ],
        },
      },
      {
        type: 'portfolio',
        title: 'Key Industrial Installations',
        visibility: 'public',
        content: {
          items: [
            { title: '800 kWp Automotive Plant — Chakan MIDC', link: 'https://www.swid.in', description: 'Grid-tied rooftop array offsetting 1,100+ tonnes of CO2 annually.' },
            { title: '1.2 MWp Textile & Cold Chain — Maharashtra', link: 'https://www.swid.in', description: 'Hybrid solar PV + storage reducing diesel generator dependency by 70%.' },
          ],
        },
      },
      {
        type: 'skills',
        title: 'Core Capabilities',
        visibility: 'public',
        content: {
          items: ['Industrial Solar EPC', 'Energy Storage (BESS)', 'CAPEX & RESCO Models', 'Net Metering & Approvals', 'Pan-India Execution (30+ Cities)'],
        },
      },
      {
        type: 'faq',
        title: 'Frequently Asked Questions',
        visibility: 'public',
        content: {
          items: [
            { title: 'What is the typical payback period for industrial solar?', question: 'What is the typical payback period for industrial solar?', description: 'Most commercial & industrial CAPEX systems achieve full payback in 3 to 3.5 years with accelerated depreciation benefits.', answer: 'Most commercial & industrial CAPEX systems achieve full payback in 3 to 3.5 years with accelerated depreciation benefits.' },
            { title: 'Which locations do you serve?', question: 'Which locations do you serve?', description: 'We operate across 30+ cities in 9+ states from our Pune headquarters.', answer: 'We operate across 30+ cities in 9+ states from our Pune headquarters.' },
          ],
        },
      },
    ],
  },
  {
    loginEmail: 'saptasheel@gmail.com',
    profilePatch: {
      photoUrl: IMG.avatarM2,
      profileType: 'Professional',
      category: 'Real Estate',
      subCategory: 'Marketing Head',
      city: 'Pune',
      theme: 'minimalist-luxe',
      verifiedBadge: 'verified_pro',
      bio: 'Marketing Head at Saptasheel Group Real Estate, Balewadi, Pune. Leading brand strategy, residential project launches, channel partner networks, and end-to-end homebuyer experiences across West Pune.',
      socialLinks: [
        { platform: 'instagram', url: 'https://instagram.com' },
        { platform: 'linkedin', url: 'https://linkedin.com' },
      ],
      contactDetails: {
        phone: '9527930299',
        whatsapp: '+919527930299',
        email: 'saptasheel@gmail.com',
        showPhone: true,
        showWhatsapp: true,
        showEmail: true,
      },
      businessDetails: {
        businessName: 'Saptasheel Group Real Estate',
        heroHeadline: 'Gaurav Garud — Saptasheel Group Real Estate',
        tagline: 'Marketing Head • Residential & Commercial Realty, Balewadi, Pune',
        coverPhotoUrl: IMG.reTower,
        timing: 'All Days: 10:00 AM – 7:30 PM',
        address: '503 Serene Spaces, Opp Kunal Aspiree, Balewadi, Pune - 411045',
        googleMapsUrl: 'https://maps.google.com/?q=Serene+Spaces+Balewadi+Pune+411045',
        whatsappNumber: '+919527930299',
        bookingUrl: '',
        gstNumber: '',
        highlights: [
          { icon: '🏢', title: 'West Pune Focus', subtitle: 'Balewadi, Baner & Wakad' },
          { icon: '🏠', title: '2 & 3 BHK Homes', subtitle: 'Modern Urban Living' },
          { icon: '🤝', title: 'Channel Partners', subtitle: 'Dedicated Partner Desk' },
          { icon: '📍', title: 'Balewadi Office', subtitle: 'Opp. Kunal Aspiree' },
        ],
        galleryImages: [
          { url: IMG.reTower, caption: 'Modern Residential Towers in West Pune' },
          { url: IMG.reApt, caption: 'Premium Balcony & Clubhouse Spaces' },
          { url: IMG.reHome, caption: 'Ready-to-Move Family Residences' },
        ],
        domainFields: {
          reraNumber: 'MahaRERA Registered Developer Group',
          operatingAreas: 'Balewadi, Baner, Mahalunge, Wakad',
          propertyTypes: '2/3 BHK Apartments & High-Street Retail',
          experienceYears: '10+ Years in Pune Real Estate Marketing',
        },
        customFields: [
          { icon: '💼', label: 'Designation', value: 'Marketing Head' },
          { icon: '🏢', label: 'Company', value: 'Saptasheel Group Real Estate' },
        ],
      },
      testimonials: [
        {
          name: 'Snehal & Rohan Joshi',
          role: 'Homebuyers',
          company: 'Balewadi, Pune',
          content: 'Gaurav arranged an immediate site tour and walked us through every floor plan and bank tie-up clearly.',
          rating: 5,
        },
        {
          name: 'Amol Patwardhan',
          role: 'Channel Partner',
          company: 'West Pune Realty',
          content: 'Smooth booking process and super responsive marketing team for project launches.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'photos',
        title: 'Project Gallery & Spaces',
        visibility: 'public',
        content: {
          text: 'Explore Saptasheel Group residential developments and showroom spaces around Balewadi & Baner.',
          imageUrl: IMG.reTower,
          images: [IMG.reTower, IMG.reApt, IMG.reHome],
          imageCaptions: [
            'Contemporary Residential Elevation',
            'Landscaped Podium & Lifestyle Amenities',
            'Spacious 2 & 3 BHK Living Interiors',
          ],
        },
      },
      {
        type: 'services',
        title: 'Property Offerings & Buyer Support',
        visibility: 'public',
        content: {
          items: [
            { title: '2 & 3 BHK Luxury Residences', price: 'Balewadi / Baner', description: 'Thoughtfully planned homes near High Street, schools & IT corridors.' },
            { title: 'Commercial & Retail Units', price: 'Prime Frontage', description: 'High-visibility office and showroom spaces for growing brands.' },
            { title: 'Guided Site Visits', price: 'Complimentary', description: 'Personalized project walkthroughs with floor-plan & cost-sheet clarity.' },
            { title: 'Channel Partner Onboarding', price: 'RERA Authorized', description: 'Quick registration, marketing kits & transparent brokerage payouts.' },
          ],
        },
      },
      {
        type: 'portfolio',
        title: 'Featured Developments',
        visibility: 'public',
        content: {
          items: [
            { title: 'Balewadi Urban Residences', description: 'Smart-layout 2 & 3 BHK homes with rooftop leisure deck and EV bays.' },
            { title: 'West Pune Retail Hub', description: 'Boutique commercial spaces positioned along Balewadi growth corridor.' },
          ],
        },
      },
      {
        type: 'skills',
        title: 'Marketing & Realty Expertise',
        visibility: 'public',
        content: {
          items: ['Project Launches', 'West Pune Market', 'Channel Partner Relations', 'Digital Lead Strategy', 'Customer Experience'],
        },
      },
      {
        type: 'faq',
        title: 'Buyer & Partner FAQs',
        visibility: 'public',
        content: {
          items: [
            { title: 'Can I schedule a weekend site visit?', question: 'Can I schedule a weekend site visit?', description: 'Yes, our Balewadi office and sample flats are open all 7 days from 10:00 AM to 7:30 PM.', answer: 'Yes, our Balewadi office and sample flats are open all 7 days from 10:00 AM to 7:30 PM.' },
            { title: 'Are home loan approvals assisted?', question: 'Are home loan approvals assisted?', description: 'Yes, all projects are approved by leading nationalized and private banks for fast sanction.', answer: 'Yes, all projects are approved by leading nationalized and private banks for fast sanction.' },
          ],
        },
      },
    ],
  },
  {
    loginEmail: 'ashish.shrigire@gmail.com',
    profilePatch: {
      photoUrl: IMG.avatarM3,
      profileType: 'Professional',
      category: 'Professional Services',
      subCategory: 'Advocate (LL.M)',
      city: 'Pune',
      theme: 'default',
      verifiedBadge: 'verified_pro',
      bio: 'Advocate (LL.M) practicing in Pune, located right next to Sub Registrar Office Haveli 15, Pashan. Specializing in Property & Real Estate Documentation, Title Search Reports, RERA, Civil Litigation, and Legal Advisory.',
      socialLinks: [
        { platform: 'linkedin', url: 'https://linkedin.com' },
      ],
      contactDetails: {
        phone: '09423775364',
        whatsapp: '+919423775364',
        email: 'ashish.shrigire@gmail.com',
        showPhone: true,
        showWhatsapp: true,
        showEmail: true,
      },
      businessDetails: {
        businessName: 'Independent practice',
        heroHeadline: 'Adv. Ashish Shrigire (LL.M) — Legal & Property Counsel',
        tagline: 'Advocate (LL.M) • Next to Sub Registrar Office Haveli 15, Pashan, Pune',
        coverPhotoUrl: IMG.law1,
        timing: 'Mon – Sat: 10:00 AM – 7:00 PM',
        address: 'Shop No 4, Kale Elite, Next to Sub Registrar Office Haveli 15, Pashan, Pune - 411021',
        googleMapsUrl: 'https://maps.google.com/?q=Sub+Registrar+Office+Haveli+15+Pashan+Pune+411021',
        whatsappNumber: '+919423775364',
        bookingUrl: '',
        gstNumber: '',
        highlights: [
          { icon: '⚖️', title: 'LL.M Advocate', subtitle: 'Independent Law Practice' },
          { icon: '📜', title: 'Property & Deeds', subtitle: 'Sale, Gift & Leave License' },
          { icon: '🏛️', title: 'Haveli 15 Office', subtitle: 'Next to Sub Registrar' },
          { icon: '🔍', title: 'Title Due Diligence', subtitle: '30-Year Search Reports' },
        ],
        galleryImages: [
          { url: IMG.law1, caption: 'Legal Chambers & Property Documentation Desk' },
          { url: IMG.law2, caption: 'Law Library & Civil Advisory' },
          { url: IMG.reKeys, caption: 'Real Estate Registration & Title Verification' },
        ],
        domainFields: {
          licenseNumber: 'Bar Council Registered Advocate (LL.M)',
          experienceYears: '10+ Years in Property & Civil Law',
          consultationFee: 'By Prior Appointment',
          serviceArea: 'Pune District Courts, RERA & Sub-Registrar Offices',
        },
        customFields: [
          { icon: '💼', label: 'Designation', value: 'Advocate (LL.M)' },
          { icon: '🏢', label: 'Company', value: 'Independent practice' },
          { icon: '📞', label: 'Secondary Phone', value: '08329594510' },
        ],
      },
      testimonials: [
        {
          name: 'Vivek Gokhale',
          role: 'Homebuyer',
          company: 'Pashan, Pune',
          content: 'Advocate Ashish completed our 30-year title search and sale deed registration at Haveli 15 without a single hitch.',
          rating: 5,
        },
        {
          name: 'Prashant More',
          role: 'Business Owner',
          company: 'Baner Road',
          content: 'Very thorough in commercial lease drafting and clear legal advice before signing agreements.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'photos',
        title: 'Chambers & Practice Overview',
        visibility: 'public',
        content: {
          text: 'Conveniently situated adjacent to Sub Registrar Office Haveli 15 in Pashan for prompt property registration and legal consultations.',
          imageUrl: IMG.law1,
          images: [IMG.law1, IMG.law2],
          imageCaptions: [
            'Property Registration & Legal Consultation',
            'Contract Drafting, Title Search & Advisory',
          ],
        },
      },
      {
        type: 'services',
        title: 'Legal & Registration Services',
        visibility: 'public',
        content: {
          items: [
            { title: 'Title Search & Due Diligence', price: 'Property Audit', description: 'Comprehensive 30-year chain of title verification, 7/12 extract & encumbrance check.' },
            { title: 'Sale Deed, Gift & Release Deeds', price: 'Haveli 15 Registration', description: 'End-to-end drafting, stamp duty calculation, and e-registration support.' },
            { title: 'Leave & License / Commercial Leases', price: 'Quick Turnaround', description: 'Registered residential & commercial rental agreements with protective clauses.' },
            { title: 'Civil, Society & RERA Matters', price: 'Legal Counsel', description: 'Legal notices, MahaRERA complaints, probate, and housing society advisory.' },
          ],
        },
      },
      {
        type: 'education',
        title: 'Qualifications & Practice',
        visibility: 'public',
        content: {
          items: [
            { title: 'LL.M (Master of Laws)', company: 'Specialized Legal Practice', period: 'Advocate', description: 'Focused on Property Law, Real Estate Conveyancing, and Civil Litigation.' },
            { title: 'Independent Legal Chambers', company: 'Pashan, Pune', period: 'Active Practice', description: 'Adjacent to Sub Registrar Office Haveli 15 for seamless client coordination.' },
          ],
        },
      },
      {
        type: 'skills',
        title: 'Practice Areas',
        visibility: 'public',
        content: {
          items: ['Property Conveyancing', 'Title Search Reports', 'Sub-Registrar Documentation', 'Commercial Agreements', 'MahaRERA Advisory', 'Legal Notices'],
        },
      },
      {
        type: 'faq',
        title: 'Client FAQs',
        visibility: 'public',
        content: {
          items: [
            { title: 'What documents are needed for a Title Search Report?', question: 'What documents are needed for a Title Search Report?', description: 'Previous sale deeds, Index II copies, 7/12 or property card extracts, and society NOC/share certificate.', answer: 'Previous sale deeds, Index II copies, 7/12 or property card extracts, and society NOC/share certificate.' },
            { title: 'Do you assist with Sub-Registrar Haveli 15 registrations?', question: 'Do you assist with Sub-Registrar Haveli 15 registrations?', description: 'Yes, our office is right next to SRO Haveli 15 in Pashan for drafting, challan, and execution support.', answer: 'Yes, our office is right next to SRO Haveli 15 in Pashan for drafting, challan, and execution support.' },
          ],
        },
      },
    ],
  },
  {
    loginEmail: 'prakashn@dhootbuilders.com',
    profilePatch: {
      photoUrl: IMG.avatarM4,
      profileType: 'Businessman',
      category: 'Real Estate',
      subCategory: 'CEO Projects',
      city: 'Pune',
      theme: 'clean-light',
      verifiedBadge: 'verified_pro',
      bio: 'CEO Projects at Dhoot Builders (Engineers, Contractors & Promotors), Wakad, Pune. Spearheading residential & commercial construction, civil engineering execution, and timely project delivery across PCMC & Pune.',
      socialLinks: [
        { platform: 'linkedin', url: 'https://linkedin.com' },
      ],
      contactDetails: {
        phone: '9766330188',
        whatsapp: '+919766330188',
        email: 'prakashn@dhootbuilders.com',
        showPhone: true,
        showWhatsapp: true,
        showEmail: true,
      },
      businessDetails: {
        businessName: 'Dhoot Builders (Engineers, Contractors & Promotors)',
        heroHeadline: 'Praksh Nawargaonkar — CEO Projects, Dhoot Builders',
        tagline: 'Engineers, Contractors & Promotors • Bhumkar Chowk, Wakad, Pune',
        coverPhotoUrl: IMG.constSite,
        timing: 'Mon – Sat: 9:30 AM – 6:30 PM',
        address: '302, Sanskruti Lifespaces, Next to My Car Maruti Showroom, Bhumkar Chowk, Wakad, Pune - 411057',
        googleMapsUrl: 'https://maps.google.com/?q=Sanskruti+Lifespaces+Bhumkar+Chowk+Wakad+Pune+411057',
        whatsappNumber: '+919766330188',
        bookingUrl: '',
        gstNumber: '',
        highlights: [
          { icon: '🏗️', title: 'CEO Projects', subtitle: 'Engineering & Execution' },
          { icon: '📐', title: 'Turnkey Contracting', subtitle: 'Residential & Industrial' },
          { icon: '🏢', title: 'Promotors', subtitle: 'Quality Developments' },
          { icon: '📍', title: 'Wakad HQ', subtitle: 'Bhumkar Chowk, Pune' },
        ],
        galleryImages: [
          { url: IMG.constSite, caption: 'Civil Structural Engineering & Site Execution' },
          { url: IMG.reTower, caption: 'Completed Commercial & Residential Towers' },
          { url: IMG.reApt, caption: 'Modern Architectural Finishes' },
        ],
        domainFields: {
          reraNumber: 'Verified Builders & Civil Contractors',
          operatingAreas: 'Wakad, Hinjewadi, Baner, PCMC & Pune',
          propertyTypes: 'Residential Complexes, Commercial Spaces & Industrial Contracting',
          experienceYears: '15+ Years in Project Execution',
        },
        customFields: [
          { icon: '💼', label: 'Designation', value: 'CEO Projects' },
          { icon: '🏢', label: 'Company', value: 'Dhoot Builders (Engineers, Contractors & Promotors)' },
        ],
      },
      testimonials: [
        {
          name: 'Sandeep Chavan',
          role: 'Managing Partner',
          company: 'Wakad Commercial',
          content: 'Dhoot Builders delivered structural work with top-grade QA/QC and strict adherence to project timelines.',
          rating: 5,
        },
        {
          name: 'Mahendra Patil',
          role: 'Architect',
          company: 'Pune Studio',
          content: 'Great coordination from Praksh and his site engineering team on complex RCC and finishing schedules.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'photos',
        title: 'Engineering & Project Showcase',
        visibility: 'public',
        content: {
          text: 'Glimpses of our structural engineering, turnkey contracting, and promoted real estate projects.',
          imageUrl: IMG.constSite,
          images: [IMG.constSite, IMG.reTower, IMG.reApt],
          imageCaptions: [
            'High-Precision RCC & Civil Site Execution',
            'Commercial & Residential Building Delivery',
            'Finished Residential Facades & Common Areas',
          ],
        },
      },
      {
        type: 'services',
        title: 'Engineering & Construction Capabilities',
        visibility: 'public',
        content: {
          items: [
            { title: 'Turnkey Civil Contracting', price: 'RCC + Finishing', description: 'End-to-end execution for residential buildings, commercial complexes, and warehouses.' },
            { title: 'Real Estate Promotion', price: 'Wakad & PCMC', description: 'Thoughtfully engineered housing and commercial spaces built for durability.' },
            { title: 'Project Management & QA', price: 'ISO-Grade Safety', description: 'Material testing, milestone scheduling, and transparent BOQ governance.' },
          ],
        },
      },
      {
        type: 'experience',
        title: 'Leadership & Track Record',
        visibility: 'public',
        content: {
          items: [
            { role: 'CEO Projects', company: 'Dhoot Builders (Engineers, Contractors & Promotors)', period: 'Present', description: 'Overseeing project planning, procurement, structural quality, and on-time handovers.' },
          ],
        },
      },
      {
        type: 'skills',
        title: 'Core Strengths',
        visibility: 'public',
        content: {
          items: ['RCC Structural Execution', 'Turnkey Contracting', 'Project Scheduling', 'Quality Assurance', 'Vendor & BOQ Management'],
        },
      },
      {
        type: 'faq',
        title: 'Project Inquiry FAQs',
        visibility: 'public',
        content: {
          items: [
            { title: 'Do you take up third-party turnkey construction contracts?', question: 'Do you take up third-party turnkey construction contracts?', description: 'Yes, we undertake RCC and full turnkey civil contracts for residential, commercial, and industrial clients.', answer: 'Yes, we undertake RCC and full turnkey civil contracts for residential, commercial, and industrial clients.' },
            { title: 'Where is your office located?', question: 'Where is your office located?', description: '302, Sanskruti Lifespaces, Bhumkar Chowk, Wakad, Pune - 411057.', answer: '302, Sanskruti Lifespaces, Bhumkar Chowk, Wakad, Pune - 411057.' },
          ],
        },
      },
    ],
  },
  {
    loginEmail: 'manakikarvijay@gmail.com',
    profilePatch: {
      photoUrl: IMG.avatarM5,
      profileType: 'Businessman',
      category: 'Real Estate',
      subCategory: 'Director',
      city: 'Pune',
      theme: 'minimalist-luxe',
      verifiedBadge: 'verified_pro',
      bio: 'Director at Vijay Enterprises — MahaRERA Registered Property & F&B Franchise Consultant based in Aundh, Pune. Helping brands expand across prime retail high streets and guiding investors into verified commercial & residential assets.',
      socialLinks: [
        { platform: 'linkedin', url: 'https://linkedin.com' },
      ],
      contactDetails: {
        phone: '9657746655',
        whatsapp: '+919657746655',
        email: 'manakikarvijay@gmail.com',
        showPhone: true,
        showWhatsapp: true,
        showEmail: true,
      },
      businessDetails: {
        businessName: 'Vijay Enterprises (Property and F&B Franchise Consultant)',
        heroHeadline: 'Vijay Manakikar — Property & F&B Franchise Consultant',
        tagline: 'Director • MahaRERA No: A52100000028 | Aundh, Pune',
        coverPhotoUrl: IMG.reKeys,
        timing: 'Mon – Sat: 10:00 AM – 7:30 PM',
        address: '9, Meena Sai Apartment, 4th Floor, Pushpak Park, Aundh, Pune',
        googleMapsUrl: 'https://maps.google.com/?q=Pushpak+Park+Aundh+Pune',
        whatsappNumber: '+919657746655',
        bookingUrl: '',
        gstNumber: '27BDGPM8402A1ZW',
        highlights: [
          { icon: '🏛️', title: 'MahaRERA Reg.', subtitle: 'A52100000028' },
          { icon: '🍽️', title: 'F&B Franchises', subtitle: 'Cafes, QSR & Dining' },
          { icon: '🏢', title: 'Retail Leasing', subtitle: 'High-Street & Malls' },
          { icon: '🧾', title: 'GST Compliant', subtitle: '27BDGPM8402A1ZW' },
        ],
        galleryImages: [
          { url: IMG.reKeys, caption: 'Commercial & Residential Advisory' },
          { url: IMG.reTower, caption: 'Prime High-Street & Mall Locations' },
          { url: IMG.reVilla, caption: 'Verified Investment Properties' },
        ],
        domainFields: {
          reraNumber: 'A52100000028',
          operatingAreas: 'Aundh, Baner, Koregaon Park, Camp & Pan-Pune',
          propertyTypes: 'F&B Retail Outlets, Commercial Leasing & Residential Deals',
          experienceYears: '15+ Years in Real Estate & Franchise Advisory',
        },
        customFields: [
          { icon: '💼', label: 'Designation', value: 'Director' },
          { icon: '🏢', label: 'Company', value: 'Vijay Enterprises (Property and F&B Franchise Consultant)' },
          { icon: '✉️', label: 'Secondary Email', value: 'manakikarvijay@yahoo.co.in' },
          { icon: '📝', label: 'Notes', value: 'RERA No: A52100000028 | GSTN: 27BDGPM8402A1ZW' },
        ],
      },
      testimonials: [
        {
          name: 'Karan Bedi',
          role: 'Franchise Partner',
          company: 'Pune QSR Brand',
          content: 'Vijay helped us finalize both our F&B franchise brand and a high-footfall corner shop in Aundh within 3 weeks.',
          rating: 5,
        },
        {
          name: 'Anjali Deshmukh',
          role: 'Property Owner',
          company: 'Baner High Street',
          content: 'Professional, RERA-compliant documentation and reliable corporate tenants.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'photos',
        title: 'Commercial & Franchise Showcase',
        visibility: 'public',
        content: {
          text: 'Curated commercial spaces, F&B outlets, and verified residential investments across Pune.',
          imageUrl: IMG.reKeys,
          images: [IMG.reKeys, IMG.reTower, IMG.reVilla],
          imageCaptions: [
            'Transparent RERA-Verified Deals',
            'High-Street Retail & Commercial Spaces',
            'Premium Residential Investment Assets',
          ],
        },
      },
      {
        type: 'services',
        title: 'Consulting & Advisory Services',
        visibility: 'public',
        content: {
          items: [
            { title: 'F&B Franchise Consulting', price: 'Brand Matchmaking', description: 'End-to-end advisory for cafes, QSRs, cloud kitchens, and restaurant franchise expansion.' },
            { title: 'Commercial Retail & Office Leasing', price: 'High-Footfall Sites', description: 'Site selection, footfall assessment, and lease negotiation in prime Pune pockets.' },
            { title: 'Residential Buy / Sell / Invest', price: 'MahaRERA Verified', description: 'Verified apartments, bungalows, and pre-leased yield properties.' },
          ],
        },
      },
      {
        type: 'skills',
        title: 'Credentials & Specializations',
        visibility: 'public',
        content: {
          items: ['MahaRERA A52100000028', 'GSTN: 27BDGPM8402A1ZW', 'F&B Franchise Expansion', 'High-Street Leasing', 'Pre-Leased Assets'],
        },
      },
      {
        type: 'faq',
        title: 'Consultation FAQs',
        visibility: 'public',
        content: {
          items: [
            { title: 'How does F&B franchise consulting work?', question: 'How does F&B franchise consulting work?', description: 'We match your investment budget with proven F&B brands and secure suitable commercial premises with favourable lease terms.', answer: 'We match your investment budget with proven F&B brands and secure suitable commercial premises with favourable lease terms.' },
            { title: 'Are all property transactions RERA-registered?', question: 'Are all property transactions RERA-registered?', description: 'Yes, Vijay Enterprises operates under MahaRERA Reg. No. A52100000028 with full GST compliance.', answer: 'Yes, Vijay Enterprises operates under MahaRERA Reg. No. A52100000028 with full GST compliance.' },
          ],
        },
      },
    ],
  },
  {
    loginEmail: 'pravin.masurkar@myprofile.in',
    profilePatch: {
      photoUrl: IMG.avatarDocM,
      profileType: 'Professional',
      category: 'Doctor & Clinic',
      subCategory: 'Doctor (B.A.M.S. (Bom.), D.Ac. (I.M.A.A.))',
      city: 'Sawantwadi',
      theme: 'clean-light',
      verifiedBadge: 'verified_pro',
      bio: 'Senior Ayurvedic & Acupuncture Physician (B.A.M.S. (Bom.), D.Ac. (I.M.A.A.), Reg. No. I-23273 A-1) serving patients in Sawantwadi & Sindhudurg with holistic diagnosis, classical Ayurveda, and therapeutic acupuncture.',
      socialLinks: [],
      contactDetails: {
        phone: '9422373453',
        whatsapp: '+919422373453',
        email: '',
        showPhone: true,
        showWhatsapp: true,
        showEmail: false,
      },
      businessDetails: {
        businessName: 'Clinic',
        heroHeadline: 'Dr. Pravin V. Masurkar — Ayurveda & Acupuncture Clinic',
        tagline: 'Doctor (B.A.M.S. (Bom.), D.Ac. (I.M.A.A.)) • Reg. No. I-23273 A-1',
        coverPhotoUrl: IMG.med1,
        timing: 'Mon – Sat: 9:30 AM – 1:30 PM & 5:00 PM – 8:30 PM',
        address: 'Clinic: Behind Hotel TARA, Nevagi Galli, Sawantwadi | Residence: A/P Kolgaon, Tal. Sawantwadi, Dist. Sindhudurg',
        googleMapsUrl: 'https://maps.google.com/?q=Nevagi+Galli+Sawantwadi+Sindhudurg',
        whatsappNumber: '+919422373453',
        bookingUrl: '',
        gstNumber: '',
        highlights: [
          { icon: '🩺', title: 'B.A.M.S. (Bom.)', subtitle: 'Reg. No. I-23273 A-1' },
          { icon: '🌿', title: 'D.Ac. (I.M.A.A.)', subtitle: 'Acupuncture Therapy' },
          { icon: '🏥', title: 'Sawantwadi Clinic', subtitle: 'Behind Hotel TARA' },
          { icon: '📞', title: 'Direct OPD Call', subtitle: '9422373453 / 9422071617' },
        ],
        galleryImages: [
          { url: IMG.med1, caption: 'Patient-First Holistic Consultation' },
          { url: IMG.med2, caption: 'Hygienic Clinic Environment in Sawantwadi' },
          { url: IMG.med3, caption: 'Integrative Ayurveda & Acupuncture Care' },
        ],
        domainFields: {
          qualifications: 'B.A.M.S. (Bom.), D.Ac. (I.M.A.A.)',
          medicalRegNo: 'I-23273 A-1',
          consultationFee: 'Clinic OPD Consultation',
          opdTimings: 'Mon – Sat: 9:30 AM – 1:30 PM, 5:00 PM – 8:30 PM',
          emergencyPhone: '9422373453 / 9422071617',
        },
        customFields: [
          { icon: '💼', label: 'Designation', value: 'Doctor (B.A.M.S. (Bom.), D.Ac. (I.M.A.A.))' },
          { icon: '🏢', label: 'Company', value: 'Clinic' },
          { icon: '📞', label: 'Secondary Phone', value: '9422071617' },
          { icon: '📝', label: 'Notes', value: 'Reg. No. I-23273 A-1' },
        ],
      },
      testimonials: [
        {
          name: 'Suresh Sawant',
          role: 'Patient',
          company: 'Sawantwadi',
          content: 'Got tremendous relief from chronic knee and back pain through Dr. Pravin Masurkar’s acupuncture & Ayurvedic care.',
          rating: 5,
        },
        {
          name: 'Meenakshi Naik',
          role: 'Patient',
          company: 'Sindhudurg',
          content: 'Very attentive diagnosis, gentle treatment, and clear guidance on diet and lifestyle.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'photos',
        title: 'Clinic & Care Environment',
        visibility: 'public',
        content: {
          text: 'Located behind Hotel TARA, Nevagi Galli, Sawantwadi for convenient morning and evening OPD consultations.',
          imageUrl: IMG.med1,
          images: [IMG.med1, IMG.med2, IMG.med3],
          imageCaptions: [
            'Personalized Clinical Assessment',
            'Welcoming OPD Reception & Consultation Room',
            'Holistic Ayurveda & Acupuncture Therapy',
          ],
        },
      },
      {
        type: 'services',
        title: 'Medical & Therapy Services',
        visibility: 'public',
        content: {
          items: [
            { title: 'General OPD & Ayurvedic Consultation', price: 'In-Clinic', description: 'Root-cause assessment for acute & chronic lifestyle, digestive, and respiratory conditions.' },
            { title: 'Acupuncture Pain Management (D.Ac.)', price: 'Targeted Sessions', description: 'Drug-free relief for joint pain, sciatica, cervical spondylitis, migraine & stiffness.' },
            { title: 'Chronic & Lifestyle Care', price: 'Personalized Plan', description: 'Long-term support for immunity, stress, skin, and metabolic balance.' },
          ],
        },
      },
      {
        type: 'education',
        title: 'Medical Qualifications & Registration',
        visibility: 'public',
        content: {
          items: [
            { title: 'B.A.M.S. (Bom.)', company: 'Mumbai / Bombay University', period: 'Reg. No. I-23273 A-1', description: 'Bachelor of Ayurvedic Medicine and Surgery.' },
            { title: 'D.Ac. (I.M.A.A.)', company: 'Acupuncture Specialization', period: 'Certified', description: 'Diploma in Acupuncture for pain & holistic therapeutics.' },
          ],
        },
      },
      {
        type: 'faq',
        title: 'Patient Information & OPD FAQs',
        visibility: 'public',
        content: {
          items: [
            { title: 'Where is the clinic located?', question: 'Where is the clinic located?', description: 'Behind Hotel TARA, Nevagi Galli, Sawantwadi, Dist. Sindhudurg.', answer: 'Behind Hotel TARA, Nevagi Galli, Sawantwadi, Dist. Sindhudurg.' },
            { title: 'How can I book or confirm OPD availability?', question: 'How can I book or confirm OPD availability?', description: 'Call 9422373453 or 9422071617 prior to visiting for morning or evening OPD slots.', answer: 'Call 9422373453 or 9422071617 prior to visiting for morning or evening OPD slots.' },
          ],
        },
      },
    ],
  },
  {
    loginEmail: 'prajakta.masurkar@myprofile.in',
    profilePatch: {
      photoUrl: IMG.avatarDocF,
      profileType: 'Professional',
      category: 'Doctor & Clinic',
      subCategory: 'Doctor (B.H.M.S. (Mumbai))',
      city: 'Sawantwadi',
      theme: 'sunset-gradient',
      verifiedBadge: 'verified_pro',
      bio: 'Homoeopathic Physician (B.H.M.S. (Mumbai), Reg. No. 39674) practicing in Sawantwadi, Sindhudurg. Dedicated to gentle, individualized constitutional homoeopathy for women, children, and families.',
      socialLinks: [],
      contactDetails: {
        phone: '9422596090',
        whatsapp: '+919422596090',
        email: '',
        showPhone: true,
        showWhatsapp: true,
        showEmail: false,
      },
      businessDetails: {
        businessName: 'Clinic',
        heroHeadline: 'Dr. Mrs. Prajakta P. Masurkar — Homoeopathy Clinic',
        tagline: 'Doctor (B.H.M.S. (Mumbai)) • Reg. No. 39674',
        coverPhotoUrl: IMG.med2,
        timing: 'Mon – Sat: 9:30 AM – 1:30 PM & 5:00 PM – 8:00 PM',
        address: 'Clinic: Behind Hotel TARA, Nevagi Galli, Sawantwadi | Residence: A/P Kolgaon, Tal. Sawantwadi, Dist. Sindhudurg',
        googleMapsUrl: 'https://maps.google.com/?q=Nevagi+Galli+Sawantwadi+Sindhudurg',
        whatsappNumber: '+919422596090',
        bookingUrl: '',
        gstNumber: '',
        highlights: [
          { icon: '🩺', title: 'B.H.M.S. (Mumbai)', subtitle: 'Reg. No. 39674' },
          { icon: '🌸', title: 'Family & Women Care', subtitle: 'Gentle Homoeopathy' },
          { icon: '👶', title: 'Pediatric Wellness', subtitle: 'Safe & Natural Remedies' },
          { icon: '📍', title: 'Sawantwadi Clinic', subtitle: 'Behind Hotel TARA' },
        ],
        galleryImages: [
          { url: IMG.med2, caption: 'Calm & Friendly Family Consultation Space' },
          { url: IMG.med3, caption: 'Individualized Constitutional Case-Taking' },
          { url: IMG.med1, caption: 'Holistic Wellness for All Age Groups' },
        ],
        domainFields: {
          qualifications: 'B.H.M.S. (Mumbai)',
          medicalRegNo: '39674',
          consultationFee: 'Clinic OPD Consultation',
          opdTimings: 'Mon – Sat: 9:30 AM – 1:30 PM, 5:00 PM – 8:00 PM',
          emergencyPhone: '9422596090',
        },
        customFields: [
          { icon: '💼', label: 'Designation', value: 'Doctor (B.H.M.S. (Mumbai))' },
          { icon: '🏢', label: 'Company', value: 'Clinic' },
          { icon: '📝', label: 'Notes', value: 'Reg. No. 39674' },
        ],
      },
      testimonials: [
        {
          name: 'Priyanka Rane',
          role: 'Parent',
          company: 'Sawantwadi',
          content: 'Dr. Prajakta takes so much time listening to symptoms. Her homoeopathic treatment helped our child’s recurring allergies.',
          rating: 5,
        },
        {
          name: 'Shubhangi Parab',
          role: 'Patient',
          company: 'Kolgaon, Sindhudurg',
          content: 'Compassionate care and gentle remedies with lasting relief for skin & migraine issues.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'photos',
        title: 'Clinic & Holistic Care',
        visibility: 'public',
        content: {
          text: 'Offering constitutional homoeopathy in a comfortable, family-friendly clinic behind Hotel TARA, Sawantwadi.',
          imageUrl: IMG.med2,
          images: [IMG.med2, IMG.med3],
          imageCaptions: [
            'Sawantwadi Homoeopathic OPD',
            'Detailed Case Taking & Follow-up Care',
          ],
        },
      },
      {
        type: 'services',
        title: 'Homoeopathic Care & Specialties',
        visibility: 'public',
        content: {
          items: [
            { title: 'Women & Child Health', price: 'Safe & Gentle', description: 'Hormonal balance, PCOD support, pediatric immunity, and seasonal care.' },
            { title: 'Skin, Hair & Allergy Care', price: 'Constitutional', description: 'Natural homoeopathic management for eczema, urticaria, sinusitis & hair fall.' },
            { title: 'Digestive, Migraine & Chronic Wellness', price: 'In-Clinic OPD', description: 'Root-cause individualized remedies tailored to each patient.' },
          ],
        },
      },
      {
        type: 'education',
        title: 'Qualifications & Registration',
        visibility: 'public',
        content: {
          items: [
            { title: 'B.H.M.S. (Mumbai)', company: 'Mumbai University', period: 'Reg. No. 39674', description: 'Bachelor of Homoeopathic Medicine and Surgery.' },
          ],
        },
      },
      {
        type: 'faq',
        title: 'Patient FAQs',
        visibility: 'public',
        content: {
          items: [
            { title: 'Are homoeopathic medicines safe for children?', question: 'Are homoeopathic medicines safe for children?', description: 'Yes, remedies are gentle, non-habit-forming, and easy for children and elderly patients to take.', answer: 'Yes, remedies are gentle, non-habit-forming, and easy for children and elderly patients to take.' },
            { title: 'How do I reach the clinic for an appointment?', question: 'How do I reach the clinic for an appointment?', description: 'Call 9422596090 or visit behind Hotel TARA, Nevagi Galli, Sawantwadi.', answer: 'Call 9422596090 or visit behind Hotel TARA, Nevagi Galli, Sawantwadi.' },
          ],
        },
      },
    ],
  },
  {
    loginEmail: 'vijay.singh3@sbicapsec.com',
    profilePatch: {
      photoUrl: IMG.avatarM6,
      profileType: 'Professional',
      category: 'Finance & Accounting',
      subCategory: 'Home Loan Sales Executive',
      city: 'Pune',
      theme: 'default',
      verifiedBadge: 'verified_pro',
      bio: 'Home Loan Sales Executive at SBICAP Securities Limited (Home Loan Division), the authorized distribution arm for SBI Home Loan. Operating out of State Bank of India, Erandvane Branch, Karve Road, Pune to help families secure transparent, fast-tracked SBI home loans.',
      socialLinks: [
        { platform: 'linkedin', url: 'https://linkedin.com' },
      ],
      contactDetails: {
        phone: '+91 9834105093',
        whatsapp: '+919834105093',
        email: 'vijay.singh3@sbicapsec.com',
        showPhone: true,
        showWhatsapp: true,
        showEmail: true,
      },
      businessDetails: {
        businessName: 'SBICAP Securities Limited (Home Loan Division), authorized distribution arm for SBI Home Loan',
        heroHeadline: 'Vijay Singh — SBI Home Loan Advisory (SBICAP Securities)',
        tagline: 'Home Loan Sales Executive • SBI Erandvane Branch, Karve Road, Pune',
        coverPhotoUrl: IMG.fin1,
        timing: 'Mon – Sat: 10:00 AM – 6:00 PM (Bank Working Days)',
        address: 'Mezzanine Floor, C/o State Bank of India, Erandvane Branch, In front of SNDT College Gate, Karve Road, Pune - 411004',
        googleMapsUrl: 'https://maps.google.com/?q=State+Bank+of+India+Erandvane+Branch+Karve+Road+Pune+411004',
        whatsappNumber: '+919834105093',
        bookingUrl: '',
        gstNumber: '',
        highlights: [
          { icon: '🏦', title: 'SBI Home Loans', subtitle: 'Authorized Arm (SBICAP)' },
          { icon: '📑', title: 'Fast Sanctions', subtitle: 'Doorstep File Pickup' },
          { icon: '🔄', title: 'Balance Transfer', subtitle: 'Lower ROI & Top-Up' },
          { icon: '📍', title: 'Erandvane Branch', subtitle: 'Opp. SNDT Gate, Karve Rd' },
        ],
        galleryImages: [
          { url: IMG.fin1, caption: 'Transparent Home Loan & EMI Planning' },
          { url: IMG.reHome, caption: 'Financing Your Dream Home in Pune' },
          { url: IMG.reKeys, caption: 'Smooth Disbursement & Key Handover' },
        ],
        domainFields: {
          licenseNumber: 'Authorized SBI Home Loan Distribution (SBICAP Securities)',
          practiceAreas: 'New Home Loans, Balance Transfer, Top-Up & Plot + Construction',
          consultationFee: 'Free Eligibility & Documentation Check',
          experienceYears: '8+ Years in Housing Finance',
        },
        customFields: [
          { icon: '💼', label: 'Designation', value: 'Home Loan Sales Executive' },
          { icon: '🏢', label: 'Company', value: 'SBICAP Securities Limited (Home Loan Division), authorized distribution arm for SBI Home Loan' },
        ],
      },
      testimonials: [
        {
          name: 'Abhishek & Pooja Kulkarni',
          role: 'Homebuyers',
          company: 'Kothrud, Pune',
          content: 'Vijay handled our entire SBI home loan sanction from document pickup to disbursement seamlessly without unnecessary branch visits.',
          rating: 5,
        },
        {
          name: 'Deepak Joshi',
          role: 'IT Professional',
          company: 'Karve Nagar',
          content: 'Switched my existing loan via SBI Balance Transfer with Vijay’s help and saved significantly on monthly EMI.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'photos',
        title: 'Home Loan Advisory Desk',
        visibility: 'public',
        content: {
          text: 'Dedicated SBI Home Loan assistance at Erandvane Branch, Karve Road, Pune—from eligibility check to final disbursement.',
          imageUrl: IMG.fin1,
          images: [IMG.fin1, IMG.reHome, IMG.reKeys],
          imageCaptions: [
            'Personalized EMI & Eligibility Assessment',
            'Financing New, Resale & Under-Construction Homes',
            'Timely Sanction & Disbursement Coordination',
          ],
        },
      },
      {
        type: 'services',
        title: 'SBI Home Loan Solutions',
        visibility: 'public',
        content: {
          items: [
            { title: 'Regular & Flexipay Home Loan', price: 'Salaried & Self-Employed', description: 'Competitive SBI interest rates with zero hidden charges and long tenure options.' },
            { title: 'Home Loan Balance Transfer + Top-Up', price: 'Save on Interest', description: 'Shift high-cost loans from other lenders to SBI with optional top-up funds.' },
            { title: 'Resale Flat & Ready Property Loan', price: 'Legal + Tech Desk', description: 'End-to-end coordination for search report, valuation, and Mod/registration.' },
            { title: 'Doorstep Document Collection', price: 'Complimentary', description: 'Convenient checklist verification and application submission across Pune.' },
          ],
        },
      },
      {
        type: 'skills',
        title: 'Loan Advisory Expertise',
        visibility: 'public',
        content: {
          items: ['SBI Home Loan', 'Balance Transfer', 'NRI Home Loans', 'CIBIL & Eligibility Review', 'Resale Property Funding', 'Pre-Approved Sanctions'],
        },
      },
      {
        type: 'faq',
        title: 'Home Loan FAQs',
        visibility: 'public',
        content: {
          items: [
            { title: 'What basic documents are required for an SBI Home Loan?', question: 'What basic documents are required for an SBI Home Loan?', description: 'KYC (PAN & Aadhaar), last 3–6 months salary slips / 2–3 years ITR, 6 months bank statement, and property agreement papers.', answer: 'KYC (PAN & Aadhaar), last 3–6 months salary slips / 2–3 years ITR, 6 months bank statement, and property agreement papers.' },
            { title: 'Can I check my loan eligibility before finalizing a flat?', question: 'Can I check my loan eligibility before finalizing a flat?', description: 'Yes! Call or WhatsApp +91 9834105093 for a quick pre-sanction eligibility check.', answer: 'Yes! Call or WhatsApp +91 9834105093 for a quick pre-sanction eligibility check.' },
          ],
        },
      },
    ],
  },
  {
    loginEmail: 'sajgaonkar@chaitanyagroup.info',
    profilePatch: {
      photoUrl: IMG.avatarM3,
      profileType: 'Professional',
      category: 'Real Estate',
      subCategory: 'Sr. Manager - Sales',
      city: 'Pune',
      theme: 'cyberpunk-emerald',
      verifiedBadge: 'verified_pro',
      bio: 'Sr. Manager - Sales at Chaitanya Corp (Industrial Land | Compliance | Execution | Delivered), Kothrud, Pune. Helping manufacturing companies, logistics operators, and investors acquire compliant MIDC & industrial land parcels with turnkey execution.',
      socialLinks: [
        { platform: 'website', url: 'https://www.chaitanyagroup.info' },
        { platform: 'linkedin', url: 'https://linkedin.com' },
      ],
      contactDetails: {
        phone: '9156065091',
        whatsapp: '+919156065091',
        email: 'sajgaonkar@chaitanyagroup.info',
        showPhone: true,
        showWhatsapp: true,
        showEmail: true,
      },
      businessDetails: {
        businessName: 'Chaitanya Corp (Industrial Land | Compliance | Execution | Delivered)',
        heroHeadline: 'Saurabh Ajgaonkar — Industrial Land & Compliance (Chaitanya Corp)',
        tagline: 'Sr. Manager - Sales • Industrial Land | Compliance | Execution | Delivered',
        coverPhotoUrl: IMG.rePlot,
        timing: 'Mon – Sat: 9:30 AM – 6:30 PM',
        address: "Bldg 'M', No. 1 & 2, Pinnac Memories - II, Kothrud, Pune - 38",
        googleMapsUrl: 'https://maps.google.com/?q=Pinnac+Memories+Kothrud+Pune',
        whatsappNumber: '+919156065091',
        bookingUrl: 'https://www.chaitanyagroup.info',
        gstNumber: '',
        highlights: [
          { icon: '🏭', title: 'Industrial Land', subtitle: 'MIDC & NA Industrial Plots' },
          { icon: '✅', title: 'Full Compliance', subtitle: 'Clear Title & Approvals' },
          { icon: '⚡', title: 'Turnkey Execution', subtitle: 'Infra, Power & Roads' },
          { icon: '🌐', title: 'chaitanyagroup.info', subtitle: 'Kothrud, Pune HQ' },
        ],
        galleryImages: [
          { url: IMG.rePlot, caption: 'Strategically Located Industrial Land Zones' },
          { url: IMG.constSite, caption: 'Industrial Shed & Infrastructure Execution' },
          { url: IMG.reTower, caption: 'Logistics & Manufacturing Hub Access' },
        ],
        domainFields: {
          reraNumber: 'Industrial Land & MIDC Advisory',
          operatingAreas: 'Chakan, Ranjangaon, Talegaon, Shirwal, Supa & Pune Belt',
          propertyTypes: 'Industrial Land, Warehouse Plots & Built-to-Suit Facilities',
          experienceYears: '10+ Years in Industrial Real Estate',
        },
        customFields: [
          { icon: '💼', label: 'Designation', value: 'Sr. Manager - Sales' },
          { icon: '🏢', label: 'Company', value: 'Chaitanya Corp (Industrial Land | Compliance | Execution | Delivered)' },
        ],
      },
      testimonials: [
        {
          name: 'Vikramaditya Rao',
          role: 'Director',
          company: 'Precision Auto Ancillaries',
          content: 'Chaitanya Corp handled land identification, MIDC transfer compliance, and boundary execution cleanly for our new unit.',
          rating: 5,
        },
        {
          name: 'Hemant Shinde',
          role: 'Supply Chain Head',
          company: 'West India Logistics',
          content: 'Saurabh’s clarity on zoning, FSI, and compliance saved our team months of groundwork.',
          rating: 5,
        },
      ],
    },
    sections: [
      {
        type: 'photos',
        title: 'Industrial Corridors & Execution',
        visibility: 'public',
        content: {
          text: 'Compliant industrial land parcels and turnkey factory/warehousing infrastructure across Pune’s premier industrial belts.',
          imageUrl: IMG.rePlot,
          images: [IMG.rePlot, IMG.constSite, IMG.reTower],
          imageCaptions: [
            'Clear-Title Industrial & Logistics Land Parcels',
            'Infrastructure Development & Factory Shed Execution',
            'Highway-Connected Manufacturing Corridors',
          ],
        },
      },
      {
        type: 'services',
        title: 'Industrial Land & Compliance Services',
        visibility: 'public',
        content: {
          items: [
            { title: 'MIDC & Private Industrial Land', price: '1 Acre to 50+ Acres', description: 'Ready-to-develop plots in Chakan, Talegaon, Ranjangaon, Shirwal, and Supa.' },
            { title: 'Statutory & Title Compliance', price: 'End-to-End', description: 'NA conversion, zoning clearance, MPCB, MIDC transfer & legal due diligence.' },
            { title: 'Built-to-Suit & Infrastructure', price: 'Turnkey Delivery', description: 'Grading, approach roads, transformer sanction, and PEB warehouse execution.' },
          ],
        },
      },
      {
        type: 'portfolio',
        title: 'Industrial Belts Covered',
        visibility: 'public',
        content: {
          items: [
            { title: 'Chakan & Talegaon Automotive Belt', link: 'https://www.chaitanyagroup.info', description: 'Plug-and-play industrial plots ideal for OEMs, EV components, and logistics.' },
            { title: 'Ranjangaon & Shirwal Growth Zones', link: 'https://www.chaitanyagroup.info', description: 'Large-format parcels for pharma, FMCG, packaging, and cold-chain plants.' },
          ],
        },
      },
      {
        type: 'skills',
        title: 'Key Pillars',
        visibility: 'public',
        content: {
          items: ['Industrial Land Acquisition', 'MIDC & NA Compliance', 'Built-to-Suit Execution', 'Highway Logistics Plots', 'Clear Title Delivery'],
        },
      },
      {
        type: 'faq',
        title: 'Industrial Buyer FAQs',
        visibility: 'public',
        content: {
          items: [
            { title: 'Do you assist with both land purchase and statutory approvals?', question: 'Do you assist with both land purchase and statutory approvals?', description: 'Yes, Chaitanya Corp covers land sourcing, legal due diligence, compliance approvals, and infrastructure execution end-to-end.', answer: 'Yes, Chaitanya Corp covers land sourcing, legal due diligence, compliance approvals, and infrastructure execution end-to-end.' },
            { title: 'How can we request available plot options?', question: 'How can we request available plot options?', description: 'Share your required acreage, power load, and preferred corridor on 9156065091 or sajgaonkar@chaitanyagroup.info.', answer: 'Share your required acreage, power load, and preferred corridor on 9156065091 or sajgaonkar@chaitanyagroup.info.' },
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

  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });
  console.log('Connected to MongoDB');

  for (const item of ENRICHMENTS) {
    const user = await User.findOne({ email: item.loginEmail });
    if (!user) {
      console.warn(`SKIP (User not found): ${item.loginEmail}`);
      continue;
    }

    const profile = await Profile.findOne({ userId: user._id });
    if (!profile) {
      console.warn(`SKIP (Profile not found): ${item.loginEmail}`);
      continue;
    }

    const patch = item.profilePatch;
    profile.photoUrl = patch.photoUrl;
    profile.profileType = patch.profileType;
    profile.category = patch.category;
    profile.subCategory = patch.subCategory;
    profile.city = patch.city;
    profile.theme = patch.theme;
    profile.verifiedBadge = patch.verifiedBadge;
    profile.isVerifiedBadge = true;
    profile.status = 'published';
    profile.bio = patch.bio;
    profile.socialLinks = patch.socialLinks;
    profile.contactDetails = patch.contactDetails;
    profile.businessDetails = {
      ...(profile.businessDetails?.toObject?.() || profile.businessDetails || {}),
      ...patch.businessDetails,
    };
    profile.testimonials = patch.testimonials;
    profile.completionPercentage = 100;
    profile.markModified('businessDetails');
    profile.markModified('contactDetails');
    profile.markModified('socialLinks');
    profile.markModified('testimonials');
    await profile.save();

    await Section.deleteMany({ profileId: profile._id });
    const sectionDocs = item.sections.map((sec, idx) => ({
      profileId: profile._id,
      type: sec.type,
      title: sec.title,
      content: sec.content,
      visibility: sec.visibility || 'public',
      order: idx,
    }));
    await Section.create(sectionDocs);

    console.log(
      `ENRICHED: ${profile.name} (@${profile.username}) -> ${sectionDocs.length} sections, ${patch.businessDetails.galleryImages.length} gallery photos, ${patch.testimonials.length} testimonials`
    );
  }

  await mongoose.disconnect();
  console.log('Done enriching all 9 profiles!');
}

run().catch(async (err) => {
  console.error('Enrichment failed:', err);
  try { await mongoose.disconnect(); } catch {}
  process.exit(1);
});
