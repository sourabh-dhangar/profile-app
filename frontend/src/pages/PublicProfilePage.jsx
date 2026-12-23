import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { getProfileAvatar } from '../utils/avatar';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import BoostReelModal from '../components/BoostReelModal';
import AppInstallPrompt from '../components/AppInstallPrompt';
import {
  isAndroidBrowser as checkAndroidBrowser,
  attemptAndroidAppRedirect,
  hasInstallFallbackParam,
  clearInstallFallbackParam,
} from '../utils/appRedirect';
import {
  Sparkles,
  MapPin,
  Mail,
  Phone,
  MessageSquare,
  Share2,
  QrCode,
  ShieldAlert,
  Play,
  Film,
  CheckCircle,
  ExternalLink,
  ChevronRight,
  Globe,
  Download,
  Copy,
  FileText,
  Printer,
  Heart,
  Volume2,
  VolumeX,
  Pause,
  X,
  ChevronUp,
  ChevronDown,
  Zap,
  Calendar,
  Github,
  Linkedin,
  Instagram,
  Youtube,
  Twitter,
  Facebook,
  Menu,
  Send,
  Rocket,
  Smartphone,
} from 'lucide-react';
import InquiryModal from '../components/InquiryModal';
import BookingModal from '../components/BookingModal';
import ReviewModal from '../components/ReviewModal';
import { useToast } from '../components/Toast';
import { getDomainConfig } from '../config/domainConfig';
import QRCodeImage from '../components/QRCodeImage';
import { CATEGORY_ICONS, THEMES } from '../components/profile/profileThemes';
import ProfileHeader from '../components/profile/ProfileHeader';
import ProfileHero from '../components/profile/ProfileHero';
import ProfileBentoOverview from '../components/profile/ProfileBentoOverview';

const PublicProfilePage = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isLight, toggleTheme } = useTheme();
  const [boostModalReel, setBoostModalReel] = useState(null);
  const [profile, setProfile] = useState(null);
  const [sections, setSections] = useState([]);
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // overview | reels
  const [activeSection, setActiveSection] = useState('site-hero');
  const [previewLightMode, setPreviewLightMode] = useState(isLight);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [contactForm, setContactForm] = useState({
    senderName: '',
    senderEmail: '',
    senderPhone: '',
    subject: '',
    message: '',
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [reportModal, setReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [qrModal, setQrModal] = useState(false);
  const [activeReel, setActiveReel] = useState(null);
  const [inquiryModal, setInquiryModal] = useState(false);
  const [bookingModal, setBookingModal] = useState(false);
  const [reviewModal, setReviewModal] = useState(false);
  const [testimonials, setTestimonials] = useState([]);

  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [likedReelMap, setLikedReelMap] = useState({});
  const [likesCountMap, setLikesCountMap] = useState({});
  const videoPlayerRef = useRef(null);
  const toast = useToast();

  
  const getSocialIcon = (platform) => {
    switch (platform?.toLowerCase()) {
      case 'github': return <Github className="w-3.5 h-3.5 text-current" />;
      case 'linkedin': return <Linkedin className="w-3.5 h-3.5 text-sky-400" />;
      case 'instagram': return <Instagram className="w-3.5 h-3.5 text-pink-400" />;
      case 'youtube': return <Youtube className="w-3.5 h-3.5 text-rose-500" />;
      case 'twitter': return <Twitter className="w-3.5 h-3.5 text-cyan-400" />;
      case 'facebook': return <Facebook className="w-3.5 h-3.5 text-blue-500" />;
      default: return <Globe className="w-3.5 h-3.5 text-emerald-400" />;
    }
  };

  const handleOpenReel = (reel) => {
    setActiveReel(reel);
    setIsPlaying(true);
    if (reel?._id) {
      api.post(`/reels/${reel._id}/view`).catch(() => {});
    }
  };

  useEffect(() => {
    if (videoPlayerRef.current) {
      videoPlayerRef.current.muted = isMuted;
      if (isPlaying) {
        const p = videoPlayerRef.current.play();
        if (p !== undefined) p.catch(() => {});
      } else {
        videoPlayerRef.current.pause();
      }
    }
  }, [isPlaying, activeReel, isMuted]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Website URL copied to clipboard!');
  };

  const handleInlineContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.senderName.trim() || !contactForm.message.trim()) {
      toast.error('Please enter your name and message.');
      return;
    }
    setContactSubmitting(true);
    try {
      await api.post(`/profiles/${profile.username}/inquiries`, contactForm);
      setContactSubmitted(true);
      setContactForm({ senderName: '', senderEmail: '', senderPhone: '', subject: '', message: '' });
      toast.success('Message sent! We will get back to you shortly.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setContactSubmitting(false);
    }
  };

  useEffect(() => {
    if (!profile) return;
    const brandName = profile.businessDetails?.businessName || profile.name;
    const sub = profile.subCategory || profile.category || 'Official Website';
    document.title = `${brandName} — ${sub}`;
    return () => {
      document.title = 'ProfileGO';
    };
  }, [profile]);

  const handleLikeReel = async (reelId) => {
    const isCurrentlyLiked = !!likedReelMap[reelId];
    const currentCount = likesCountMap[reelId] ?? activeReel?.likesCount ?? 0;
    const newLiked = !isCurrentlyLiked;
    const newCount = newLiked ? currentCount + 1 : Math.max(0, currentCount - 1);

    setLikedReelMap((prev) => ({ ...prev, [reelId]: newLiked }));
    setLikesCountMap((prev) => ({ ...prev, [reelId]: newCount }));

    try {
      if (newLiked) {
        await api.post(`/reels/${reelId}/like`);
      }
    } catch (e) {
      // Non-blocking
    }
  };

  const [showInstallModal, setShowInstallModal] = useState(() => hasInstallFallbackParam());

  const handleShareReel = (reel) => {
    const reelUrl = reel?._id
      ? `${window.location.origin}/r/${encodeURIComponent(reel._id)}`
      : `${window.location.origin}/p/${encodeURIComponent(profile?.username || username)}`;
    if (navigator.share) {
      navigator.share({
        title: `${profile?.name}'s Reel`,
        text: reel.caption,
        url: reelUrl,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(reelUrl);
      toast.success('Reel link copied to clipboard!');
    }
  };

  useEffect(() => {
    if (!username) return;
    attemptAndroidAppRedirect(
      `p/${encodeURIComponent(username)}`,
      `profile_${username.toLowerCase()}`,
      { fallbackMode: 'web' }
    );
    if (hasInstallFallbackParam()) {
      setShowInstallModal(true);
    }
    fetchPublicProfile();
  }, [username]);

  const fetchPublicProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/profiles/${username}`);
      if (res.data.success) {
        setProfile(res.data.data.profile);
        setTestimonials(res.data.data.profile?.testimonials || []);
        setSections(res.data.data.sections || []);
        setReels(res.data.data.reels || []);
        // Track profile visit analytics ping
        api.post(`/profiles/${username}/view`).catch(() => {});
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Profile not found or is currently private.');
    } finally {
      setLoading(false);
    }
  };

  const handleTrackClick = (label, url) => {
    if (!profile?.username) return;
    api.post(`/profiles/${profile.username}/click`, { label, url }).catch(() => {});
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!reportReason.trim()) return;

    try {
      await api.post('/reports', {
        targetType: 'profile',
        targetId: profile._id || profile.id,
        reason: reportReason,
      });
      setReportSent(true);
      setTimeout(() => {
        setReportSent(false);
        setReportModal(false);
        setReportReason('');
      }, 2500);
    } catch (err) {
      alert('Failed to submit report. Please try again.');
    }
  };

  const handleShare = () => {
    const shareUsername = profile?.username || username;
    const shareUrl = shareUsername
      ? `${window.location.origin}/p/${encodeURIComponent(shareUsername)}`
      : window.location.href.split('?')[0];
    if (navigator.share) {
      navigator.share({
        title: `${profile?.name} - ProfileGO`,
        url: shareUrl,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl);
      alert('Profile link copied to clipboard!');
    }
  };

  useEffect(() => {
    setPreviewLightMode(isLight);
  }, [isLight]);

  useEffect(() => {
    if (!profile || activeTab !== 'overview') return;
    const sectionIds = ['site-hero', 'site-about', 'site-services', 'site-sections', 'site-reviews', 'site-contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.3, 0.6] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [profile, activeTab, sections]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mb-4">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Profile Unavailable</h2>
        <p className="text-sm text-slate-400 max-w-sm mb-6">{error}</p>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-md"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const currentTheme = previewLightMode
    ? THEMES['clean-light']
    : THEMES[profile.theme] || THEMES.default;
  const domainCfg = getDomainConfig(profile.category);
  const domainFieldsObj = profile.businessDetails?.domainFields || {};
  const filledDomainSpecs = domainCfg.fields
    .filter((f) => domainFieldsObj[f.key] && String(domainFieldsObj[f.key]).trim())
    .map((f) => ({ icon: f.icon, label: f.label, value: String(domainFieldsObj[f.key]).trim() }));
  const filledCustomSpecs = (Array.isArray(profile.businessDetails?.customFields) ? profile.businessDetails.customFields : [])
    .filter((f) => f && f.label && f.value)
    .map((f) => ({ icon: f.icon || '✨', label: f.label, value: f.value }));
  const allDomainSpecs = [...filledDomainSpecs, ...filledCustomSpecs];
  const isAndroidBrowser = checkAndroidBrowser();
  const profileAppPath = `p/${encodeURIComponent(profile.username)}`;

  const serviceItems = sections
    .filter((s) => s.type === 'services' || s.type === 'skills')
    .flatMap((s) => s.content?.items || [])
    .map((item) => (typeof item === 'string' ? item : item?.title || item?.name || item?.role || String(item)))
    .filter(Boolean);

  const avgRating =
    testimonials.length > 0
      ? (
          testimonials.reduce((sum, t) => sum + (Number(t.rating) || 5), 0) /
          testimonials.length
        ).toFixed(1)
      : null;

  const scrollToSection = (id) => {
    setActiveTab('overview');
    setActiveSection(id);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const brandDisplayName = profile.businessDetails?.businessName || profile.name;

  return (
    <div className={`min-h-screen ${currentTheme.pageBg} flex flex-col profile-page-content transition-colors duration-200`}>
      {isAndroidBrowser && (
        <AppInstallPrompt
          mode="profile"
          variant="banner"
          appPath={profileAppPath}
          title={`View @${profile.username} in ProfileGO App`}
          subtitle="App not installed? Install from Google Play."
          className="border-x-0 border-t-0 print-hide"
        />
      )}
      {showInstallModal && (
        <AppInstallPrompt
          mode="profile"
          variant="modal"
          appPath={profileAppPath}
          title={`Open @${profile.username} in ProfileGO`}
          subtitle="Looks like the ProfileGO app isn't installed yet. Install it from Google Play for instant chat, reels, and saved contacts — or continue viewing on web."
          dismissLabel="Continue viewing on web"
          onDismiss={() => {
            setShowInstallModal(false);
            clearInstallFallbackParam();
          }}
        />
      )}
      <ProfileHeader
        profile={profile}
        brandDisplayName={brandDisplayName}
        currentTheme={currentTheme}
        domainCfg={domainCfg}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeSection={activeSection}
        scrollToSection={scrollToSection}
        hasPortfolioSections={sections.some((s) => !['services', 'skills', 'products', 'rate_card', 'menu'].includes(s.type))}
        reelsCount={reels.length}
        reviewsCount={testimonials.length}
        onOpenBooking={() => setBookingModal(true)}
        onOpenQr={() => setQrModal(true)}
        onShare={handleShare}
        onTrackClick={handleTrackClick}
        isLightMode={previewLightMode}
        onToggleLightMode={() => {
          toggleTheme();
        }}
      />

      <ProfileHero
        profile={profile}
        brandDisplayName={brandDisplayName}
        currentTheme={currentTheme}
        domainCfg={domainCfg}
        allDomainSpecs={allDomainSpecs}
        avgRating={avgRating}
        testimonialsCount={testimonials.length}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenBooking={() => setBookingModal(true)}
        onOpenQr={() => setQrModal(true)}
        onShare={handleShare}
        onTrackClick={handleTrackClick}
        onSaveContactToast={() => toast.success('Downloading contact card (.vcf)...')}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 sm:space-y-14">
      {activeTab === 'overview' && (
        <ProfileBentoOverview
          profile={profile}
          sections={sections}
          reels={reels}
          currentTheme={currentTheme}
          onOpenReel={handleOpenReel}
          onViewAllReels={() => setActiveTab('reels')}
        />
      )}

      {/* Main Content Area */}
      {activeTab === 'overview' ? (
        <div className="space-y-10">
          {/* Website Section 1: About Us */}
          <section
            id="site-about"
            className={`p-6 sm:p-10 rounded-3xl border backdrop-blur-xl ${currentTheme.card}`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                    {domainCfg.aboutEyebrow}
                  </p>
                  <h2 className={`text-2xl sm:text-3xl font-black mt-1 ${currentTheme.heading}`}>
                    About {profile.businessDetails?.businessName || profile.name}
                  </h2>
                </div>
                <p className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${currentTheme.bodyText}`}>
                  {profile.bio ||
                    `${profile.name} is a verified ${profile.subCategory || profile.category || profile.profileType || 'professional'} based in ${profile.city || 'India'}. Explore services, portfolio, client reviews, and connect directly below.`}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {profile.category && (
                    <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-bold">
                      {CATEGORY_ICONS[profile.category] || '🏷️'} {profile.customCategory || profile.category}
                    </span>
                  )}
                  {profile.subCategory && (
                    <span className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold ${currentTheme.pillBg}`}>
                      {profile.subCategory}
                    </span>
                  )}
                  {profile.profileType && (
                    <span className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold ${currentTheme.pillBg}`}>
                      {profile.profileType}
                    </span>
                  )}
                </div>
              </div>

              <div className={`lg:col-span-5 rounded-2xl border p-5 sm:p-6 space-y-4 ${currentTheme.subCard}`}>
                <h3 className={`text-xs font-extrabold uppercase tracking-wider border-b pb-3 ${currentTheme.mutedText} ${currentTheme.divider}`}>
                  {domainCfg.specsHeading}
                </h3>
                <div className="space-y-3 text-xs sm:text-sm">
                  {allDomainSpecs.map((spec, idx) => (
                    <div key={idx} className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3 border-b ${currentTheme.divider} pb-2`}>
                      <span className={`shrink-0 ${currentTheme.mutedText}`}>{spec.icon} {spec.label}</span>
                      <span className={`font-semibold sm:text-right break-words ${currentTheme.heading}`}>{spec.value}</span>
                    </div>
                  ))}
                  <div className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3 border-b ${currentTheme.divider} pb-2`}>
                    <span className={`shrink-0 ${currentTheme.mutedText}`}>Location</span>
                    <span className={`font-semibold sm:text-right ${currentTheme.heading}`}>{profile.city || 'India'}</span>
                  </div>
                  {profile.businessDetails?.timing && (
                    <div className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3 border-b ${currentTheme.divider} pb-2`}>
                      <span className={`shrink-0 ${currentTheme.mutedText}`}>Working Hours</span>
                      <span className={`font-semibold sm:text-right break-words ${currentTheme.heading}`}>{profile.businessDetails.timing}</span>
                    </div>
                  )}
                  {profile.businessDetails?.address && (
                    <div className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3 border-b ${currentTheme.divider} pb-2`}>
                      <span className={`shrink-0 ${currentTheme.mutedText}`}>Address</span>
                      <span className={`sm:text-right break-words ${currentTheme.bodyText}`}>
                        {profile.businessDetails.address}
                        {profile.businessDetails.googleMapsUrl && (
                          <a
                            href={profile.businessDetails.googleMapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-emerald-400 hover:underline font-bold ml-1.5 inline-block"
                          >
                            View Map ↗
                          </a>
                        )}
                      </span>
                    </div>
                  )}
                  <div className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3 border-b ${currentTheme.divider} pb-2`}>
                    <span className={`shrink-0 ${currentTheme.mutedText}`}>Verification</span>
                    <span className="text-emerald-400 font-bold sm:text-right">Verified Official Profile</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3">
                    <span className={`shrink-0 ${currentTheme.mutedText}`}>Client Rating</span>
                    <span className="text-amber-400 font-bold sm:text-right">
                      {avgRating ? `★ ${avgRating} / 5.0 (${testimonials.length} reviews)` : 'Open for Reviews'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Website Section 2: Services & Offerings */}
          {(() => {
            const serviceTypes = ['services', 'skills', 'products', 'rate_card', 'menu'];
            const serviceSections = sections.filter((s) => serviceTypes.includes(s.type));
            const otherSections = sections.filter((s) => !serviceTypes.includes(s.type));

            return (
              <>
                <section
                  id="site-services"
                  className={`p-6 sm:p-10 rounded-3xl border backdrop-blur-xl space-y-6 ${currentTheme.card}`}
                >
                  <div className={`flex flex-wrap items-center justify-between gap-4 border-b ${currentTheme.divider} pb-4`}>
                    <div>
                      <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                        {domainCfg.servicesEyebrow}
                      </p>
                      <h2 className={`text-2xl sm:text-3xl font-black mt-0.5 ${currentTheme.heading}`}>
                        {domainCfg.servicesHeading}
                      </h2>
                    </div>
                    <button
                      onClick={() => setBookingModal(true)}
                      className={`px-4 py-2 rounded-xl ${currentTheme.accentBg} text-xs font-extrabold shadow-md transition-all`}
                    >
                      {domainCfg.heroCtaLabel} →
                    </button>
                  </div>

                  {serviceSections.length === 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className={`p-5 rounded-2xl ${currentTheme.subCard} border space-y-2`}>
                        <span className="text-xl">{CATEGORY_ICONS[profile.category] || '✨'}</span>
                        <h3 className={`text-base font-extrabold ${currentTheme.heading}`}>
                          {profile.subCategory || profile.customCategory || profile.category || 'Consultation & Services'}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                          Direct {profile.category || 'professional'} services and consultations by {profile.name}. Book an appointment or send an inquiry to get started.
                        </p>
                      </div>
                      <div className={`p-5 rounded-2xl ${currentTheme.subCard} border flex flex-col justify-between gap-4`}>
                        <div className="space-y-1.5">
                          <h3 className={`text-base font-extrabold ${currentTheme.heading}`}>Custom Requirements & Quotes</h3>
                          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                            Need pricing, availability, or a custom package? Reach out directly via inquiry or live chat.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => setInquiryModal(true)}
                            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white text-xs font-bold"
                          >
                            Send Inquiry
                          </button>
                          <Link
                            to={`/messages/${profile.username}`}
                            className="px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold"
                          >
                            Chat Now
                          </Link>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {serviceSections.map((section) => {
                        const secImages = Array.isArray(section.content?.images) && section.content.images.length > 0
                          ? section.content.images
                          : section.content?.imageUrl
                          ? [section.content.imageUrl]
                          : [];
                        const secCaptions = Array.isArray(section.content?.imageCaptions) ? section.content.imageCaptions : [];
                        return (
                        <div key={section._id} className="space-y-3">
                          <h3 className={`text-base sm:text-lg font-extrabold flex items-center gap-2 ${currentTheme.heading}`}>
                            <span className={`w-2 h-2 rounded-full ${currentTheme.accentBg}`} />
                            <span>{section.title}</span>
                          </h3>
                          {section.content?.text && (
                            <p className={`text-sm leading-relaxed whitespace-pre-line ${currentTheme.bodyText}`}>
                              {section.content.text}
                            </p>
                          )}
                          {secImages.length > 0 && (
                            <div className={`grid gap-3 ${secImages.length === 1 ? 'grid-cols-1 max-w-xl' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                              {secImages.map((imgUrl, iIdx) => {
                                const cap = secCaptions[iIdx] || '';
                                return (
                                  <button
                                    key={iIdx}
                                    type="button"
                                    onClick={() => setLightboxImage({ url: imgUrl, caption: cap || section.title })}
                                    className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/70 text-left group cursor-zoom-in"
                                  >
                                    <img
                                      src={imgUrl}
                                      alt={cap || `${section.title} ${iIdx + 1}`}
                                      className="w-full h-48 sm:h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    {cap && (
                                      <div className="p-2.5 text-xs font-medium text-slate-200 bg-slate-950/90 border-t border-slate-800/80">
                                        {cap}
                                      </div>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {section.content?.items?.map((item, idx) => {
                              const label =
                                typeof item === 'string'
                                  ? item
                                  : item?.title || item?.name || item?.role || String(item);
                              const desc = typeof item === 'object' ? item?.description : '';
                              const price = typeof item === 'object' ? item?.price || item?.rate : '';
                              return (
                                <div
                                  key={idx}
                                  className={`p-5 rounded-2xl ${currentTheme.subCard} border hover:border-emerald-500/40 transition-all flex flex-col justify-between gap-3 group`}
                                >
                                  <div className="space-y-2">
                                    <div className="flex items-start justify-between gap-2">
                                      <span className={`text-sm sm:text-base font-bold group-hover:text-emerald-400 transition-colors ${currentTheme.heading}`}>
                                        {label}
                                      </span>
                                      {price && (
                                        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs font-extrabold shrink-0">
                                          {price}
                                        </span>
                                      )}
                                    </div>
                                    {desc && <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>}
                                  </div>
                                  <button
                                    onClick={() => setBookingModal(true)}
                                    className="text-left text-[11px] font-bold text-emerald-400 hover:text-emerald-300 transition-colors pt-1"
                                  >
                                    Book / Inquire →
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Website Section 3: Work, Experience & Portfolio */}
                {otherSections.length > 0 && (
                  <div id="site-sections" className="space-y-8">
                    {otherSections.map((section) => {
                      const secImages = Array.isArray(section.content?.images) && section.content.images.length > 0
                        ? section.content.images
                        : section.content?.imageUrl
                        ? [section.content.imageUrl]
                        : [];
                      const secCaptions = Array.isArray(section.content?.imageCaptions) ? section.content.imageCaptions : [];
                      return (
                      <section
                        key={section._id}
                        className={`p-6 sm:p-10 rounded-3xl border backdrop-blur-xl space-y-5 ${currentTheme.card}`}
                      >
                        <div className={`flex items-center justify-between border-b ${currentTheme.divider} pb-4`}>
                          <div>
                            <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                              {section.type?.replace('_', ' ') || 'Section'}
                            </p>
                            <h2 className={`text-xl sm:text-2xl font-black mt-0.5 ${currentTheme.heading}`}>
                              {section.title}
                            </h2>
                          </div>
                        </div>

                        {section.type === 'experience' || section.type === 'education' ? (
                          <div className="space-y-4">
                            {section.content?.text && (
                              <p className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${currentTheme.bodyText}`}>
                                {section.content.text}
                              </p>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {section.content?.items?.map((exp, idx) => (
                                <div
                                  key={idx}
                                  className={`p-5 rounded-2xl ${currentTheme.subCard} border space-y-2`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <p className={`text-base font-extrabold ${currentTheme.heading}`}>
                                      {typeof exp === 'object' ? (exp.role || exp.title || exp.degree || exp.name) : exp}
                                    </p>
                                    {typeof exp === 'object' && (exp.period || exp.year) && (
                                      <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold text-slate-300 shrink-0">
                                        {exp.period || exp.year}
                                      </span>
                                    )}
                                  </div>
                                  {typeof exp === 'object' && (exp.company || exp.institution || exp.school) && (
                                    <p className={`text-xs font-bold ${currentTheme.accentText}`}>
                                      {exp.company || exp.institution || exp.school}
                                    </p>
                                  )}
                                  {typeof exp === 'object' && exp.description && (
                                    <p className={`text-xs leading-relaxed pt-1 ${currentTheme.bodyText}`}>{exp.description}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : section.type === 'faq' && Array.isArray(section.content?.items) && section.content.items.length > 0 ? (
                          <div className="space-y-4">
                            {section.content?.text && (
                              <p className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${currentTheme.bodyText}`}>
                                {section.content.text}
                              </p>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {section.content.items.map((faqItem, idx) => {
                                const q = typeof faqItem === 'object' ? (faqItem.question || faqItem.title || '') : String(faqItem);
                                const a = typeof faqItem === 'object' ? (faqItem.answer || faqItem.description || '') : '';
                                return (
                                  <div
                                    key={idx}
                                    className={`p-5 rounded-2xl ${currentTheme.subCard} border space-y-2`}
                                  >
                                    <p className={`text-sm sm:text-base font-extrabold ${currentTheme.heading}`}>{q}</p>
                                    {a && <p className={`text-xs sm:text-sm leading-relaxed ${currentTheme.bodyText}`}>{a}</p>}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : section.type === 'portfolio' ? (
                          <div className="space-y-4">
                            {section.content?.text && (
                              <p className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${currentTheme.bodyText}`}>
                                {section.content.text}
                              </p>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                              {section.content?.items?.map((proj, idx) => (
                                <div
                                  key={idx}
                                  className={`p-5 rounded-2xl ${currentTheme.subCard} border hover:border-emerald-500/40 transition-all flex flex-col justify-between gap-3`}
                                >
                                  <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <p className={`text-base font-extrabold ${currentTheme.heading}`}>
                                        {typeof proj === 'object' ? proj.title : proj}
                                      </p>
                                      {typeof proj === 'object' && proj.link && (
                                        <a
                                          href={proj.link}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 flex items-center space-x-1 shrink-0"
                                        >
                                          <span>Visit</span>
                                          <ExternalLink className="w-3 h-3" />
                                        </a>
                                      )}
                                    </div>
                                    {typeof proj === 'object' && proj.description && (
                                      <p className={`text-xs leading-relaxed ${currentTheme.bodyText}`}>{proj.description}</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : secImages.length === 1 && section.content?.text ? (
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                            <div className="lg:col-span-7 space-y-4">
                              <p className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${currentTheme.bodyText}`}>
                                {section.content.text}
                              </p>
                              {Array.isArray(section.content?.items) && section.content.items.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {section.content.items.map((item, idx) => (
                                    <span
                                      key={idx}
                                      className={`px-3 py-1 rounded-xl ${currentTheme.subCard} border text-xs font-semibold ${currentTheme.bodyText}`}
                                    >
                                      {typeof item === 'object' ? item?.title || item?.name || '' : String(item)}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => setLightboxImage({ url: secImages[0], caption: secCaptions[0] || section.title })}
                              className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/70 shadow-lg text-left group cursor-zoom-in"
                            >
                              <img
                                src={secImages[0]}
                                alt={secCaptions[0] || section.title}
                                className="w-full h-56 sm:h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              {secCaptions[0] && (
                                <div className="p-3 text-xs font-medium text-slate-200 bg-slate-950/90 border-t border-slate-800/80">
                                  {secCaptions[0]}
                                </div>
                              )}
                            </button>
                          </div>
                        ) : (
                          <>
                            {section.content?.text && (
                              <p className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${currentTheme.bodyText}`}>
                                {section.content.text}
                              </p>
                            )}
                            {Array.isArray(section.content?.items) && section.content.items.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {section.content.items.map((item, idx) => (
                                  <span
                                    key={idx}
                                    className={`px-3 py-1 rounded-xl ${currentTheme.subCard} border text-xs font-semibold ${currentTheme.bodyText}`}
                                  >
                                    {typeof item === 'object' ? item?.title || item?.name || '' : String(item)}
                                  </span>
                                ))}
                              </div>
                            )}
                          </>
                        )}
                        {secImages.length > 0 && !(secImages.length === 1 && section.content?.text && !['experience', 'education', 'portfolio', 'faq'].includes(section.type)) && (
                          <div className={`grid gap-4 pt-2 ${secImages.length === 1 ? 'grid-cols-1 max-w-2xl' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                            {secImages.map((imgUrl, iIdx) => {
                              const cap = secCaptions[iIdx] || '';
                              return (
                                <button
                                  key={iIdx}
                                  type="button"
                                  onClick={() => setLightboxImage({ url: imgUrl, caption: cap || section.title })}
                                  className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/70 text-left group cursor-zoom-in"
                                >
                                  <img
                                    src={imgUrl}
                                    alt={cap || `${section.title} ${iIdx + 1}`}
                                    className="w-full h-52 sm:h-60 object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                  {cap && (
                                    <div className="p-2.5 text-xs font-medium text-slate-200 bg-slate-950/90 border-t border-slate-800/80">
                                      {cap}
                                    </div>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </section>
                      );
                    })}
                  </div>
                )}
              </>
            );
          })()}

          {/* Website Gallery Showcase */}
          {Array.isArray(profile.businessDetails?.galleryImages) &&
            profile.businessDetails.galleryImages.length > 0 && (
              <section className={`p-6 sm:p-8 rounded-3xl border backdrop-blur-xl space-y-5 ${currentTheme.card}`}>
                <div className={`border-b ${currentTheme.divider} pb-4`}>
                  <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                    Inside Our Space
                  </p>
                  <h2 className={`text-xl sm:text-2xl font-black mt-0.5 ${currentTheme.heading}`}>
                    Photo Gallery
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {profile.businessDetails.galleryImages.map((img, gIdx) => (
                    <button
                      key={gIdx}
                      type="button"
                      onClick={() => setLightboxImage(img)}
                      className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/70 relative group text-left cursor-zoom-in transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <img
                        src={img.url}
                        alt={img.caption || `Gallery ${gIdx + 1}`}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {img.caption && (
                        <div className="p-3 text-xs font-semibold text-slate-200 bg-slate-950/90 border-t border-slate-800/80">
                          {img.caption}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </section>
            )}

          {/* Featured Reels Website Preview Strip */}
          {reels.length > 0 && (
            <section className={`p-6 sm:p-8 rounded-3xl border backdrop-blur-xl space-y-5 ${currentTheme.card}`}>
              <div className={`flex items-center justify-between border-b ${currentTheme.divider} pb-4`}>
                <div>
                  <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                    Media Showcase
                  </p>
                  <h2 className={`text-xl sm:text-2xl font-black mt-0.5 ${currentTheme.heading}`}>
                    Featured Reels & Videos
                  </h2>
                </div>
                <button
                  onClick={() => setActiveTab('reels')}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1"
                >
                  <span>View All ({reels.length})</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {reels.slice(0, 3).map((reel) => (
                  <div
                    key={reel._id}
                    onClick={() => handleOpenReel(reel)}
                    className="group relative aspect-[9/14] rounded-2xl overflow-hidden cursor-pointer border border-slate-800 hover:border-emerald-500/40 transition-all"
                  >
                    <img
                      src={reel.thumbnailUrl || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80'}
                      alt={reel.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-4">
                      <div className="w-9 h-9 rounded-full bg-emerald-500/90 text-slate-950 flex items-center justify-center mb-2">
                        <Play className="w-4 h-4 ml-0.5" />
                      </div>
                      <p className="text-xs text-white font-semibold line-clamp-2">{reel.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Client Reviews & Testimonials Website Section */}
          <section
            id="site-reviews"
            className={`p-6 sm:p-10 rounded-3xl border backdrop-blur-xl space-y-6 ${currentTheme.card}`}
          >
            <div className={`flex flex-wrap items-center justify-between gap-4 border-b ${currentTheme.divider} pb-5`}>
              <div className="space-y-1">
                <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                  Client Trust & Feedback
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className={`text-2xl sm:text-3xl font-black ${currentTheme.heading}`}>
                    Reviews & Testimonials
                  </h2>
                  {avgRating && (
                    <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-extrabold">
                      ★ {avgRating} / 5.0 ({testimonials.length} {testimonials.length === 1 ? 'Review' : 'Reviews'})
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setReviewModal(true)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${currentTheme.pillBg}`}
              >
                + Write a Review
              </button>
            </div>

            {testimonials.length === 0 ? (
              <div className={`p-6 rounded-2xl ${currentTheme.subCard} border flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
                <p className={`text-xs sm:text-sm ${currentTheme.mutedText}`}>
                  No reviews yet. Be the first to share your experience with {profile.name}!
                </p>
                <button
                  onClick={() => setReviewModal(true)}
                  className="px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold shrink-0"
                >
                  Leave First Review
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {testimonials.map((t, idx) => (
                  <div
                    key={t._id || idx}
                    className={`p-5 sm:p-6 rounded-2xl ${currentTheme.subCard} border space-y-3`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className={`text-sm sm:text-base font-bold ${currentTheme.heading}`}>{t.name}</p>
                        {(t.role || t.company) && (
                          <p className={`text-[11px] ${currentTheme.mutedText}`}>
                            {[t.role, t.company].filter(Boolean).join(' • ')}
                          </p>
                        )}
                      </div>
                      <span className="text-xs font-extrabold text-amber-400 shrink-0">
                        {'★'.repeat(Number(t.rating) || 5)}
                      </span>
                    </div>
                    <p className={`text-xs sm:text-sm leading-relaxed ${currentTheme.bodyText}`}>
                      "{t.content}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Website Contact & Storefront Section */}
          <section
            id="site-contact"
            className={`p-6 sm:p-10 rounded-3xl border backdrop-blur-xl space-y-6 ${currentTheme.card}`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Contact Information & Socials */}
              <div className="lg:col-span-7 space-y-5">
                <div className={`border-b ${currentTheme.divider} pb-4`}>
                  <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                    Contact Us
                  </p>
                  <h2 className={`text-2xl sm:text-3xl font-black mt-0.5 ${currentTheme.heading}`}>
                    Get in Touch with {profile.businessDetails?.businessName || profile.name}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs sm:text-sm">
                  {profile.contactDetails?.phone && (
                    <a
                      href={`tel:${profile.contactDetails.phone}`}
                      onClick={() => handleTrackClick('Phone Call', `tel:${profile.contactDetails.phone}`)}
                      className={`p-4 rounded-2xl ${currentTheme.subCard} border hover:border-emerald-500/40 flex items-center space-x-3 transition-all`}
                    >
                      <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Phone</p>
                        <p className={`font-semibold truncate ${currentTheme.heading}`}>{profile.contactDetails.phone}</p>
                      </div>
                    </a>
                  )}

                  {(profile.contactDetails?.whatsapp || profile.businessDetails?.whatsappNumber) && (
                    <a
                      href={`https://wa.me/${(profile.contactDetails?.whatsapp || profile.businessDetails?.whatsappNumber).replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => handleTrackClick('WhatsApp Message', 'https://wa.me')}
                      className={`p-4 rounded-2xl ${currentTheme.subCard} border hover:border-emerald-500/40 flex items-center space-x-3 transition-all`}
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">WhatsApp</p>
                        <p className={`${currentTheme.accentText} font-semibold truncate`}>
                          {profile.contactDetails?.whatsapp || profile.businessDetails?.whatsappNumber}
                        </p>
                      </div>
                    </a>
                  )}

                  {profile.contactDetails?.email && (
                    <a
                      href={`mailto:${profile.contactDetails.email}`}
                      onClick={() => handleTrackClick('Send Email', `mailto:${profile.contactDetails.email}`)}
                      className={`p-4 rounded-2xl ${currentTheme.subCard} border hover:border-cyan-500/40 flex items-center space-x-3 transition-all`}
                    >
                      <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Email</p>
                        <p className={`font-semibold truncate ${currentTheme.heading}`}>{profile.contactDetails.email}</p>
                      </div>
                    </a>
                  )}

                  {(profile.businessDetails?.address || profile.city) && (
                    <div className={`p-4 rounded-2xl ${currentTheme.subCard} border flex items-center space-x-3`}>
                      <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Location</p>
                        <p className={`font-semibold truncate ${currentTheme.bodyText}`}>
                          {profile.businessDetails?.address || profile.city}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {profile.socialLinks && profile.socialLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {profile.socialLinks.map((link, idx) => {
                      if (!link.url) return null;
                      return (
                        <a
                          key={idx}
                          href={link.url.startsWith('http') ? link.url : `https://${link.url}`}
                          target="_blank"
                          rel="noreferrer"
                          className={`px-4 py-2 rounded-xl ${currentTheme.pillBg} border text-xs font-bold flex items-center space-x-2 transition-all hover:scale-105`}
                          onClick={() => handleTrackClick(link.platform, link.url)}
                        >
                          {getSocialIcon(link.platform)}
                          <span className="capitalize">{link.platform}</span>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Inline Website Contact & Inquiry Form */}
              <div className={`lg:col-span-5 rounded-2xl border p-6 space-y-4 ${currentTheme.subCard}`}>
                <div>
                  <h3 className={`text-lg font-black ${currentTheme.heading}`}>Send a Message</h3>
                  <p className={`text-xs mt-0.5 ${currentTheme.mutedText}`}>
                    Have a question or want to book? Message {brandDisplayName} directly.
                  </p>
                </div>

                {contactSubmitted ? (
                  <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
                    <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
                    <p className="text-sm font-bold text-white">Inquiry Received!</p>
                    <p className="text-xs text-slate-300">
                      Thank you for reaching out. {brandDisplayName} will respond shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactSubmitted(false)}
                      className="mt-2 px-4 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-emerald-300"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleInlineContactSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Your Name *"
                        value={contactForm.senderName}
                        onChange={(e) => setContactForm({ ...contactForm, senderName: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-emerald-500 ${currentTheme.inputBg}`}
                      />
                      <input
                        type="tel"
                        placeholder="Phone / WhatsApp"
                        value={contactForm.senderPhone}
                        onChange={(e) => setContactForm({ ...contactForm, senderPhone: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-emerald-500 ${currentTheme.inputBg}`}
                      />
                    </div>
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={contactForm.senderEmail}
                      onChange={(e) => setContactForm({ ...contactForm, senderEmail: e.target.value })}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-emerald-500 ${currentTheme.inputBg}`}
                    />
                    <input
                      type="text"
                      placeholder="Subject / Service Interested In"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-emerald-500 ${currentTheme.inputBg}`}
                    />
                    <textarea
                      rows={3}
                      required
                      placeholder="Your Message *"
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-emerald-500 ${currentTheme.inputBg} resize-none`}
                    />
                    <button
                      type="submit"
                      disabled={contactSubmitting}
                      className={`w-full py-2.5 px-4 rounded-xl ${currentTheme.accentBg} text-xs font-extrabold shadow-md flex items-center justify-center space-x-2 disabled:opacity-50`}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{contactSubmitting ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* Reels Tab */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {reels.length === 0 ? (
            <div className="col-span-full glass-card p-10 rounded-2xl text-center text-slate-400 text-sm">
              No reels posted yet by this creator.
            </div>
          ) : (
            reels.map((reel) => (
              <div
                key={reel._id}
                onClick={() => handleOpenReel(reel)}
                className="group relative aspect-[9/16] rounded-2xl overflow-hidden glass-card cursor-pointer border-slate-800 hover:border-emerald-500/40 transition-all"
              >
                <img
                  src={reel.thumbnailUrl || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80'}
                  alt={reel.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {reel.isBoosted && (
                  <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-amber-500/90 text-slate-950 text-[10px] font-black shadow-lg">
                    🚀 BOOSTED{(reel.boostCount || 0) > 1 ? ` ×${reel.boostCount}` : ''}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/80 text-slate-950 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 ml-0.5" />
                  </div>
                  <p className="text-xs text-white font-medium line-clamp-2">{reel.caption}</p>
                  <div className="flex items-center space-x-3 text-[11px] text-slate-400 mt-2">
                    <span>{reel.viewsCount} views</span>
                    <span>•</span>
                    <span>{reel.likesCount} likes</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
      </main>

      {/* Standalone Branded Website Footer */}
      <footer className={`border-t pt-10 pb-24 sm:pb-14 mt-auto print-hide ${currentTheme.headerBg}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center space-x-3">
              <img
                src={getProfileAvatar(profile.photoUrl, brandDisplayName)}
                alt={brandDisplayName}
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-white/10 shrink-0"
              />
              <div>
                <p className={`text-sm font-black ${currentTheme.heading}`}>{brandDisplayName}</p>
                <p className={`text-xs ${currentTheme.mutedText}`}>
                  {profile.subCategory || profile.category || 'Official Website'}{profile.city ? ` • ${profile.city}` : ''}
                </p>
              </div>
            </div>

            <div className={`flex flex-wrap items-center gap-4 text-xs font-semibold ${currentTheme.mutedText}`}>
              <button onClick={() => scrollToSection('site-about')} className="hover:text-white transition-colors">
                About
              </button>
              <button onClick={() => scrollToSection('site-services')} className="hover:text-white transition-colors">
                Services
              </button>
              <button onClick={() => scrollToSection('site-reviews')} className="hover:text-white transition-colors">
                Reviews
              </button>
              <button onClick={() => scrollToSection('site-contact')} className="hover:text-white transition-colors">
                Contact
              </button>
              <button onClick={() => setQrModal(true)} className="hover:text-emerald-300 transition-colors">
                QR Stand
              </button>
              <button onClick={handleCopyLink} className="hover:text-emerald-300 transition-colors">
                Share Link
              </button>
              <button onClick={() => window.print()} className="hover:text-amber-300 transition-colors">
                Print PDF
              </button>
              <button onClick={() => setReportModal(true)} className="hover:text-rose-400 transition-colors">
                Report
              </button>
            </div>
          </div>

          <div className={`pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ${currentTheme.divider} ${currentTheme.mutedText}`}>
            <p>© {new Date().getFullYear()} {brandDisplayName}. All rights reserved.</p>
            <Link
              to="/login?mode=wizard"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 font-semibold transition-colors"
            >
              <span>Built Free Forever on ProfileGO — Claim yours in 60s →</span>
            </Link>
          </div>
        </div>
      </footer>

      {/* Gallery Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[88vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute -top-11 right-0 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              aria-label="Close image preview"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption || 'Gallery preview'}
              className="max-h-[80vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
            />
            {lightboxImage.caption && (
              <p className="mt-3 text-sm font-semibold text-slate-200 text-center">
                {lightboxImage.caption}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Instagram-Style Reel Video Player Modal */}
      {activeReel && (() => {
        const activeIndex = reels.findIndex((r) => r._id === activeReel._id);
        const hasPrev = activeIndex > 0;
        const hasNext = activeIndex >= 0 && activeIndex < reels.length - 1;
        const reelLiked = !!likedReelMap[activeReel._id];
        const reelLikes = likesCountMap[activeReel._id] ?? activeReel.likesCount ?? 0;

        return (
          <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200 keep-dark-stage">
            {/* Modal Overlay Close backdrop */}
            <div
              className="absolute inset-0"
              onClick={() => setActiveReel(null)}
            />

            {/* Video Chassis Container (9:16 Aspect Ratio) */}
            <div className="relative w-full max-w-sm sm:max-w-md h-full sm:h-[88vh] sm:max-h-[780px] bg-black sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-800/80 flex flex-col justify-between z-10">
              {/* HTML5 Video Element / Google Drive Embedded Player */}
              <div
                className="relative flex-1 w-full bg-black flex items-center justify-center cursor-pointer select-none"
                onClick={() => setIsPlaying((p) => !p)}
              >
                {(() => {
                  // If we have backend streamUrl, prefer native video streaming
                  if (activeReel?.streamUrl) {
                    return (
                      <video
                        ref={videoPlayerRef}
                        key={activeReel._id}
                        src={activeReel.streamUrl}
                        poster={activeReel.thumbnailUrl}
                        autoPlay
                        loop
                        playsInline
                        muted={isMuted}
                        onLoadedMetadata={(e) => {
                          e.currentTarget.muted = isMuted;
                          const p = e.currentTarget.play();
                          if (p !== undefined) {
                            p.catch(() => {
                              e.currentTarget.muted = true;
                              e.currentTarget.play().catch(() => {});
                            });
                          }
                        }}
                        onCanPlay={(e) => {
                          const p = e.currentTarget.play();
                          if (p !== undefined) p.catch(() => {});
                        }}
                        className="w-full h-full object-cover"
                      />
                    );
                  }

                  const driveMatch = activeReel?.videoUrl?.match(
                    /(?:drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=|uc\?export=download&id=)|docs\.google\.com\/file\/d\/)([a-zA-Z0-9_-]{25,})/
                  );
                  const googleDriveId = driveMatch ? driveMatch[1] : null;

                  if (googleDriveId) {
                    return (
                      <iframe
                        key={activeReel._id}
                        src={`https://drive.google.com/file/d/${googleDriveId}/preview`}
                        title={activeReel.caption || 'Reel Video'}
                        className="w-full h-full border-0 select-none bg-black"
                        allow="autoplay; fullscreen"
                        allowFullScreen
                      />
                    );
                  }

                  return (
                    <video
                      ref={videoPlayerRef}
                      key={activeReel._id}
                      src={activeReel.videoUrl}
                      poster={activeReel.thumbnailUrl}
                      autoPlay
                      loop
                      playsInline
                      muted={isMuted}
                      className="w-full h-full object-cover"
                    />
                  );
                })()}

                {/* Top Vignette Gradient */}
                <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/80 via-black/30 to-transparent pointer-events-none" />

                {/* Bottom Vignette Gradient */}
                <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

                {/* Center Play/Pause Indicator when paused */}
                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-16 h-16 rounded-full bg-black/60 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white scale-110 shadow-2xl">
                      <Play className="w-8 h-8 ml-1" />
                    </div>
                  </div>
                )}
              </div>

              {/* Floating Top Controls Header */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20 pointer-events-auto">
                <div className="flex items-center space-x-2.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                  <img
                    src={getProfileAvatar(profile.photoUrl, profile.name)}
                    alt={profile.name}
                    className="w-6 h-6 rounded-full object-cover border border-emerald-400"
                  />
                  <span className="text-xs font-bold text-white tracking-wide">
                    @{profile.username}
                  </span>
                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                    REEL
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMuted((m) => !m);
                    }}
                    className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveReel(null);
                    }}
                    className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Vertical Interaction Rail */}
              <div className="absolute right-3 bottom-24 flex flex-col items-center space-y-4 z-20 pointer-events-auto">
                {/* Like Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLikeReel(activeReel._id);
                  }}
                  className="flex flex-col items-center group"
                >
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
                    reelLiked
                      ? 'bg-rose-500/30 text-rose-400 border-rose-500/50 scale-110'
                      : 'bg-black/50 text-white border-white/15 hover:bg-white/20'
                  }`}>
                    <Heart className={`w-5 h-5 ${reelLiked ? 'fill-rose-400' : ''}`} />
                  </div>
                  <span className="text-[11px] font-bold text-white mt-1 drop-shadow">
                    {reelLikes}
                  </span>
                </button>

                {/* Views Counter */}
                <div className="flex flex-col items-center">
                  <div className="w-11 h-11 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white flex items-center justify-center">
                    <Play className="w-5 h-5 ml-0.5" />
                  </div>
                  <span className="text-[11px] font-bold text-white mt-1 drop-shadow">
                    {activeReel.viewsCount || 0}
                  </span>
                </div>

                {/* Share Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleShareReel(activeReel);
                  }}
                  className="flex flex-col items-center group"
                >
                  <div className="w-11 h-11 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:bg-white/20 transition-all">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-white mt-1 drop-shadow">
                    Share
                  </span>
                </button>

                {/* Boost Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!user) {
                      toast.info('Sign in to get 25 free coins & boost any post! 🚀');
                      navigate('/login');
                      return;
                    }
                    setBoostModalReel(activeReel);
                  }}
                  className="flex flex-col items-center group"
                  title="Boost this post (25 Coins)"
                >
                  <div
                    className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center transition-all ${
                      activeReel.isBoosted
                        ? 'bg-amber-500/30 text-amber-300 border-amber-400/60'
                        : 'bg-black/50 text-amber-400 border-amber-500/35 hover:bg-amber-500/20'
                    }`}
                  >
                    <Rocket className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-amber-300 mt-1 drop-shadow">
                    {(activeReel.boostCount || 0) > 0 ? activeReel.boostCount : 'Boost'}
                  </span>
                </button>

                {/* Up/Down Reel Navigation */}
                {reels.length > 1 && (
                  <div className="flex flex-col space-y-1 pt-1">
                    <button
                      disabled={!hasPrev}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (hasPrev) handleOpenReel(reels[activeIndex - 1]);
                      }}
                      className={`w-8 h-8 rounded-full bg-black/60 border border-white/10 text-white flex items-center justify-center ${
                        !hasPrev ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/20'
                      }`}
                      title="Previous Reel"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      disabled={!hasNext}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (hasNext) handleOpenReel(reels[activeIndex + 1]);
                      }}
                      className={`w-8 h-8 rounded-full bg-black/60 border border-white/10 text-white flex items-center justify-center ${
                        !hasNext ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/20'
                      }`}
                      title="Next Reel"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom Caption & Audio Metadata */}
              <div className="absolute bottom-4 left-4 right-16 z-20 pointer-events-auto space-y-2">
                <p className="text-xs sm:text-sm text-white font-medium drop-shadow-md leading-snug line-clamp-3">
                  {activeReel.caption}
                </p>
                <div className="flex items-center space-x-2 text-[11px] text-slate-300 font-semibold drop-shadow">
                  <Film className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Original Reel • {profile.name}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      
      {/* QR Code & Printable Business Counter Stand Modal */}
      {qrModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto counter-stand-modal">
          <div className="w-full max-w-sm glass-panel p-6 rounded-3xl border border-slate-800 text-center space-y-4 my-auto counter-stand-panel">
            {/* Printable Counter Stand Card */}
            <div className="bg-white text-slate-900 p-6 rounded-2xl shadow-2xl border-4 border-slate-900 mx-auto text-center counter-stand-card">
              <div className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-300 mb-2">
                {CATEGORY_ICONS[profile.category] || '🏷️'} {profile.category || 'Digital Identity'}
              </div>
              <h3 className="text-xl font-black text-slate-950 leading-tight">
                {profile.name}
              </h3>
              {profile.subCategory && (
                <p className="text-xs font-semibold text-slate-600 mt-0.5 mb-3">
                  {profile.subCategory}
                </p>
              )}

              <div className="p-3 bg-white border-2 border-slate-200 rounded-2xl inline-block shadow-inner mb-3">
                <QRCodeImage
                  value={`${window.location.origin}/p/${profile.username}`}
                  size={192}
                  alt="Profile QR Code"
                  className="w-48 h-48 mx-auto"
                />
              </div>

              <p className="text-xs font-black text-slate-900 uppercase tracking-wide">
                📱 Scan to View Services & Contact
              </p>
              <p className="text-[11px] text-slate-600 font-mono mt-0.5">
                {window.location.origin}/p/{profile.username}
              </p>

              {profile.businessDetails?.timing && (
                <p className="text-[10px] text-slate-500 font-medium mt-2 pt-2 border-t border-slate-200">
                  ⏰ {profile.businessDetails.timing}
                </p>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center gap-2 pt-1 print-hide">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md"
              >
                <span>🖨️ Print Counter Stand</span>
              </button>
              <button
                onClick={() => setQrModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Report Modal */}
      {reportModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white">Report Profile</h3>
            <p className="text-xs text-slate-400">
              Help us maintain a safe community. Describe your concern regarding this profile.
            </p>

            {reportSent ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs text-center">
                Report submitted to moderators. Thank you.
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-4">
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Impersonation, inappropriate content, fake details..."
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
                <div className="flex items-center justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setReportModal(false)}
                    className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Visitor Direct Inquiry Modal */}
      <InquiryModal
        isOpen={inquiryModal}
        onClose={() => setInquiryModal(false)}
        username={profile.username}
        creatorName={profile.name}
        accentBg={currentTheme.accentBg}
      />

      {/* Appointment Booking Modal */}
      <BookingModal
        isOpen={bookingModal}
        onClose={() => setBookingModal(false)}
        profile={profile}
        services={serviceItems}
      />

      {/* Client Review Modal */}
      <ReviewModal
        isOpen={reviewModal}
        onClose={() => setReviewModal(false)}
        username={profile.username}
        creatorName={profile.name}
        onReviewSubmitted={(newReview) => {
          if (newReview) {
            setTestimonials((prev) => [newReview, ...prev]);
          } else {
            fetchPublicProfile();
          }
        }}
      />

      {/* Desktop Floating Sticky Call & WhatsApp Pills */}
      <div className="hidden sm:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-2.5 print-hide">
        {profile.contactDetails?.phone && (
          <a
            href={`tel:${profile.contactDetails.phone}`}
            onClick={() => handleTrackClick('Floating Call Pill', `tel:${profile.contactDetails.phone}`)}
            className="px-4 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xl border border-slate-700 flex items-center space-x-2 transition-all hover:scale-105"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Call</span>
          </a>
        )}
        {(profile.contactDetails?.whatsapp || profile.businessDetails?.whatsappNumber) && (
          <a
            href={`https://wa.me/${(profile.contactDetails?.whatsapp || profile.businessDetails?.whatsappNumber).replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => handleTrackClick('Floating WhatsApp Pill', 'https://wa.me')}
            className="px-4 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-xl flex items-center space-x-2 transition-all hover:scale-105"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>
        )}
      </div>

      {/* Sticky Mobile Action Rail */}
      <div className={`sm:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-2xl border-t px-4 py-3 shadow-[0_-10px_25px_rgba(0,0,0,0.25)] flex items-center justify-between gap-2 print-hide ${currentTheme.headerBg}`}>
        {/* Direct Chat CTA */}
        <Link
          to={`/messages/${profile.username}`}
          className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-black text-xs shadow-lg flex items-center justify-center space-x-1.5 active:scale-95 transition-transform"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Chat</span>
        </Link>

        {/* Get in Touch CTA */}
        <button
          onClick={() => setInquiryModal(true)}
          className={`flex-1 py-2.5 rounded-xl ${currentTheme.accentBg} font-black text-xs shadow-lg flex items-center justify-center space-x-1.5 active:scale-95 transition-transform`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Inquiry</span>
        </button>

        {/* Save Contact vCard */}
        <a
          href={`/api/v1/profiles/${profile.username}/vcard`}
          download={`${profile.username}.vcf`}
          onClick={() => {
            handleTrackClick('Mobile Rail vCard', `/api/v1/profiles/${profile.username}/vcard`);
            toast.success('Downloading contact card...');
          }}
          className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs border border-slate-700 flex items-center space-x-1"
          title="Save Contact"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>Save</span>
        </a>

        {/* Direct Call / WhatsApp */}
        {profile.contactDetails?.phone ? (
          <a
            href={`tel:${profile.contactDetails.phone}`}
            onClick={() => handleTrackClick('Mobile Rail Call', `tel:${profile.contactDetails.phone}`)}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700"
            title="Call"
          >
            <Phone className="w-4 h-4" />
          </a>
        ) : profile.contactDetails?.whatsapp ? (
          <a
            href={`https://wa.me/${profile.contactDetails.whatsapp.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => handleTrackClick('Mobile Rail WhatsApp', 'https://wa.me')}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-400 border border-slate-700"
            title="WhatsApp"
          >
            <MessageSquare className="w-4 h-4" />
          </a>
        ) : null}

        {/* Share / QR */}
        <button
          onClick={() => setQrModal(true)}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
          title="QR Code"
        >
          <QrCode className="w-4 h-4" />
        </button>
      </div>

      {/* Boost Post Confirmation Modal */}
      {boostModalReel && (
        <BoostReelModal
          reel={boostModalReel}
          onClose={() => setBoostModalReel(null)}
          onBoosted={(boostedReel) => {
            setReels((prev) =>
              prev.map((r) =>
                r._id === boostedReel._id
                  ? {
                      ...r,
                      boostCount: boostedReel.boostCount,
                      boostedUntil: boostedReel.boostedUntil,
                      isBoosted: true,
                    }
                  : r
              )
            );
            setActiveReel((prev) =>
              prev && prev._id === boostedReel._id
                ? {
                    ...prev,
                    boostCount: boostedReel.boostCount,
                    boostedUntil: boostedReel.boostedUntil,
                    isBoosted: true,
                  }
                : prev
            );
          }}
        />
      )}
    </div>
  );
};

export default PublicProfilePage;
