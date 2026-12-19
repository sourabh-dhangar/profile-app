import React, { useState, useRef, useMemo } from 'react';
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
import { THEME_ACCENTS, useAppTheme } from '../theme';
import { normalizeMediaUrl } from '../utils/media';

const APPOINTMENT_CATEGORIES = [
  'Doctor & Clinic',
  'Salon & Beauty',
  'Fitness & Health',
  'Restaurant & Food',
  'Real Estate',
  'Automobile & Garage',
];

const APPOINTMENT_TYPES = [
  'ServiceProvider',
  'SmallBusiness',
  'StoreOwner',
  'Businessman',
];

const SOCIAL_META = {
  github: { label: 'GitHub', icon: '🐙' },
  linkedin: { label: 'LinkedIn', icon: '💼' },
  twitter: { label: 'Twitter / X', icon: '🐦' },
  instagram: { label: 'Instagram', icon: '📸' },
  youtube: { label: 'YouTube', icon: '▶️' },
  facebook: { label: 'Facebook', icon: '📘' },
  website: { label: 'Website', icon: '🌐' },
};

function buildFactualHighlights(profile, sectionsCount, reelsCount) {
  const items = [];
  const categoryLabel =
    profile.customCategory || profile.category || profile.profileType;
  if (categoryLabel) {
    items.push({
      icon: '🏷️',
      title: categoryLabel,
      subtitle: profile.subCategory || profile.profileType || 'Category',
    });
  }
  if (profile.city || profile.businessDetails?.timing) {
    items.push({
      icon: '📍',
      title: profile.city || 'Location',
      subtitle: profile.businessDetails?.timing || 'Active Profile',
    });
  }
  if (sectionsCount > 0) {
    items.push({
      icon: '📑',
      title: `${sectionsCount} ${sectionsCount === 1 ? 'Module' : 'Modules'}`,
      subtitle: 'Portfolio & Details',
    });
  }
  if (reelsCount > 0) {
    items.push({
      icon: '🎬',
      title: `${reelsCount} ${reelsCount === 1 ? 'Reel' : 'Reels'}`,
      subtitle: 'Video Showcase',
    });
  } else if (typeof profile.followersCount === 'number' && profile.followersCount > 0) {
    items.push({
      icon: '👥',
      title: `${profile.followersCount} Followers`,
      subtitle: 'Community Reach',
    });
  }
  return items.slice(0, 4);
}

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
  onEditProfile,
  onShowToast,
}) {
  const { isLight, colors: appColors } = useAppTheme();
  const styles = useMemo(() => createStyles(appColors, isLight), [appColors, isLight]);
  const scrollRef = useRef(null);
  const [sectionOffsets, setSectionOffsets] = useState({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightboxState, setLightboxState] = useState({
    visible: false,
    images: [],
    index: 0,
    title: '',
  });

  const baseTheme = THEME_ACCENTS[profile.theme] || THEME_ACCENTS.default;
  const theme = useMemo(
    () => (isLight ? { ...baseTheme, text: baseTheme.lightText || baseTheme.primary } : baseTheme),
    [baseTheme, isLight]
  );
  const bd = profile.businessDetails || {};
  const cd = profile.contactDetails || {};

  const isAppointmentProfile =
    Boolean(bd.bookingUrl) ||
    APPOINTMENT_CATEGORIES.includes(profile.category) ||
    APPOINTMENT_TYPES.includes(profile.profileType);

  // Inline inquiry / appointment form state
  const [bookName, setBookName] = useState(
    currentUser?.profile?.name || currentUser?.user?.name || ''
  );
  const [bookEmail, setBookEmail] = useState(
    currentUser?.profile?.contactDetails?.email || currentUser?.user?.email || ''
  );
  const [bookPhone, setBookPhone] = useState(
    currentUser?.profile?.contactDetails?.phone || currentUser?.user?.mobile || ''
  );
  const [bookDate, setBookDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [bookService, setBookService] = useState('');
  const [bookMessage, setBookMessage] = useState('');
  const [submittingBook, setSubmittingBook] = useState(false);
  const [bookSentSuccess, setBookSentSuccess] = useState(false);

  const brandName = bd.businessName || profile.name || 'Digital Profile';
  const categoryDisplay =
    profile.customCategory || profile.category || profile.profileType || '';
  const heroHeadline =
    bd.heroHeadline || bd.businessName || profile.name || 'Digital Profile';
  const heroSubtitle = bd.tagline || profile.bio || '';

  const avatarUri = normalizeMediaUrl(
    profile.photoUrl ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(
        profile.name || 'U'
      )}&background=0f172a&color=10b981&size=256`,
    'image'
  );
  const coverUri = bd.coverPhotoUrl
    ? normalizeMediaUrl(bd.coverPhotoUrl, 'image')
    : profile.photoUrl
    ? normalizeMediaUrl(profile.photoUrl, 'image')
    : '';

  const callablePhone = cd.showPhone && cd.phone ? String(cd.phone).trim() : '';
  const whatsappRaw =
    bd.whatsappNumber || (cd.showWhatsapp && cd.whatsapp ? cd.whatsapp : '');
  const whatsappClean = whatsappRaw
    ? String(whatsappRaw).replace(/[^0-9]/g, '')
    : '';
  const publicEmail = cd.showEmail && cd.email ? String(cd.email).trim() : '';
  const socialLinks = Array.isArray(profile.socialLinks)
    ? profile.socialLinks.filter((s) => s && s.url && s.url.trim())
    : [];
  const websiteLink =
    socialLinks.find((s) => s.platform === 'website')?.url ||
    `https://myprofile-official-web.vercel.app/p/${profile.username}`;

  const customHighlights = Array.isArray(bd.highlights)
    ? bd.highlights.filter((h) => h && (h.title?.trim() || h.subtitle?.trim())).slice(0, 4)
    : [];
  const highlights =
    customHighlights.length > 0
      ? customHighlights
      : buildFactualHighlights(profile, sections.length, reels.length);

  const galleryImages = Array.isArray(bd.galleryImages)
    ? bd.galleryImages.filter((g) => g && g.url && g.url.trim())
    : [];

  const testimonials = Array.isArray(profile.testimonials)
    ? profile.testimonials
    : [];

  const scrollToKey = (key) => {
    setMenuOpen(false);
    const y = sectionOffsets[key];
    if (typeof y === 'number' && scrollRef.current) {
      scrollRef.current.scrollTo({ y: Math.max(0, y - 12), animated: true });
    }
  };

  const handleEnquireItem = (title) => {
    setBookService(title);
    setBookMessage(
      `Hi ${profile.name || brandName}, I would like to enquire about "${title}".`
    );
    scrollToKey('book');
  };

  const handleOpenUrl = (rawUrl) => {
    if (!rawUrl) return;
    const normalized = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
    Linking.openURL(normalized).catch(() => {
      onShowToast?.('Could not open external link', 'error');
    });
  };

  const handleInlineBookSubmit = async () => {
    if (!bookName.trim()) {
      onShowToast?.('Please enter your full name', 'error');
      return;
    }
    if (!bookEmail.trim() || !/^\S+@\S+\.\S+$/.test(bookEmail.trim())) {
      onShowToast?.('Please enter a valid email address', 'error');
      return;
    }
    if (!bookMessage.trim() && !bookService.trim()) {
      onShowToast?.('Please enter a message or topic', 'error');
      return;
    }

    setSubmittingBook(true);
    try {
      const subject = bookService.trim()
        ? isAppointmentProfile
          ? `Booking: ${bookService.trim()} (${bookDate})`
          : `Inquiry: ${bookService.trim()}`
        : isAppointmentProfile
        ? `Appointment Request (${bookDate})`
        : `Direct Inquiry`;
      const parts = [bookMessage.trim() || `Interested in ${bookService.trim() || 'connecting'}.`];
      if (isAppointmentProfile && bookDate.trim()) {
        parts.push(`Preferred Date: ${bookDate.trim()}`);
      }
      if (bookPhone.trim()) {
        parts.push(`Phone: ${bookPhone.trim()}`);
      }
      const fullMessage = parts.join('\n');

      if (onSendInquiry) {
        const res = await onSendInquiry(profile.username, {
          senderName: bookName.trim(),
          senderEmail: bookEmail.trim(),
          senderPhone: bookPhone.trim(),
          subject,
          message: fullMessage,
        });
        if (res && res.success) {
          setBookMessage('');
          setBookService('');
          setBookSentSuccess(true);
        }
      } else if (whatsappClean) {
        const waText = encodeURIComponent(
          `Hi ${brandName}, my name is ${bookName.trim()} (${bookEmail.trim()}). ${fullMessage}`
        );
        Linking.openURL(`https://wa.me/${whatsappClean}?text=${waText}`);
      }
    } finally {
      setSubmittingBook(false);
    }
  };

  const renderSectionText = (text) =>
    text ? <Text style={[styles.sectionBody, { marginBottom: 12 }]}>{text}</Text> : null;

  const renderSectionContent = (sec) => {
    const items = Array.isArray(sec.content?.items) ? sec.content.items : [];
    const text = sec.content?.text;

    if (
      ['services', 'products', 'rate_card', 'menu'].includes(sec.type) &&
      items.length > 0
    ) {
      return (
        <View>
          {renderSectionText(text)}
          <View style={styles.cardsStack}>
          {items.map((item, idx) => {
            const title =
              typeof item === 'object' && item !== null
                ? item.title || item.name || 'Offering'
                : String(item).split('|')[0]?.trim() || String(item);
            const price =
              typeof item === 'object' && item !== null
                ? item.price || item.rate || item.cost || ''
                : String(item).split('|')[1]?.trim() || '';
            const description =
              typeof item === 'object' && item !== null
                ? item.description || item.desc || ''
                : String(item).split('|')[2]?.trim() || '';

            return (
              <View
                key={idx}
                style={[styles.serviceCard, { borderLeftColor: theme.primary }]}
              >
                <View style={styles.serviceCardTop}>
                  <View style={styles.serviceTitleWrap}>
                    <Text style={styles.serviceTitle}>{title}</Text>
                  </View>
                  {Boolean(price) && (
                    <View
                      style={[
                        styles.priceBadge,
                        {
                          backgroundColor: theme.badgeBg,
                          borderColor: theme.badgeBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.priceBadgeText, { color: theme.text }]}
                        numberOfLines={1}
                      >
                        {price}
                      </Text>
                    </View>
                  )}
                </View>
                {Boolean(description) && (
                  <Text style={styles.serviceDesc}>{description}</Text>
                )}
                <TouchableOpacity
                  style={styles.enquireLink}
                  onPress={() => handleEnquireItem(title)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.enquireLinkText, { color: theme.text }]}>
                    Enquire Now →
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
          </View>
        </View>
      );
    }

    if (sec.type === 'portfolio' && items.length > 0) {
      return (
        <View>
          {renderSectionText(text)}
          <View style={styles.cardsStack}>
          {items.map((proj, idx) => {
            const title =
              typeof proj === 'object' && proj !== null
                ? proj.title || proj.name || 'Project'
                : String(proj);
            const desc =
              typeof proj === 'object' && proj !== null
                ? proj.description || proj.desc || ''
                : '';
            const link =
              typeof proj === 'object' && proj !== null
                ? proj.link || proj.url || ''
                : '';
            return (
              <View
                key={idx}
                style={[styles.serviceCard, { borderLeftColor: theme.primary }]}
              >
                <Text style={styles.serviceTitle}>{title}</Text>
                {Boolean(desc) && <Text style={styles.serviceDesc}>{desc}</Text>}
                <View style={styles.cardFooterRow}>
                  {Boolean(link) && (
                    <TouchableOpacity
                      style={[
                        styles.inlineChipBtn,
                        {
                          backgroundColor: theme.badgeBg,
                          borderColor: theme.badgeBorder,
                        },
                      ]}
                      onPress={() => handleOpenUrl(link)}
                    >
                      <Text style={[styles.inlineChipBtnText, { color: theme.text }]}>
                        Open Project ↗
                      </Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={styles.enquireLink}
                    onPress={() => handleEnquireItem(title)}
                  >
                    <Text style={[styles.enquireLinkText, { color: theme.text }]}>
                      Ask About This →
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
          </View>
        </View>
      );
    }

    if (sec.type === 'faq' && items.length > 0) {
      return (
        <View>
          {renderSectionText(text)}
          <View style={styles.cardsStack}>
            {items.map((faqItem, idx) => {
              const q =
                typeof faqItem === 'object' && faqItem !== null
                  ? faqItem.question || faqItem.title || ''
                  : String(faqItem);
              const a =
                typeof faqItem === 'object' && faqItem !== null
                  ? faqItem.answer || faqItem.description || ''
                  : '';
              return (
                <View
                  key={idx}
                  style={[styles.serviceCard, { borderLeftColor: theme.primary }]}
                >
                  <Text style={styles.serviceTitle}>{q}</Text>
                  {Boolean(a) && <Text style={styles.serviceDesc}>{a}</Text>}
                </View>
              );
            })}
          </View>
        </View>
      );
    }

    if (
      items.length > 0 &&
      typeof items[0] === 'object' &&
      items[0] !== null
    ) {
      return (
        <View>
          {renderSectionText(text)}
          <View style={styles.cardsStack}>
          {items.map((item, idx) => {
            const title =
              item.role || item.title || item.degree || item.name || '';
            const meta = [
              item.company || item.institution || item.school,
              item.period || item.year,
            ]
              .filter(Boolean)
              .join(' • ');
            const desc = item.description || item.details || item.desc || '';
            return (
              <View
                key={idx}
                style={[styles.serviceCard, { borderLeftColor: theme.primary }]}
              >
                {Boolean(title) && <Text style={styles.serviceTitle}>{title}</Text>}
                {Boolean(meta) && (
                  <Text style={[styles.metaAccentText, { color: theme.text }]}>
                    {meta}
                  </Text>
                )}
                {Boolean(desc) && <Text style={styles.serviceDesc}>{desc}</Text>}
              </View>
            );
          })}
          </View>
        </View>
      );
    }

    if (items.length > 0) {
      return (
        <View>
          {renderSectionText(text)}
          <View style={styles.checklistWrap}>
          {items.map((item, idx) => {
            const label =
              typeof item === 'object' && item !== null
                ? item.name || item.title || item.role || ''
                : String(item);
            const vouches =
              typeof item === 'object' && item !== null ? item.vouches || 0 : 0;
            if (!label) return null;
            return (
              <View key={idx} style={styles.checklistPill}>
                <View
                  style={[
                    styles.checkCircle,
                    { backgroundColor: theme.badgeBg, borderColor: theme.badgeBorder },
                  ]}
                >
                  <Text style={[styles.checkMark, { color: theme.text }]}>✓</Text>
                </View>
                <Text style={styles.checklistText}>{label}</Text>
                {vouches > 0 && (
                  <Text style={styles.vouchCountText}>⭐ {vouches}</Text>
                )}
              </View>
            );
          })}
          </View>
        </View>
      );
    }

    if (text) {
      return <Text style={styles.sectionBody}>{text}</Text>;
    }

    return null;
  };

  return (
    <View style={styles.root}>
      {/* Sticky Mini-Website Top Navigation Bar */}
      <View style={[styles.topNav, { borderBottomColor: theme.badgeBorder }]}>
        <View style={styles.brandRow}>
          <Image source={{ uri: avatarUri }} style={[styles.brandLogo, { borderColor: theme.primary }]} />
          <View style={styles.brandTextWrap}>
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
            <TouchableOpacity
              style={[
                styles.backChipBtn,
                { backgroundColor: theme.badgeBg, borderColor: theme.badgeBorder },
              ]}
              onPress={onExitWebsitePreview}
              activeOpacity={0.8}
            >
              <Text style={[styles.backChipText, { color: theme.text }]} numberOfLines={1}>
                ✏️ Edit Mode
              </Text>
            </TouchableOpacity>
          ) : (
            onBackToMyProfile && (
              <TouchableOpacity
                style={styles.backChipBtn}
                onPress={onBackToMyProfile}
                activeOpacity={0.8}
              >
                <Text style={styles.backChipText} numberOfLines={1}>
                  ↩ My ID
                </Text>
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
          <View style={[styles.heroGlowOrb, { backgroundColor: theme.glow }]} />

          {Boolean(categoryDisplay || profile.city) && (
            <View
              style={[
                styles.eyebrowPill,
                { backgroundColor: theme.badgeBg, borderColor: theme.badgeBorder },
              ]}
            >
              <View style={[styles.eyebrowDot, { backgroundColor: theme.primary }]} />
              <Text style={[styles.eyebrowText, { color: theme.text }]} numberOfLines={1}>
                {[categoryDisplay, profile.city].filter(Boolean).join(' • ')}
              </Text>
            </View>
          )}

          <Text style={styles.heroHeadline}>{heroHeadline}</Text>

          {heroSubtitle ? (
            <Text style={styles.heroSubtitle}>{heroSubtitle}</Text>
          ) : isOwner ? (
            <TouchableOpacity onPress={onEditProfile || onExitWebsitePreview} activeOpacity={0.75}>
              <Text style={[styles.ownerHintLink, { color: theme.text }]}>
                + Add your bio or tagline in Edit ID to display it here
              </Text>
            </TouchableOpacity>
          ) : null}

          {/* Primary & Secondary CTAs */}
          <TouchableOpacity
            style={[styles.primaryCtaBtn, { backgroundColor: theme.primary }]}
            onPress={() => scrollToKey('book')}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryCtaText}>
              {isAppointmentProfile ? '📅  Book an Appointment' : '💼  Send Direct Inquiry'}
            </Text>
          </TouchableOpacity>

          <View style={styles.heroSecondaryRow}>
            {callablePhone ? (
              <TouchableOpacity
                style={styles.secondaryCtaBtn}
                onPress={() => Linking.openURL(`tel:${callablePhone}`)}
                activeOpacity={0.85}
              >
                <Text style={styles.secondaryCtaText} numberOfLines={1}>
                  📞 Call {callablePhone}
                </Text>
              </TouchableOpacity>
            ) : !isOwner ? (
              <TouchableOpacity
                style={styles.secondaryCtaBtn}
                onPress={() => onStartChat?.(profile.username)}
                activeOpacity={0.85}
              >
                <Text style={styles.secondaryCtaText} numberOfLines={1}>
                  💬 Message @{profile.username}
                </Text>
              </TouchableOpacity>
            ) : null}

            {!isOwner && onToggleFollow && (
              <TouchableOpacity
                style={[
                  styles.secondaryCtaBtn,
                  isFollowing && {
                    borderColor: theme.badgeBorder,
                    backgroundColor: theme.badgeBg,
                  },
                ]}
                onPress={onToggleFollow}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.secondaryCtaText,
                    isFollowing && { color: theme.text },
                  ]}
                  numberOfLines={1}
                >
                  {isFollowing ? '✓ Following' : '+ Follow'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {Boolean(bd.address || profile.city) && (
            <View style={styles.addressLine}>
              <Text style={styles.addressIcon}>📍</Text>
              <Text style={styles.addressText}>
                {bd.address || profile.city}
              </Text>
            </View>
          )}

          {/* Hero Showcase Image Card with Dark Glass Identity Overlay */}
          <View style={[styles.heroImageCard, { borderColor: theme.badgeBorder }]}>
            {coverUri ? (
              <Image source={{ uri: coverUri }} style={styles.heroImage} resizeMode="cover" />
            ) : (
              <View style={[styles.heroCoverFallback, { backgroundColor: appColors.backgroundSecondary }]}>
                <View style={[styles.heroFallbackGlow, { backgroundColor: theme.glow }]} />
                <Text style={styles.heroFallbackInitials}>
                  {(profile.name || 'M').slice(0, 2).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={[styles.floatingIdentityCard, { borderColor: theme.badgeBorder }]}>
              <View style={[styles.floatingShieldBadge, { backgroundColor: theme.badgeBg, borderColor: theme.badgeBorder }]}>
                <Text style={styles.floatingShieldText}>
                  {profile.verifiedBadge === 'top_creator'
                    ? '⭐'
                    : profile.verifiedBadge === 'verified_engineer'
                    ? '⚡'
                    : profile.verifiedBadge === 'featured_artist'
                    ? '🎨'
                    : '🛡️'}
                </Text>
              </View>
              <View style={styles.floatingIdentityTextCol}>
                <Text style={styles.floatingName} numberOfLines={1}>
                  {profile.name}
                </Text>
                <Text style={styles.floatingRole} numberOfLines={2}>
                  {profile.subCategory || profile.profileType || `@${profile.username}`}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* 2. DYNAMIC HIGHLIGHTS GRID */}
        {highlights.length > 0 && (
          <View style={styles.highlightsGrid}>
            {highlights.map((h, idx) => (
              <View key={idx} style={styles.highlightCard}>
                <View
                  style={[
                    styles.highlightIconBox,
                    { backgroundColor: theme.badgeBg, borderColor: theme.badgeBorder },
                  ]}
                >
                  <Text style={styles.highlightIcon}>{h.icon || '✨'}</Text>
                </View>
                <Text style={styles.highlightTitle} numberOfLines={2}>
                  {h.title}
                </Text>
                {Boolean(h.subtitle) && (
                  <Text style={styles.highlightSub} numberOfLines={2}>
                    {h.subtitle}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* 3. ABOUT SECTION (only shown if bio exists or owner) */}
        {Boolean(profile.bio) && (
          <View
            style={styles.sectionBlock}
            onLayout={(e) => {
              const y = e.nativeEvent.layout.y;
              setSectionOffsets((p) => ({ ...p, about: y }));
            }}
          >
            <Text style={[styles.sectionEyebrow, { color: theme.text }]}>
              ABOUT {brandName.toUpperCase()}
            </Text>
            <Text style={styles.sectionHeading}>
              {profile.subCategory || profile.profileType || brandName}
            </Text>
            <Text style={styles.sectionBody}>{profile.bio}</Text>
          </View>
        )}

        {/* 4. ALL DYNAMIC PROFILE SECTIONS (Skills, Experience, Portfolio, Services, etc.) */}
        {sections.length > 0 ? (
          <View
            onLayout={(e) => {
              const y = e.nativeEvent.layout.y;
              setSectionOffsets((p) => ({ ...p, sections: y }));
            }}
          >
            {sections.map((sec, sIdx) => {
              const rendered = renderSectionContent(sec);
              const secImages =
                Array.isArray(sec.content?.images) && sec.content.images.length > 0
                  ? sec.content.images
                  : sec.content?.imageUrl
                  ? [sec.content.imageUrl]
                  : [];
              const secCaptions = Array.isArray(sec.content?.imageCaptions) ? sec.content.imageCaptions : [];
              if (!rendered && secImages.length === 0) return null;
              return (
                <View key={sec._id || sIdx} style={styles.sectionBlock}>
                  <Text style={[styles.sectionEyebrow, { color: theme.text }]}>
                    {(sec.type || 'MODULE').replace('_', ' ').toUpperCase()}
                  </Text>
                  <Text style={styles.sectionHeading}>{sec.title}</Text>
                  {rendered}
                  {secImages.length === 1 && (
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() =>
                        setLightboxState({
                          visible: true,
                          images: secImages,
                          index: 0,
                          title: secCaptions[0] || sec.title || '',
                        })
                      }
                    >
                      <Image
                        source={{ uri: normalizeMediaUrl(secImages[0], 'image') }}
                        style={{
                          width: '100%',
                          height: 210,
                          borderRadius: 16,
                          marginTop: 14,
                          backgroundColor: appColors.backgroundSecondary,
                        }}
                        resizeMode="cover"
                      />
                      {Boolean(secCaptions[0]) && (
                        <Text style={{ color: appColors.textSecondary, fontSize: 12, marginTop: 6, fontWeight: '600' }}>
                          {secCaptions[0]}
                        </Text>
                      )}
                    </TouchableOpacity>
                  )}
                  {secImages.length > 1 && (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={{ marginTop: 14 }}
                      contentContainerStyle={{ gap: 10 }}
                    >
                      {secImages.map((imgUrl, iIdx) => (
                        <TouchableOpacity
                          key={iIdx}
                          activeOpacity={0.9}
                          style={{ width: 220 }}
                          onPress={() =>
                            setLightboxState({
                              visible: true,
                              images: secImages,
                              index: iIdx,
                              title: secCaptions[iIdx] || sec.title || '',
                            })
                          }
                        >
                          <Image
                            source={{ uri: normalizeMediaUrl(imgUrl, 'image') }}
                            style={{
                              width: 220,
                              height: 165,
                              borderRadius: 14,
                              backgroundColor: appColors.backgroundSecondary,
                            }}
                            resizeMode="cover"
                          />
                          {Boolean(secCaptions[iIdx]) && (
                            <Text
                              style={{ color: appColors.textSecondary, fontSize: 11, marginTop: 5, fontWeight: '600' }}
                              numberOfLines={2}
                            >
                              {secCaptions[iIdx]}
                            </Text>
                          )}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
              );
            })}
          </View>
        ) : isOwner ? (
          <View style={styles.sectionBlock}>
            <Text style={[styles.sectionEyebrow, { color: theme.text }]}>PORTFOLIO & MODULES</Text>
            <Text style={styles.sectionBody}>
              No sections added yet. Switch to Edit Mode and tap "+ Add Section" to showcase your skills, experience, projects, or services here.
            </Text>
          </View>
        ) : null}

        {/* 5. DARK THEME PROFILE / OWNER CARD */}
        <View
          style={[styles.meetOwnerSection, { borderColor: theme.badgeBorder }]}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((p) => ({ ...p, owner: y }));
          }}
        >
          <View style={styles.meetPortraitWrap}>
            <Image source={{ uri: avatarUri }} style={styles.meetPortrait} resizeMode="cover" />
          </View>

          <View
            style={[
              styles.meetPill,
              { backgroundColor: theme.badgeBg, borderColor: theme.badgeBorder },
            ]}
          >
            <Text style={[styles.meetPillText, { color: theme.text }]} numberOfLines={1}>
              {profile.profileType?.toUpperCase() || 'PROFILE'} • @{profile.username}
            </Text>
          </View>

          <Text style={styles.meetName}>{profile.name}</Text>
          {Boolean(profile.subCategory || categoryDisplay) && (
            <Text style={[styles.meetRole, { color: theme.text }]}>
              {profile.subCategory || categoryDisplay}
            </Text>
          )}
          {Boolean(profile.bio) && <Text style={styles.meetBio}>{profile.bio}</Text>}

          <TouchableOpacity
            style={[styles.meetPrimaryBtn, { backgroundColor: theme.primary }]}
            onPress={() => scrollToKey('book')}
            activeOpacity={0.85}
          >
            <Text style={styles.meetPrimaryBtnText} numberOfLines={1}>
              {isAppointmentProfile
                ? `Book with ${profile.name}`
                : `Contact ${profile.name}`}
            </Text>
          </TouchableOpacity>

          {whatsappClean ? (
            <TouchableOpacity
              style={styles.meetSecondaryBtn}
              onPress={() => Linking.openURL(`https://wa.me/${whatsappClean}`)}
              activeOpacity={0.85}
            >
              <Text style={styles.meetSecondaryBtnText}>Chat on WhatsApp</Text>
            </TouchableOpacity>
          ) : !isOwner ? (
            <TouchableOpacity
              style={styles.meetSecondaryBtn}
              onPress={() => onStartChat?.(profile.username)}
              activeOpacity={0.85}
            >
              <Text style={styles.meetSecondaryBtnText}>Direct Message in App</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* 6. GALLERY & REELS SHOWCASE */}
        {(galleryImages.length > 0 || reels.length > 0) && (
          <View
            style={styles.sectionBlock}
            onLayout={(e) => {
              const y = e.nativeEvent.layout.y;
              setSectionOffsets((p) => ({ ...p, gallery: y }));
            }}
          >
            <Text style={[styles.sectionEyebrow, { color: theme.text }]}>
              SHOWCASE & MEDIA
            </Text>
            <Text style={styles.sectionHeading}>Gallery & Reels</Text>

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
                          reel.thumbnailUrl || reel.mediaUrl || coverUri || avatarUri,
                          'thumbnail'
                        ),
                      }}
                      style={styles.reelMiniImage}
                      resizeMode="cover"
                    />
                    <View style={styles.reelMiniOverlay} />
                    <View
                      style={[styles.reelPlayBadge, { backgroundColor: theme.primary }]}
                    >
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

        {/* 7. GENUINE CLIENT REVIEWS (No Fake Testimonials) */}
        {(testimonials.length > 0 || isOwner) && (
          <View
            style={styles.sectionBlock}
            onLayout={(e) => {
              const y = e.nativeEvent.layout.y;
              setSectionOffsets((p) => ({ ...p, reviews: y }));
            }}
          >
            <Text style={[styles.sectionEyebrow, { color: theme.text }]}>
              CLIENT FEEDBACK
            </Text>
            <Text style={styles.sectionHeading}>Reviews & Testimonials</Text>

            {testimonials.length === 0 ? (
              <View style={styles.emptyReviewBox}>
                <Text style={styles.emptyReviewText}>
                  No client reviews yet. Verified reviews submitted on your public web page will appear here automatically.
                </Text>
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
        )}

        {/* 8. INLINE INQUIRY / APPOINTMENT FORM */}
        <View
          style={styles.bookingFormCard}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((p) => ({ ...p, book: y }));
          }}
        >
          <Text style={[styles.sectionEyebrow, { color: theme.text }]}>
            {isAppointmentProfile ? 'QUICK SCHEDULING' : 'DIRECT PROPOSAL & CONTACT'}
          </Text>
          <Text style={styles.sectionHeading}>
            {isAppointmentProfile ? 'Book Your Appointment' : `Message ${brandName}`}
          </Text>
          <Text style={styles.sectionBody}>
            {isAppointmentProfile
              ? `Fill in your details below to send an appointment or callback request to ${brandName}.`
              : `Send a direct inquiry or collaboration message to ${brandName}.`}
          </Text>

          <Text style={styles.inputLabel}>Full Name *</Text>
          <TextInput
            style={styles.formInput}
            value={bookName}
            onChangeText={setBookName}
            placeholder="Enter your full name"
            placeholderTextColor={appColors.textMuted}
          />

          <Text style={styles.inputLabel}>Email Address *</Text>
          <TextInput
            style={styles.formInput}
            value={bookEmail}
            onChangeText={setBookEmail}
            placeholder="you@example.com"
            placeholderTextColor={appColors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.inputLabel}>Mobile Number</Text>
          <TextInput
            style={styles.formInput}
            value={bookPhone}
            onChangeText={(t) => setBookPhone(t.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-digit mobile (e.g. 9876543210)"
            placeholderTextColor={appColors.textMuted}
            keyboardType="phone-pad"
            maxLength={10}
          />

          {isAppointmentProfile && (
            <>
              <Text style={styles.inputLabel}>Preferred Date</Text>
              <TextInput
                style={styles.formInput}
                value={bookDate}
                onChangeText={setBookDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={appColors.textMuted}
              />
            </>
          )}

          <Text style={styles.inputLabel}>
            {isAppointmentProfile ? 'Service / Reason' : 'Subject / Topic'}
          </Text>
          <TextInput
            style={styles.formInput}
            value={bookService}
            onChangeText={setBookService}
            placeholder={
              isAppointmentProfile
                ? 'e.g. Consultation, Quote, Demo'
                : 'e.g. Project Inquiry, Job Opportunity'
            }
            placeholderTextColor={appColors.textMuted}
          />

          <Text style={styles.inputLabel}>Message *</Text>
          <TextInput
            style={[styles.formInput, { height: 84, textAlignVertical: 'top' }]}
            value={bookMessage}
            onChangeText={setBookMessage}
            placeholder={`Write your message for ${profile.name || brandName}...`}
            placeholderTextColor={appColors.textMuted}
            multiline
          />

          <TouchableOpacity
            style={[styles.submitBookBtn, { backgroundColor: theme.primary }]}
            onPress={handleInlineBookSubmit}
            disabled={submittingBook}
            activeOpacity={0.85}
          >
            {submittingBook ? (
              <ActivityIndicator size="small" color="#020617" />
            ) : (
              <Text style={styles.submitBookBtnText}>
                {isAppointmentProfile ? 'Request Appointment →' : 'Send Inquiry →'}
              </Text>
            )}
          </TouchableOpacity>

          {Boolean(onStartChat) && (
            <TouchableOpacity
              style={styles.inlineChatDirectBtn}
              onPress={() => onStartChat(profile.username)}
              activeOpacity={0.85}
            >
              <Text style={styles.inlineChatDirectText}>
                {bookSentSuccess
                  ? `✓ Inquiry Sent! 💬 Chat Now with ${brandName} →`
                  : `💬 Chat Directly with ${brandName}`}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 9. CONTACT, TRUST BADGES, SOCIAL LINKS & FOOTER */}
        <View
          style={styles.contactCard}
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setSectionOffsets((p) => ({ ...p, contact: y }));
          }}
        >
          <Text style={[styles.sectionEyebrow, { color: theme.text }]}>
            GET IN TOUCH
          </Text>
          <Text style={styles.sectionHeading}>Connect With {brandName}</Text>

          {Boolean(bd.timing) && (
            <View style={styles.contactInfoRow}>
              <Text style={styles.contactInfoLabel}>TIMING / HOURS</Text>
              <Text style={styles.contactInfoValue}>{bd.timing}</Text>
            </View>
          )}

          {Boolean(bd.address || profile.city) && (
            <View style={styles.contactInfoRow}>
              <Text style={styles.contactInfoLabel}>LOCATION</Text>
              <Text style={styles.contactInfoValue}>{bd.address || profile.city}</Text>
            </View>
          )}

          {Boolean(callablePhone) && (
            <View style={styles.contactInfoRow}>
              <Text style={styles.contactInfoLabel}>PHONE</Text>
              <Text style={styles.contactInfoValue}>{callablePhone}</Text>
            </View>
          )}

          {Boolean(publicEmail) && (
            <View style={styles.contactInfoRow}>
              <Text style={styles.contactInfoLabel}>EMAIL</Text>
              <Text style={styles.contactInfoValue}>{publicEmail}</Text>
            </View>
          )}

          <View style={styles.contactInfoRow}>
            <Text style={styles.contactInfoLabel}>WEBSITE</Text>
            <TouchableOpacity onPress={() => handleOpenUrl(websiteLink)} activeOpacity={0.75}>
              <Text style={[styles.contactInfoValue, { color: theme.text }]}>
                {websiteLink}
              </Text>
            </TouchableOpacity>
          </View>

          {(bd.upiId || bd.gstNumber) && (
            <View style={styles.trustBadgesRow}>
              {Boolean(bd.upiId) && (
                <View style={styles.trustBadge}>
                  <Text style={styles.trustBadgeText}>⚡ UPI: {bd.upiId}</Text>
                </View>
              )}
              {Boolean(bd.gstNumber) && (
                <View style={styles.trustBadge}>
                  <Text style={styles.trustBadgeText}>🛡️ GST: {bd.gstNumber}</Text>
                </View>
              )}
            </View>
          )}

          {socialLinks.length > 0 && (
            <View style={styles.socialRow}>
              {socialLinks.map((s, idx) => {
                const meta = SOCIAL_META[s.platform] || {
                  label: s.platform || 'Link',
                  icon: '🌐',
                };
                return (
                  <TouchableOpacity
                    key={idx}
                    style={styles.socialBtn}
                    onPress={() => handleOpenUrl(s.url)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.socialBtnText}>
                      {meta.icon} {meta.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <View style={styles.contactButtonsCol}>
            {Boolean(callablePhone) && (
              <TouchableOpacity
                style={[styles.contactDarkBtn, { backgroundColor: theme.primary }]}
                onPress={() => Linking.openURL(`tel:${callablePhone}`)}
              >
                <Text style={styles.contactDarkBtnText}>📞 Call Now</Text>
              </TouchableOpacity>
            )}
            {Boolean(whatsappClean) && (
              <TouchableOpacity
                style={styles.contactOutlineBtn}
                onPress={() => Linking.openURL(`https://wa.me/${whatsappClean}`)}
              >
                <Text style={styles.contactOutlineBtnText}>💬 WhatsApp</Text>
              </TouchableOpacity>
            )}
            {Boolean(bd.bookingUrl) && (
              <TouchableOpacity
                style={styles.contactOutlineBtn}
                onPress={() => handleOpenUrl(bd.bookingUrl)}
              >
                <Text style={styles.contactOutlineBtnText}>📅 Open Booking Link</Text>
              </TouchableOpacity>
            )}
            {Boolean(bd.googleMapsUrl) && (
              <TouchableOpacity
                style={styles.contactOutlineBtn}
                onPress={() => handleOpenUrl(bd.googleMapsUrl)}
              >
                <Text style={styles.contactOutlineBtnText}>🗺️ Get Directions</Text>
              </TouchableOpacity>
            )}
            {Boolean(onSaveContact) && (
              <TouchableOpacity
                style={styles.contactOutlineBtn}
                onPress={onSaveContact}
              >
                <Text style={styles.contactOutlineBtnText}>📥 Save Contact (.vcf)</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Dark Brand Footer */}
        <View style={[styles.siteFooter, { borderColor: theme.badgeBorder }]}>
          <Text style={styles.footerBrand}>{brandName}</Text>
          {Boolean(profile.subCategory || categoryDisplay) && (
            <Text style={[styles.footerSub, { color: theme.text }]}>
              {profile.subCategory || categoryDisplay}
            </Text>
          )}
          <View style={styles.footerQuickLinks}>
            <TouchableOpacity onPress={() => scrollToKey('home')}>
              <Text style={styles.footerLink}>Home</Text>
            </TouchableOpacity>
            {Boolean(profile.bio) && (
              <TouchableOpacity onPress={() => scrollToKey('about')}>
                <Text style={styles.footerLink}>About</Text>
              </TouchableOpacity>
            )}
            {sections.length > 0 && (
              <TouchableOpacity onPress={() => scrollToKey('sections')}>
                <Text style={styles.footerLink}>Portfolio</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => scrollToKey('book')}>
              <Text style={styles.footerLink}>
                {isAppointmentProfile ? 'Book' : 'Inquire'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => scrollToKey('contact')}>
              <Text style={styles.footerLink}>Contact</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.footerCopy}>
            © {new Date().getFullYear()} {brandName} • @{profile.username}
          </Text>
        </View>
      </ScrollView>

      {/* Floating Bottom-Right Sticky Action Pills */}
      <View style={styles.floatingActionRail}>
        {callablePhone ? (
          <TouchableOpacity
            style={styles.floatingCallPill}
            onPress={() => Linking.openURL(`tel:${callablePhone}`)}
            activeOpacity={0.85}
          >
            <Text style={styles.floatingCallText}>📞 Call</Text>
          </TouchableOpacity>
        ) : !isOwner ? (
          <TouchableOpacity
            style={styles.floatingCallPill}
            onPress={() => onStartChat?.(profile.username)}
            activeOpacity={0.85}
          >
            <Text style={styles.floatingCallText}>💬 Chat</Text>
          </TouchableOpacity>
        ) : null}

        {whatsappClean ? (
          <TouchableOpacity
            style={[styles.floatingWaPill, { backgroundColor: theme.primary }]}
            onPress={() => Linking.openURL(`https://wa.me/${whatsappClean}`)}
            activeOpacity={0.85}
          >
            <Text style={styles.floatingWaText}>💬 WhatsApp</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.floatingWaPill, { backgroundColor: theme.primary }]}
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
          <View style={[styles.drawerCard, { borderColor: theme.badgeBorder }]}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle} numberOfLines={1}>
                {brandName}
              </Text>
              <TouchableOpacity onPress={() => setMenuOpen(false)} style={styles.drawerCloseBtn}>
                <Text style={styles.drawerClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {[
              { label: '🏠 Home', key: 'home' },
              profile.bio ? { label: '📖 About', key: 'about' } : null,
              sections.length > 0 ? { label: '💼 Portfolio & Modules', key: 'sections' } : null,
              { label: '👤 Profile Card', key: 'owner' },
              galleryImages.length > 0 || reels.length > 0
                ? { label: '🖼️ Gallery & Reels', key: 'gallery' }
                : null,
              testimonials.length > 0 ? { label: '⭐ Reviews', key: 'reviews' } : null,
              {
                label: isAppointmentProfile ? '📅 Book Appointment' : '💼 Send Inquiry',
                key: 'book',
              },
              { label: '📍 Contact & Links', key: 'contact' },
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
                <TouchableOpacity
                  style={[
                    styles.drawerActionBtn,
                    isFollowing && {
                      backgroundColor: theme.badgeBg,
                      borderColor: theme.badgeBorder,
                    },
                  ]}
                  onPress={() => {
                    setMenuOpen(false);
                    onToggleFollow();
                  }}
                >
                  <Text
                    style={[
                      styles.drawerActionText,
                      isFollowing && { color: theme.text },
                    ]}
                  >
                    {isFollowing ? '✓ Following' : '+ Follow'}
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.drawerActionBtn}
                onPress={() => {
                  setMenuOpen(false);
                  onShare?.();
                }}
              >
                <Text style={styles.drawerActionText}>🔗 Share</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.drawerActionBtn}
                onPress={() => {
                  setMenuOpen(false);
                  onOpenQr?.();
                }}
              >
                <Text style={styles.drawerActionText}>📱 QR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Gallery Lightbox Modal */}
      <Modal
        visible={lightboxState.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setLightboxState((s) => ({ ...s, visible: false }))}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(2, 6, 23, 0.96)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 16,
          }}
        >
          <View
            style={{
              position: 'absolute',
              top: 48,
              left: 20,
              right: 20,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 10,
            }}
          >
            <View style={{ flex: 1, marginRight: 12 }}>
              {lightboxState.title ? (
                <Text style={{ color: '#f8fafc', fontSize: 15, fontWeight: '700' }} numberOfLines={1}>
                  {lightboxState.title}
                </Text>
              ) : null}
              <Text style={{ color: '#94a3b8', fontSize: 12 }}>
                {lightboxState.index + 1} / {lightboxState.images.length}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setLightboxState((s) => ({ ...s, visible: false }))}
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: 'rgba(255,255,255,0.12)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>✕</Text>
            </TouchableOpacity>
          </View>

          {lightboxState.images[lightboxState.index] ? (
            <Image
              source={{ uri: normalizeMediaUrl(lightboxState.images[lightboxState.index], 'image') }}
              style={{ width: '100%', height: '70%', borderRadius: 12 }}
              resizeMode="contain"
            />
          ) : null}

          {lightboxState.images.length > 1 && (
            <View
              style={{
                position: 'absolute',
                bottom: 44,
                flexDirection: 'row',
                gap: 20,
                alignItems: 'center',
              }}
            >
              <TouchableOpacity
                onPress={() =>
                  setLightboxState((s) => ({
                    ...s,
                    index: (s.index - 1 + s.images.length) % s.images.length,
                  }))
                }
                style={{
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                }}
              >
                <Text style={{ color: '#f8fafc', fontSize: 14, fontWeight: '700' }}>‹ Prev</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  setLightboxState((s) => ({
                    ...s,
                    index: (s.index + 1) % s.images.length,
                  }))
                }
                style={{
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                }}
              >
                <Text style={{ color: '#f8fafc', fontSize: 14, fontWeight: '700' }}>Next ›</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (COLORS, isLight = false) =>
  StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceSolid,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    gap: 10,
  },
  brandLogo: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1.5,
    backgroundColor: COLORS.surfaceLight,
    flexShrink: 0,
  },
  brandTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  brandTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  brandSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  navRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  backChipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  backChipText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.text,
  },
  menuBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceLight,
  },
  menuBtnText: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '700',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 96,
    gap: 12,
  },
  heroSection: {
    backgroundColor: COLORS.surfaceSolid,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 18,
    overflow: 'hidden',
    position: 'relative',
  },
  heroGlowOrb: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    opacity: 0.55,
  },
  eyebrowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 6,
    marginBottom: 12,
  },
  eyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    flexShrink: 0,
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '800',
    flexShrink: 1,
  },
  heroHeadline: {
    fontSize: 25,
    fontWeight: '900',
    color: COLORS.text,
    lineHeight: 31,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  ownerHintLink: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 14,
  },
  primaryCtaBtn: {
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryCtaText: {
    color: '#020617',
    fontSize: 14,
    fontWeight: '900',
  },
  heroSecondaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  secondaryCtaBtn: {
    flex: 1,
    minWidth: 130,
    backgroundColor: isLight ? COLORS.backgroundSecondary : 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  secondaryCtaText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  addressLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 14,
  },
  addressIcon: {
    fontSize: 13,
  },
  addressText: {
    flex: 1,
    flexShrink: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  heroImageCard: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    position: 'relative',
    height: 210,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroCoverFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroFallbackGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  heroFallbackInitials: {
    fontSize: 48,
    fontWeight: '900',
    color: isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(248, 250, 252, 0.2)',
    letterSpacing: 4,
  },
  floatingIdentityCard: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(3, 7, 18, 0.88)',
    borderWidth: 1,
    borderRadius: 14,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  floatingShieldBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  floatingShieldText: {
    fontSize: 16,
  },
  floatingIdentityTextCol: {
    flex: 1,
    minWidth: 0,
  },
  floatingName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  floatingRole: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  highlightsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  highlightCard: {
    width: '48.5%',
    backgroundColor: COLORS.surfaceSolid,
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    minWidth: 0,
  },
  highlightIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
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
    color: COLORS.text,
    marginBottom: 2,
  },
  highlightSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  sectionBlock: {
    backgroundColor: COLORS.surfaceSolid,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  sectionEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 5,
  },
  sectionHeading: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: 10,
  },
  sectionBody: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 6,
  },
  checklistWrap: {
    gap: 8,
  },
  checklistPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  checkMark: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  checklistText: {
    flex: 1,
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  vouchCountText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#fbbf24',
    flexShrink: 0,
  },
  cardsStack: {
    gap: 10,
  },
  serviceCard: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderLeftWidth: 3,
  },
  serviceCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 6,
  },
  serviceTitleWrap: {
    flex: 1,
    minWidth: 0,
  },
  serviceTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 3,
  },
  metaAccentText: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  priceBadge: {
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    maxWidth: '42%',
    flexShrink: 0,
  },
  priceBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  serviceDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginBottom: 8,
  },
  cardFooterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  inlineChipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  inlineChipBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
  enquireLink: {
    alignSelf: 'flex-start',
  },
  enquireLinkText: {
    fontSize: 12,
    fontWeight: '800',
  },
  meetOwnerSection: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  meetPortraitWrap: {
    borderRadius: 18,
    overflow: 'hidden',
    height: 220,
    backgroundColor: COLORS.surfaceSolid,
    marginBottom: 14,
  },
  meetPortrait: {
    width: '100%',
    height: '100%',
  },
  meetPill: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  meetPillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  meetName: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.text,
    marginBottom: 3,
  },
  meetRole: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  meetBio: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  meetPrimaryBtn: {
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  meetPrimaryBtnText: {
    color: '#020617',
    fontSize: 13,
    fontWeight: '900',
  },
  meetSecondaryBtn: {
    backgroundColor: isLight ? COLORS.surfaceSolid : 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  meetSecondaryBtnText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  galleryCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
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
    backgroundColor: 'rgba(3, 7, 18, 0.82)',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  galleryCaptionText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '700',
  },
  reelsStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    marginTop: 6,
  },
  reelMiniCard: {
    width: '48.5%',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    height: 170,
    position: 'relative',
  },
  reelMiniImage: {
    width: '100%',
    height: '100%',
  },
  reelMiniOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(3, 7, 18, 0.4)',
  },
  reelPlayBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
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
    color: '#f8fafc',
    fontSize: 11,
    fontWeight: '700',
  },
  emptyReviewBox: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  emptyReviewText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  reviewCard: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginBottom: 10,
  },
  reviewStars: {
    color: '#f59e0b',
    fontSize: 14,
    marginBottom: 6,
  },
  reviewQuote: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewAuthor: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  reviewRole: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  bookingFormCard: {
    backgroundColor: COLORS.surfaceSolid,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    marginBottom: 5,
    marginTop: 10,
    letterSpacing: 0.4,
  },
  formInput: {
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.text,
  },
  submitBookBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  submitBookBtnText: {
    color: '#020617',
    fontSize: 14,
    fontWeight: '900',
  },
  inlineChatDirectBtn: {
    marginTop: 10,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineChatDirectText: {
    color: isLight ? '#047857' : '#34d399',
    fontSize: 13,
    fontWeight: '800',
  },
  contactCard: {
    backgroundColor: COLORS.surfaceSolid,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  contactInfoRow: {
    marginBottom: 12,
  },
  contactInfoLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.8,
  },
  contactInfoValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
    flexShrink: 1,
  },
  trustBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  trustBadge: {
    backgroundColor: isLight ? COLORS.backgroundSecondary : 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    maxWidth: '100%',
  },
  trustBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  socialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  socialBtn: {
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  socialBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  contactButtonsCol: {
    gap: 10,
    marginTop: 4,
  },
  contactDarkBtn: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  contactDarkBtnText: {
    color: '#020617',
    fontSize: 13,
    fontWeight: '900',
  },
  contactOutlineBtn: {
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  contactOutlineBtnText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },
  siteFooter: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  footerBrand: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.text,
  },
  footerSub: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 12,
    fontWeight: '600',
  },
  footerQuickLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 12,
  },
  footerLink: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  footerCopy: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  floatingActionRail: {
    position: 'absolute',
    right: 14,
    bottom: 16,
    gap: 8,
    alignItems: 'flex-end',
  },
  floatingCallPill: {
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  floatingCallText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },
  floatingWaPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  floatingWaText: {
    color: '#020617',
    fontSize: 12,
    fontWeight: '900',
  },
  drawerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 7, 18, 0.72)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 56,
    paddingRight: 14,
  },
  drawerCard: {
    width: 265,
    maxWidth: '85%',
    backgroundColor: COLORS.surfaceSolid,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
    gap: 8,
  },
  drawerTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  drawerCloseBtn: {
    padding: 4,
    flexShrink: 0,
  },
  drawerClose: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },
  drawerNavItem: {
    paddingVertical: 9,
  },
  drawerNavText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  drawerDivider: {
    height: 1,
    backgroundColor: COLORS.surfaceBorder,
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
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  drawerActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  });
