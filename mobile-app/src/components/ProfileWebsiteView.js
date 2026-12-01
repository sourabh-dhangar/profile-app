import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Linking,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { normalizeMediaUrl } from '../utils/media';

const DEFAULT_HIGHLIGHTS = (profile) => [
  {
    icon: '⭐',
    title: profile.category || 'Expert Services',
    subtitle: profile.subCategory || 'Verified Specialist',
  },
  {
    icon: '🤝',
    title: 'Client-Centred',
    subtitle: 'Transparent & Reliable',
  },
  {
    icon: '⚡',
    title: 'Quick Response',
    subtitle: 'Direct Chat & Booking',
  },
  {
    icon: '📍',
    title: profile.city || 'Local & Online',
    subtitle: profile.businessDetails?.timing || 'Available Now',
  },
];

export default function ProfileWebsiteView({
  profile = {},
  sections = [],
  reels = [],
  isOwner = false,
  currentUser = null,
  isFollowing = false,
  onToggleFollow,
  onStartChat,
  onSendInquiry,
  onSaveContact,
  onShare,
  onOpenQr,
  onOpenReel,
  onBackToMyProfile,
  onExitWebsitePreview,
  onShowToast,
}) {
  const scrollRef = useRef(null);
  const [sectionOffsets, setSectionOffsets] = useState({});
  const [menuOpen, setMenuOpen] = useState(false);

  // Inline booking / appointment form state
  const [bookName, setBookName] = useState(currentUser?.user?.name || '');
  const [bookPhone, setBookPhone] = useState(currentUser?.user?.mobile || '');
  const [bookDate, setBookDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [bookService, setBookService] = useState('');
  const [bookMessage, setBookMessage] = useState('');
  const [submittingBook, setSubmittingBook] = useState(false);

  const bd = profile.businessDetails || {};
  const cd = profile.contactDetails || {};
  const brandName = bd.businessName || profile.name || 'Official Website';
  const heroHeadline =
    bd.heroHeadline ||
    bd.businessName ||
    `${profile.name || 'Creator'} — ${profile.subCategory || profile.category || 'Official Site'}`;
  const heroSubtitle =
    bd.tagline ||
    profile.bio ||
    `Connect directly with ${profile.name} for services, portfolio, and instant inquiries.`;

  const avatarUri = normalizeMediaUrl(
    profile.photoUrl ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name || 'U')}&background=0f766e&color=ffffff&size=256`,
    'image'
  );
  const coverUri = normalizeMediaUrl(
    bd.coverPhotoUrl ||
      profile.photoUrl ||
      'https://images.unsplash.com/photo-1497366216548-37526070297c?w=900',
    'image'
  );

  const callablePhone = cd.showPhone && cd.phone ? String(cd.phone).trim() : '';
  const whatsappRaw = bd.whatsappNumber || (cd.showWhatsapp && cd.whatsapp ? cd.whatsapp : '');
  const whatsappClean = whatsappRaw ? String(whatsappRaw).replace(/[^0-9]/g, '') : '';
  const websiteLink =
    profile.socialLinks?.find((s) => s.platform === 'website')?.url ||
    `https://myprofile-official-web.vercel.app/p/${profile.username}`;

  const highlights =
    Array.isArray(bd.highlights) && bd.highlights.length > 0
      ? bd.highlights.slice(0, 4)
      : DEFAULT_HIGHLIGHTS(profile);

  const galleryImages = Array.isArray(bd.galleryImages)
    ? bd.galleryImages.filter((g) => g && g.url)
    : [];

  // Extract service/offering cards from sections
  const offeringCards = [];
  sections.forEach((sec) => {
    if (['services', 'products', 'rate_card', 'menu', 'portfolio', 'experience'].includes(sec.type)) {
      const items = Array.isArray(sec.content?.items) ? sec.content.items : [];
      items.forEach((item) => {
        if (typeof item === 'string') {
          const parts = item.split('|');
          offeringCards.push({
            icon: sec.type === 'portfolio' ? '🚀' : sec.type === 'products' ? '🛍️' : '✨',
            title: parts[0]?.trim() || item,
            price: parts[1]?.trim() || '',
            description: parts[2]?.trim() || `${sec.title || 'Service'} offering`,
          });
        } else if (item && typeof item === 'object') {
          offeringCards.push({
            icon: sec.type === 'portfolio' ? '🚀' : sec.type === 'products' ? '🛍️' : '✨',
            title: item.title || item.name || item.role || 'Offering',
            price: item.price || item.rate || item.period || '',
            description: item.description || item.desc || item.company || '',
          });
        }
      });
    }
  });

  // Extract about checklist items
  const aboutChecklist = [];
  sections.forEach((sec) => {
    if (sec.type === 'skills' || sec.type === 'education') {
      const items = Array.isArray(sec.content?.items) ? sec.content.items : [];
      items.slice(0, 4).forEach((item) => {
        const label =
          typeof item === 'string'
            ? item
            : item?.title || item?.name || item?.role || '';
        if (label) aboutChecklist.push(label);
      });
    }
  });

  const testimonials = Array.isArray(profile.testimonials) ? profile.testimonials : [];

  const scrollToKey = (key) => {
    setMenuOpen(false);
    const y = sectionOffsets[key];
    if (typeof y === 'number' && scrollRef.current) {
      scrollRef.current.scrollTo({ y: Math.max(0, y - 12), animated: true });
    }
  };

  const handleEnquireItem = (title) => {
    setBookService(title);
    setBookMessage(`Hi ${profile.name}, I would like to enquire about "${title}".`);
    scrollToKey('book');
  };

  const handleInlineBookSubmit = async () => {
    if (!bookName.trim() || !bookPhone.trim()) {
      onShowToast?.('Please enter your name and mobile number', 'error');
      return;
    }
    setSubmittingBook(true);
    try {
      const subject = bookService
        ? `Booking: ${bookService} (${bookDate})`
        : `Appointment Request (${bookDate})`;
      const fullMessage = `${bookMessage.trim() || 'Interested in booking an appointment.'}\n\nPreferred Date: ${bookDate}\nPhone: ${bookPhone.trim()}`;

      if (onSendInquiry) {
        const ok = await onSendInquiry(profile.username, {
          senderName: bookName.trim(),
          senderContact: bookPhone.trim(),
          subject,
          message: fullMessage,
        });
        if (ok !== false) {
          setBookMessage('');
          onShowToast?.('Appointment request sent! 🎉', 'success');
        }
      } else if (whatsappClean) {
        const waText = encodeURIComponent(
          `Hi ${brandName}, my name is ${bookName.trim()} (${bookPhone.trim()}). I'd like to book ${bookService || 'an appointment'} on ${bookDate}. ${bookMessage.trim()}`
        );
        Linking.openURL(`https://wa.me/${whatsappClean}?text=${waText}`);
      }
    } finally {
      setSubmittingBook(false);
    }
  };

  return (
    <View style={styles.root}>
      {/* Sticky Mini-Website Top Navigation Bar */}
      <View style={styles.topNav}>
        <View style={styles.brandRow}>
          <Image source={{ uri: avatarUri }} style={styles.brandLogo} />
          <View style={{ flex: 1 }}>
            <Text style={styles.brandTitle} numberOfLines={1}>
              {brandName}
            </Text>
            <Text style={styles.brandSub} numberOfLines={1}>
              {profile.city || `@${profile.username}`}
            </Text>
          </View>
        </View>

        <View style={styles.navRightActions}>
          {isOwner && onExitWebsitePreview ? (
            <TouchableOpacity style={styles.backChipBtn} onPress={onExitWebsitePreview}>
              <Text style={styles.backChipText}>✏️ Edit Mode</Text>
            </TouchableOpacity>
          ) : (
            onBackToMyProfile && (
              <TouchableOpacity style={styles.backChipBtn} onPress={onBackToMyProfile}>
                <Text style={styles.backChipText}>↩ My ID</Text>
              </TouchableOpacity>
            )
          )}
          <TouchableOpacity
            style={styles.menuBtn}
            onPress={() => setMenuOpen(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.menuBtnText}>☰</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Website Scroll Body */}
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. HERO SECTION */}
        <View
          style={styles.heroSection}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((p) => ({ ...p, home: y }));
          }}
        >
          <View style={styles.eyebrowPill}>
            <View style={styles.eyebrowDot} />
            <Text style={styles.eyebrowText} numberOfLines={1}>
              {profile.category || profile.profileType || 'Verified'}
              {profile.city ? ` • ${profile.city}` : ''}
            </Text>
          </View>

          <Text style={styles.heroHeadline}>{heroHeadline}</Text>
          <Text style={styles.heroSubtitle}>{heroSubtitle}</Text>

          {/* Full-width Primary & Secondary CTAs */}
          <TouchableOpacity
            style={styles.primaryCtaBtn}
            onPress={() => scrollToKey('book')}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryCtaText}>📅  Book an Appointment</Text>
          </TouchableOpacity>

          {callablePhone ? (
            <TouchableOpacity
              style={styles.secondaryCtaBtn}
              onPress={() => Linking.openURL(`tel:${callablePhone}`)}
              activeOpacity={0.85}
            >
              <Text style={styles.secondaryCtaText}>📞  Call {callablePhone}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.secondaryCtaBtn}
              onPress={() => onStartChat?.(profile.username)}
              activeOpacity={0.85}
            >
              <Text style={styles.secondaryCtaText}>💬  Message @{profile.username}</Text>
            </TouchableOpacity>
          )}

          {Boolean(bd.address || profile.city) && (
            <View style={styles.addressLine}>
              <Text style={styles.addressIcon}>📍</Text>
              <Text style={styles.addressText}>
                {bd.address || profile.city}
              </Text>
            </View>
          )}

          {/* Hero Showcase Image Card with Floating Identity Overlay */}
          <View style={styles.heroImageCard}>
            <Image source={{ uri: coverUri }} style={styles.heroImage} resizeMode="cover" />
            <View style={styles.floatingIdentityCard}>
              <View style={styles.floatingShieldBadge}>
                <Text style={styles.floatingShieldText}>🛡️</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.floatingName} numberOfLines={1}>
                  {profile.name}
                </Text>
                <Text style={styles.floatingRole} numberOfLines={2}>
                  {profile.subCategory || profile.profileType || 'Verified Member'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* 2. 2x2 HIGHLIGHTS GRID */}
        <View style={styles.highlightsGrid}>
          {highlights.map((h, idx) => (
            <View key={idx} style={styles.highlightCard}>
              <View style={styles.highlightIconBox}>
                <Text style={styles.highlightIcon}>{h.icon || '✨'}</Text>
              </View>
              <Text style={styles.highlightTitle} numberOfLines={2}>
                {h.title}
              </Text>
              <Text style={styles.highlightSub} numberOfLines={2}>
                {h.subtitle}
              </Text>
            </View>
          ))}
        </View>

        {/* 3. ABOUT SECTION */}
        <View
          style={styles.sectionBlock}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((p) => ({ ...p, about: y }));
          }}
        >
          <Text style={styles.sectionEyebrow}>ABOUT {brandName.toUpperCase()}</Text>
          <Text style={styles.sectionHeading}>Care & Quality That Puts You First</Text>
          <Text style={styles.sectionBody}>
            {profile.bio ||
              `${brandName} provides reliable, personalised services${profile.city ? ` in ${profile.city}` : ''}. Reach out directly to discuss your requirements or schedule an appointment.`}
          </Text>

          {aboutChecklist.length > 0 && (
            <View style={styles.checklistWrap}>
              {aboutChecklist.map((item, idx) => (
                <View key={idx} style={styles.checklistPill}>
                  <View style={styles.checkCircle}>
                    <Text style={styles.checkMark}>✓</Text>
                  </View>
                  <Text style={styles.checklistText}>{item}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* 4. SERVICES / OFFERINGS SECTION */}
        {offeringCards.length > 0 && (
          <View
            style={styles.sectionBlock}
            onLayout={(e) => {
              const y = e.nativeEvent.layout.y;
              setSectionOffsets((p) => ({ ...p, services: y }));
            }}
          >
            <Text style={styles.sectionEyebrow}>OUR OFFERINGS</Text>
            <Text style={styles.sectionHeading}>Complete Services Under One Roof</Text>

            <View style={styles.cardsStack}>
              {offeringCards.map((card, idx) => (
                <View key={idx} style={styles.serviceCard}>
                  <View style={styles.serviceCardTop}>
                    <View style={styles.serviceIconBox}>
                      <Text style={styles.serviceIcon}>{card.icon}</Text>
                    </View>
                    {Boolean(card.price) && (
                      <View style={styles.priceBadge}>
                        <Text style={styles.priceBadgeText}>{card.price}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.serviceTitle}>{card.title}</Text>
                  {Boolean(card.description) && (
                    <Text style={styles.serviceDesc}>{card.description}</Text>
                  )}
                  <TouchableOpacity
                    style={styles.enquireLink}
                    onPress={() => handleEnquireItem(card.title)}
                  >
                    <Text style={styles.enquireLinkText}>Enquire Now →</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* 5. DARK ACCENT "MEET THE OWNER / CREATOR" CARD */}
        <View
          style={styles.meetOwnerSection}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((p) => ({ ...p, owner: y }));
          }}
        >
          <View style={styles.meetPortraitWrap}>
            <Image source={{ uri: avatarUri }} style={styles.meetPortrait} resizeMode="cover" />
          </View>

          <View style={styles.meetPill}>
            <Text style={styles.meetPillText}>MEET YOUR {profile.profileType?.toUpperCase() || 'SPECIALIST'}</Text>
          </View>

          <Text style={styles.meetName}>{profile.name}</Text>
          <Text style={styles.meetRole}>
            {profile.subCategory || profile.category || 'Verified Member'}
          </Text>
          {Boolean(profile.bio) && (
            <Text style={styles.meetBio}>{profile.bio}</Text>
          )}

          <TouchableOpacity
            style={styles.meetPrimaryBtn}
            onPress={() => scrollToKey('book')}
            activeOpacity={0.85}
          >
            <Text style={styles.meetPrimaryBtnText}>Book Consultation with {profile.name}</Text>
          </TouchableOpacity>

          {whatsappClean ? (
            <TouchableOpacity
              style={styles.meetSecondaryBtn}
              onPress={() => Linking.openURL(`https://wa.me/${whatsappClean}`)}
              activeOpacity={0.85}
            >
              <Text style={styles.meetSecondaryBtnText}>Chat on WhatsApp</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.meetSecondaryBtn}
              onPress={() => onStartChat?.(profile.username)}
              activeOpacity={0.85}
            >
              <Text style={styles.meetSecondaryBtnText}>Direct Message in App</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 6. GALLERY / INSIDE OUR SPACE & REELS */}
        {(galleryImages.length > 0 || reels.length > 0) && (
          <View
            style={styles.sectionBlock}
            onLayout={(e) => {
              const y = e.nativeEvent.layout.y;
              setSectionOffsets((p) => ({ ...p, gallery: y }));
            }}
          >
            <Text style={styles.sectionEyebrow}>SHOWCASE & GALLERY</Text>
            <Text style={styles.sectionHeading}>Inside {brandName}</Text>

            {galleryImages.map((img, idx) => (
              <View key={`gal-${idx}`} style={styles.galleryCard}>
                <Image
                  source={{ uri: normalizeMediaUrl(img.url, 'image') }}
                  style={styles.galleryImage}
                  resizeMode="cover"
                />
                {Boolean(img.caption) && (
                  <View style={styles.galleryCaptionBar}>
                    <Text style={styles.galleryCaptionText}>{img.caption}</Text>
                  </View>
                )}
              </View>
            ))}

            {reels.length > 0 && (
              <View style={styles.reelsStrip}>
                {reels.slice(0, 4).map((reel, idx) => (
                  <TouchableOpacity
                    key={reel._id || idx}
                    style={styles.reelMiniCard}
                    onPress={() => onOpenReel?.(reel)}
                    activeOpacity={0.85}
                  >
                    <Image
                      source={{
                        uri: normalizeMediaUrl(
                          reel.thumbnailUrl || reel.mediaUrl || coverUri,
                          'thumbnail'
                        ),
                      }}
                      style={styles.reelMiniImage}
                      resizeMode="cover"
                    />
                    <View style={styles.reelPlayBadge}>
                      <Text style={styles.reelPlayIcon}>▶</Text>
                    </View>
                    <Text style={styles.reelMiniCaption} numberOfLines={2}>
                      {reel.caption || 'Watch Reel'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}

        {/* 7. CLIENT REVIEWS */}
        <View
          style={styles.sectionBlock}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((p) => ({ ...p, reviews: y }));
          }}
        >
          <Text style={styles.sectionEyebrow}>CLIENT FEEDBACK</Text>
          <Text style={styles.sectionHeading}>What Our Clients Say</Text>

          {testimonials.length === 0 ? (
            <View style={styles.reviewCard}>
              <Text style={styles.reviewStars}>★★★★★</Text>
              <Text style={styles.reviewQuote}>
                "Verified profile with responsive communication and transparent service quality."
              </Text>
              <Text style={styles.reviewAuthor}>Verified Platform Visitor</Text>
            </View>
          ) : (
            testimonials.map((t, idx) => (
              <View key={t._id || idx} style={styles.reviewCard}>
                <Text style={styles.reviewStars}>
                  {'★'.repeat(Math.min(5, Math.max(1, Number(t.rating) || 5)))}
                </Text>
                <Text style={styles.reviewQuote}>"{t.content}"</Text>
                <Text style={styles.reviewAuthor}>{t.name}</Text>
                {Boolean(t.role || t.company) && (
                  <Text style={styles.reviewRole}>
                    {[t.role, t.company].filter(Boolean).join(' • ')}
                  </Text>
                )}
              </View>
            ))
          )}
        </View>

        {/* 8. INLINE BOOK YOUR APPOINTMENT FORM */}
        <View
          style={styles.bookingFormCard}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((p) => ({ ...p, book: y }));
          }}
        >
          <Text style={styles.sectionEyebrow}>QUICK & EASY SCHEDULING</Text>
          <Text style={styles.sectionHeading}>Book Your Appointment</Text>
          <Text style={styles.sectionBody}>
            Fill in your details below to send an instant appointment or callback request to {brandName}.
          </Text>

          <Text style={styles.inputLabel}>Full Name *</Text>
          <TextInput
            style={styles.formInput}
            value={bookName}
            onChangeText={setBookName}
            placeholder="Enter your full name"
            placeholderTextColor="#94a3b8"
          />

          <Text style={styles.inputLabel}>Mobile Number *</Text>
          <TextInput
            style={styles.formInput}
            value={bookPhone}
            onChangeText={setBookPhone}
            placeholder="e.g. +91 98XXXXXXXX"
            placeholderTextColor="#94a3b8"
            keyboardType="phone-pad"
          />

          <Text style={styles.inputLabel}>Preferred Date</Text>
          <TextInput
            style={styles.formInput}
            value={bookDate}
            onChangeText={setBookDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#94a3b8"
          />

          <Text style={styles.inputLabel}>Service / Reason</Text>
          <TextInput
            style={styles.formInput}
            value={bookService}
            onChangeText={setBookService}
            placeholder="e.g. Consultation, Quote, Demo"
            placeholderTextColor="#94a3b8"
          />

          <Text style={styles.inputLabel}>Message (Optional)</Text>
          <TextInput
            style={[styles.formInput, { height: 76, textAlignVertical: 'top' }]}
            value={bookMessage}
            onChangeText={setBookMessage}
            placeholder={`Any specific note for ${profile.name}...`}
            placeholderTextColor="#94a3b8"
            multiline
          />

          <TouchableOpacity
            style={styles.submitBookBtn}
            onPress={handleInlineBookSubmit}
            disabled={submittingBook}
            activeOpacity={0.85}
          >
            {submittingBook ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text style={styles.submitBookBtnText}>Request Appointment →</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* 9. CONTACT & FOOTER CARD */}
        <View
          style={styles.contactCard}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((p) => ({ ...p, contact: y }));
          }}
        >
          <Text style={styles.sectionEyebrow}>GET IN TOUCH</Text>
          <Text style={styles.sectionHeading}>Visit {brandName}</Text>

          {Boolean(bd.address || profile.city) && (
            <View style={styles.contactInfoRow}>
              <Text style={styles.contactInfoLabel}>ADDRESS</Text>
              <Text style={styles.contactInfoValue}>{bd.address || profile.city}</Text>
            </View>
          )}

          {Boolean(callablePhone) && (
            <View style={styles.contactInfoRow}>
              <Text style={styles.contactInfoLabel}>PHONE</Text>
              <Text style={styles.contactInfoValue}>{callablePhone}</Text>
            </View>
          )}

          {Boolean(cd.showEmail && cd.email) && (
            <View style={styles.contactInfoRow}>
              <Text style={styles.contactInfoLabel}>EMAIL</Text>
              <Text style={styles.contactInfoValue}>{cd.email}</Text>
            </View>
          )}

          <View style={styles.contactInfoRow}>
            <Text style={styles.contactInfoLabel}>WEBSITE</Text>
            <Text style={styles.contactInfoValue} numberOfLines={1}>
              {websiteLink}
            </Text>
          </View>

          <View style={styles.contactButtonsCol}>
            {Boolean(callablePhone) && (
              <TouchableOpacity
                style={styles.contactDarkBtn}
                onPress={() => Linking.openURL(`tel:${callablePhone}`)}
              >
                <Text style={styles.contactDarkBtnText}>Call Now</Text>
              </TouchableOpacity>
            )}
            {Boolean(whatsappClean) && (
              <TouchableOpacity
                style={styles.contactOutlineBtn}
                onPress={() => Linking.openURL(`https://wa.me/${whatsappClean}`)}
              >
                <Text style={styles.contactOutlineBtnText}>WhatsApp</Text>
              </TouchableOpacity>
            )}
            {Boolean(bd.googleMapsUrl) && (
              <TouchableOpacity
                style={styles.contactOutlineBtn}
                onPress={() => Linking.openURL(bd.googleMapsUrl)}
              >
                <Text style={styles.contactOutlineBtnText}>Get Directions</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Dark Brand Footer */}
        <View style={styles.siteFooter}>
          <Text style={styles.footerBrand}>{brandName}</Text>
          <Text style={styles.footerSub}>
            {profile.subCategory || profile.category || 'Official Digital Website'}
          </Text>
          <View style={styles.footerQuickLinks}>
            <TouchableOpacity onPress={() => scrollToKey('home')}>
              <Text style={styles.footerLink}>Home</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => scrollToKey('about')}>
              <Text style={styles.footerLink}>About</Text>
            </TouchableOpacity>
            {offeringCards.length > 0 && (
              <TouchableOpacity onPress={() => scrollToKey('services')}>
                <Text style={styles.footerLink}>Services</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => scrollToKey('book')}>
              <Text style={styles.footerLink}>Book</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => scrollToKey('contact')}>
              <Text style={styles.footerLink}>Contact</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.footerCopy}>
            © {new Date().getFullYear()} {brandName} • Powered by MyProfile
          </Text>
        </View>
      </ScrollView>

      {/* Floating Bottom-Right Sticky Action Pills (matching reference video) */}
      <View style={styles.floatingActionRail}>
        {callablePhone ? (
          <TouchableOpacity
            style={styles.floatingCallPill}
            onPress={() => Linking.openURL(`tel:${callablePhone}`)}
            activeOpacity={0.85}
          >
            <Text style={styles.floatingCallText}>📞 Call</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.floatingCallPill}
            onPress={() => onStartChat?.(profile.username)}
            activeOpacity={0.85}
          >
            <Text style={styles.floatingCallText}>💬 Chat</Text>
          </TouchableOpacity>
        )}

        {whatsappClean ? (
          <TouchableOpacity
            style={styles.floatingWaPill}
            onPress={() => Linking.openURL(`https://wa.me/${whatsappClean}`)}
            activeOpacity={0.85}
          >
            <Text style={styles.floatingWaText}>💬 WhatsApp</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.floatingWaPill}
            onPress={onSaveContact}
            activeOpacity={0.85}
          >
            <Text style={styles.floatingWaText}>📥 Save Contact</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Quick Navigation Drawer Modal */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <TouchableOpacity
          style={styles.drawerBackdrop}
          activeOpacity={1}
          onPress={() => setMenuOpen(false)}
        >
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>{brandName}</Text>
              <TouchableOpacity onPress={() => setMenuOpen(false)}>
                <Text style={styles.drawerClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {[
              { label: '🏠 Home', key: 'home' },
              { label: '📖 About', key: 'about' },
              offeringCards.length > 0 ? { label: '💼 Services & Offerings', key: 'services' } : null,
              { label: '👤 Meet Owner', key: 'owner' },
              galleryImages.length > 0 || reels.length > 0 ? { label: '🖼️ Gallery & Reels', key: 'gallery' } : null,
              { label: '⭐ Reviews', key: 'reviews' },
              { label: '📅 Book Appointment', key: 'book' },
              { label: '📍 Contact & Location', key: 'contact' },
            ]
              .filter(Boolean)
              .map((nav) => (
                <TouchableOpacity
                  key={nav.key}
                  style={styles.drawerNavItem}
                  onPress={() => scrollToKey(nav.key)}
                >
                  <Text style={styles.drawerNavText}>{nav.label}</Text>
                </TouchableOpacity>
              ))}

            <View style={styles.drawerDivider} />

            <View style={styles.drawerQuickRow}>
              {!isOwner && onToggleFollow && (
                <TouchableOpacity style={styles.drawerActionBtn} onPress={() => { setMenuOpen(false); onToggleFollow(); }}>
                  <Text style={styles.drawerActionText}>
                    {isFollowing ? '✓ Following' : '+ Follow'}
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.drawerActionBtn} onPress={() => { setMenuOpen(false); onShare?.(); }}>
                <Text style={styles.drawerActionText}>🔗 Share</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.drawerActionBtn} onPress={() => { setMenuOpen(false); onOpenQr?.(); }}>
                <Text style={styles.drawerActionText}>📱 QR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  brandLogo: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#0f766e',
  },
  brandTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  brandSub: {
    fontSize: 11,
    color: '#64748b',
  },
  navRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backChipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  backChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  menuBtnText: {
    fontSize: 16,
    color: '#0f172a',
    fontWeight: '700',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 96,
  },
  heroSection: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 22,
  },
  eyebrowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#f0fdfa',
    borderWidth: 1,
    borderColor: '#99f6e4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    gap: 6,
    marginBottom: 14,
  },
  eyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#0d9488',
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f766e',
  },
  heroHeadline: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0f172a',
    lineHeight: 34,
    marginBottom: 10,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
    marginBottom: 18,
  },
  primaryCtaBtn: {
    backgroundColor: '#115e59',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryCtaText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  secondaryCtaBtn: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 14,
  },
  secondaryCtaText: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '700',
  },
  addressLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 18,
  },
  addressIcon: {
    fontSize: 13,
  },
  addressText: {
    flex: 1,
    fontSize: 12,
    color: '#64748b',
  },
  heroImageCard: {
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#e2e8f0',
    position: 'relative',
    height: 230,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  floatingIdentityCard: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  floatingShieldBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#ccfbf1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingShieldText: {
    fontSize: 16,
  },
  floatingName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  floatingRole: {
    fontSize: 11,
    color: '#475569',
    marginTop: 1,
  },
  highlightsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    paddingVertical: 16,
    gap: 10,
    backgroundColor: '#f1f5f9',
  },
  highlightCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  highlightIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#f0fdfa',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  highlightIcon: {
    fontSize: 16,
  },
  highlightTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 2,
  },
  highlightSub: {
    fontSize: 11,
    color: '#64748b',
  },
  sectionBlock: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 18,
    paddingVertical: 22,
    marginTop: 10,
  },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#0d9488',
    marginBottom: 6,
  },
  sectionHeading: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 10,
  },
  sectionBody: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
    marginBottom: 14,
  },
  checklistWrap: {
    gap: 8,
  },
  checklistPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#115e59',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  checklistText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  cardsStack: {
    gap: 12,
  },
  serviceCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  serviceCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  serviceIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#ccfbf1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceIcon: {
    fontSize: 18,
  },
  priceBadge: {
    backgroundColor: '#0f766e',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  priceBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },
  serviceDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 19,
    marginBottom: 10,
  },
  enquireLink: {
    alignSelf: 'flex-start',
  },
  enquireLinkText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f766e',
  },
  meetOwnerSection: {
    backgroundColor: '#115e59',
    paddingHorizontal: 18,
    paddingVertical: 26,
    marginTop: 10,
  },
  meetPortraitWrap: {
    borderRadius: 20,
    overflow: 'hidden',
    height: 240,
    backgroundColor: '#0f766e',
    marginBottom: 16,
  },
  meetPortrait: {
    width: '100%',
    height: '100%',
  },
  meetPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  meetPillText: {
    color: '#ccfbf1',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  meetName: {
    fontSize: 24,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 4,
  },
  meetRole: {
    fontSize: 13,
    color: '#99f6e4',
    fontWeight: '700',
    marginBottom: 10,
  },
  meetBio: {
    fontSize: 14,
    color: '#f0fdfa',
    lineHeight: 21,
    marginBottom: 18,
  },
  meetPrimaryBtn: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 10,
  },
  meetPrimaryBtnText: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '800',
  },
  meetSecondaryBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  meetSecondaryBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  galleryCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: '#0f172a',
    position: 'relative',
    height: 190,
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
  galleryCaptionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  galleryCaptionText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  reelsStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 6,
  },
  reelMiniCard: {
    width: '48%',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
    height: 170,
    position: 'relative',
  },
  reelMiniImage: {
    width: '100%',
    height: '100%',
    opacity: 0.85,
  },
  reelPlayBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(16, 185, 129, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reelPlayIcon: {
    color: '#020617',
    fontSize: 11,
    fontWeight: '900',
  },
  reelMiniCaption: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  reviewCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  reviewStars: {
    color: '#f59e0b',
    fontSize: 14,
    marginBottom: 6,
  },
  reviewQuote: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 20,
    marginBottom: 10,
  },
  reviewAuthor: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  reviewRole: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  bookingFormCard: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 18,
    paddingVertical: 22,
    marginTop: 10,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 5,
    marginTop: 8,
  },
  formInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#0f172a',
  },
  submitBookBtn: {
    backgroundColor: '#115e59',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  submitBookBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  contactCard: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 18,
    paddingVertical: 22,
    marginTop: 10,
  },
  contactInfoRow: {
    marginBottom: 12,
  },
  contactInfoLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 0.8,
  },
  contactInfoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginTop: 2,
  },
  contactButtonsCol: {
    gap: 10,
    marginTop: 8,
  },
  contactDarkBtn: {
    backgroundColor: '#115e59',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  contactDarkBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  contactOutlineBtn: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  contactOutlineBtnText: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '700',
  },
  siteFooter: {
    backgroundColor: '#115e59',
    paddingHorizontal: 18,
    paddingVertical: 24,
    marginTop: 10,
  },
  footerBrand: {
    fontSize: 18,
    fontWeight: '900',
    color: '#ffffff',
  },
  footerSub: {
    fontSize: 12,
    color: '#99f6e4',
    marginTop: 2,
    marginBottom: 14,
  },
  footerQuickLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 14,
  },
  footerLink: {
    color: '#f0fdfa',
    fontSize: 12,
    fontWeight: '700',
  },
  footerCopy: {
    color: '#99f6e4',
    fontSize: 11,
  },
  floatingActionRail: {
    position: 'absolute',
    right: 16,
    bottom: 18,
    gap: 8,
    alignItems: 'flex-end',
  },
  floatingCallPill: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  floatingCallText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  floatingWaPill: {
    backgroundColor: '#10b981',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  floatingWaText: {
    color: '#020617',
    fontSize: 12,
    fontWeight: '800',
  },
  drawerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 56,
    paddingRight: 14,
  },
  drawerCard: {
    width: 260,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  drawerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
  },
  drawerClose: {
    fontSize: 15,
    color: '#64748b',
    fontWeight: 'bold',
  },
  drawerNavItem: {
    paddingVertical: 9,
  },
  drawerNavText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  drawerDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 10,
  },
  drawerQuickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  drawerActionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  drawerActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
  },
});
