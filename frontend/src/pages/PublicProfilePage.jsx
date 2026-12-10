import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import { getProfileAvatar } from '../utils/avatar';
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
} from 'lucide-react';
import InquiryModal from '../components/InquiryModal';
import BookingModal from '../components/BookingModal';
import ReviewModal from '../components/ReviewModal';
import { useToast } from '../components/Toast';
import { getDomainConfig } from '../config/domainConfig';
import QRCodeImage from '../components/QRCodeImage';


const CATEGORY_ICONS = {
  'Real Estate': '🏢',
  'Jobs & Employment': '💼',
  'Custom Category': '✨',
  'IT & Software': '💻',
  'Finance & Accounting': '📊',
  'Salon & Beauty': '💇',
  'Fitness & Health': '🏋️',
  'Doctor & Clinic': '🩺',
  'Restaurant & Food': '🍕',
  'Professional Services': '⚖️',
  'Education & Coaching': '🎓',
  'Retail & Commerce': '🛍️',
  'Content Creator & Artist': '🎨',
  'Other Business': '🏢',
};

const THEMES = {
  'default': {
    wrapper: 'from-slate-900/30 to-slate-950/80',
    glow: 'from-emerald-500/20',
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950',
    accentBorder: 'border-emerald-500/20',
    ring: 'ring-emerald-500/20 shadow-emerald-500/10',
    card: 'border-slate-800/80 bg-slate-900/50',
  },
  'dark-neon': {
    wrapper: 'from-purple-950/30 to-slate-950/90',
    glow: 'from-fuchsia-500/25',
    accentText: 'text-fuchsia-400',
    accentBg: 'bg-fuchsia-500 hover:bg-fuchsia-400 text-white',
    accentBorder: 'border-fuchsia-500/30',
    ring: 'ring-fuchsia-500/30 shadow-fuchsia-500/20',
    card: 'border-fuchsia-900/40 bg-purple-950/30',
  },
  'minimalist-luxe': {
    wrapper: 'from-amber-950/20 to-black',
    glow: 'from-amber-400/20',
    accentText: 'text-amber-300',
    accentBg: 'bg-amber-400 hover:bg-amber-300 text-slate-950',
    accentBorder: 'border-amber-400/30',
    ring: 'ring-amber-400/30 shadow-amber-400/10',
    card: 'border-zinc-800 bg-zinc-900/60',
  },
  'cyberpunk-emerald': {
    wrapper: 'from-teal-950/30 to-slate-950',
    glow: 'from-cyan-400/25',
    accentText: 'text-cyan-400',
    accentBg: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950',
    accentBorder: 'border-cyan-400/30',
    ring: 'ring-cyan-400/30 shadow-cyan-400/20',
    card: 'border-teal-900/50 bg-teal-950/30',
  },
  'sunset-gradient': {
    wrapper: 'from-rose-950/30 to-slate-950',
    glow: 'from-rose-500/25',
    accentText: 'text-rose-400',
    accentBg: 'bg-rose-500 hover:bg-rose-400 text-white',
    accentBorder: 'border-rose-500/30',
    ring: 'ring-rose-500/30 shadow-rose-500/20',
    card: 'border-rose-900/40 bg-rose-950/30',
  },
};

const PublicProfilePage = () => {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [sections, setSections] = useState([]);
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // overview | reels
  const [showSectionMenu, setShowSectionMenu] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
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
      case 'github': return <Github className="w-3.5 h-3.5 text-slate-100" />;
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
      document.title = 'MyProfile';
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

  const handleShareReel = (reel) => {
    const reelUrl = reel?._id
      ? `${window.location.origin}/reels?reelId=${reel._id}`
      : window.location.href;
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
    if (navigator.share) {
      navigator.share({
        title: `${profile?.name} - MyProfile`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Profile link copied to clipboard!');
    }
  };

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

  const currentTheme = THEMES[profile.theme] || THEMES.default;
  const domainCfg = getDomainConfig(profile.category);
  const domainFieldsObj = profile.businessDetails?.domainFields || {};
  const filledDomainSpecs = domainCfg.fields
    .filter((f) => domainFieldsObj[f.key] && String(domainFieldsObj[f.key]).trim())
    .map((f) => ({ icon: f.icon, label: f.label, value: String(domainFieldsObj[f.key]).trim() }));
  const filledCustomSpecs = (Array.isArray(profile.businessDetails?.customFields) ? profile.businessDetails.customFields : [])
    .filter((f) => f && f.label && f.value)
    .map((f) => ({ icon: f.icon || '✨', label: f.label, value: f.value }));
  const allDomainSpecs = [...filledDomainSpecs, ...filledCustomSpecs];
  const isAndroidBrowser = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
  const playStoreUrl = 'https://play.google.com/store/apps/details?id=com.sourabh.myprofile';
  const openInAppUrl = isAndroidBrowser
    ? `intent://p/${encodeURIComponent(profile.username)}#Intent;scheme=myprofile;package=com.sourabh.myprofile;S.browser_fallback_url=${encodeURIComponent(playStoreUrl)};end`
    : playStoreUrl;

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
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const brandDisplayName = profile.businessDetails?.businessName || profile.name;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col profile-page-content">
      {/* Edge-to-Edge Standalone Website Header */}
      <header className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl bg-slate-950/90 ${currentTheme.accentBorder} print-hide`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo & Name */}
          <button
            type="button"
            onClick={() => { setActiveTab('overview'); setMobileNavOpen(false); scrollToSection('site-hero'); }}
            className="flex items-center space-x-3 min-w-0 text-left group"
          >
            <img
              src={getProfileAvatar(profile.photoUrl, brandDisplayName)}
              alt={brandDisplayName}
              className="w-9 h-9 rounded-xl object-cover ring-2 ring-white/10 shrink-0 group-hover:scale-105 transition-transform"
            />
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5">
                <span className="text-sm sm:text-base font-black text-white truncate">{brandDisplayName}</span>
                <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${currentTheme.accentText}`} />
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                {profile.subCategory || profile.category || 'Official Website'}
              </p>
            </div>
          </button>

          {/* Desktop Website Navigation */}
          <nav className="hidden lg:flex items-center space-x-1 text-xs font-semibold text-slate-300">
            <button
              onClick={() => { setActiveTab('overview'); scrollToSection('site-hero'); }}
              className="px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white transition-colors"
            >
              Home
            </button>
            <button
              onClick={() => { setActiveTab('overview'); scrollToSection('site-about'); }}
              className="px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white transition-colors"
            >
              About Us
            </button>
            <button
              onClick={() => { setActiveTab('overview'); scrollToSection('site-services'); }}
              className="px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white transition-colors"
            >
              Services
            </button>
            {sections.some((s) => !['services', 'skills', 'products', 'rate_card', 'menu'].includes(s.type)) && (
              <button
                onClick={() => { setActiveTab('overview'); scrollToSection('site-sections'); }}
                className="px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white transition-colors"
              >
                Portfolio
              </button>
            )}
            {reels.length > 0 && (
              <button
                onClick={() => setActiveTab('reels')}
                className="px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white transition-colors"
              >
                Media ({reels.length})
              </button>
            )}
            <button
              onClick={() => { setActiveTab('overview'); scrollToSection('site-reviews'); }}
              className="px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white transition-colors"
            >
              Reviews
            </button>
            <button
              onClick={() => { setActiveTab('overview'); scrollToSection('site-contact'); }}
              className="px-3 py-2 rounded-lg hover:bg-white/5 hover:text-white transition-colors"
            >
              Contact
            </button>
          </nav>

          {/* Header Right CTAs + Mobile Hamburger */}
          <div className="flex items-center space-x-2 shrink-0">
            {profile.contactDetails?.phone && (
              <a
                href={`tel:${profile.contactDetails.phone}`}
                onClick={() => handleTrackClick('Header Phone Call', `tel:${profile.contactDetails.phone}`)}
                className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold border border-slate-800 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>Call</span>
              </a>
            )}
            <button
              onClick={() => setBookingModal(true)}
              className={`px-3.5 sm:px-4 py-2 rounded-xl ${currentTheme.accentBg} text-xs font-extrabold shadow-md transition-all`}
            >
              {domainCfg.heroCtaLabel}
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((o) => !o)}
              className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:text-white"
              aria-label="Toggle website menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Website Hamburger Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden border-t border-slate-800 bg-[#020617] px-4 py-4 space-y-1.5 shadow-2xl">
            <button
              onClick={() => { setMobileNavOpen(false); scrollToSection('site-hero'); }}
              className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900/70 text-sm font-semibold text-white"
            >
              Home
            </button>
            <button
              onClick={() => { setMobileNavOpen(false); scrollToSection('site-about'); }}
              className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-slate-900/70 text-sm font-semibold text-slate-300"
            >
              About Us
            </button>
            <button
              onClick={() => { setMobileNavOpen(false); scrollToSection('site-services'); }}
              className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-slate-900/70 text-sm font-semibold text-slate-300"
            >
              Services
            </button>
            {reels.length > 0 && (
              <button
                onClick={() => { setMobileNavOpen(false); setActiveTab('reels'); }}
                className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-slate-900/70 text-sm font-semibold text-slate-300"
              >
                Media &amp; Reels ({reels.length})
              </button>
            )}
            <button
              onClick={() => { setMobileNavOpen(false); scrollToSection('site-reviews'); }}
              className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-slate-900/70 text-sm font-semibold text-slate-300"
            >
              Reviews ({testimonials.length})
            </button>
            <button
              onClick={() => { setMobileNavOpen(false); scrollToSection('site-contact'); }}
              className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-slate-900/70 text-sm font-semibold text-slate-300"
            >
              Contact Us
            </button>
            <div className="pt-2 flex items-center gap-2">
              <Link
                to={`/messages/${profile.username}`}
                onClick={() => setMobileNavOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center text-xs font-bold text-teal-300"
              >
                Live Chat
              </Link>
              <button
                onClick={() => { setMobileNavOpen(false); setQrModal(true); }}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center text-xs font-bold text-slate-200"
              >
                QR Code
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Full-Bleed Website Split Hero Section */}
      <section
        id="site-hero"
        className={`relative overflow-hidden border-b border-slate-800/80 bg-gradient-to-b ${currentTheme.wrapper} profile-hero-section`}
      >
        {profile.businessDetails?.coverPhotoUrl && (
          <img
            src={profile.businessDetails.coverPhotoUrl}
            alt={brandDisplayName}
            className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
          />
        )}
        <div className={`absolute -top-24 left-1/3 w-[36rem] h-72 bg-gradient-to-b ${currentTheme.glow} to-transparent blur-3xl pointer-events-none`} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Website Headline, Value Prop & Primary CTAs */}
            <div className="lg:col-span-7 space-y-6">
              {/* Category & Verified Pill */}
              <div className="flex flex-wrap items-center gap-2">
                {profile.category && (
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 inline-flex items-center space-x-1.5">
                    <span>{CATEGORY_ICONS[profile.category] || domainCfg.icon || '🏷️'}</span>
                    <span>{profile.category === 'Custom Category' ? (profile.customCategory || 'Custom') : profile.category}</span>
                  </span>
                )}
                {profile.subCategory && (
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-900/90 text-slate-200 border border-slate-700/70">
                    {profile.subCategory}
                  </span>
                )}
                {profile.city && (
                  <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-slate-900/70 text-slate-300 border border-slate-800 inline-flex items-center space-x-1">
                    <MapPin className={`w-3.5 h-3.5 ${currentTheme.accentText}`} />
                    <span>{profile.city}</span>
                  </span>
                )}
              </div>

              {/* Large Website Headline */}
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-[1.12]">
                  {profile.businessDetails?.heroHeadline || brandDisplayName}
                </h1>
                {profile.businessDetails?.tagline && (
                  <p className={`text-base sm:text-lg font-semibold ${currentTheme.accentText}`}>
                    {profile.businessDetails.tagline}
                  </p>
                )}
              </div>

              {/* Bio / Intro */}
              {profile.bio && (
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                  {profile.bio}
                </p>
              )}

              {/* Top Domain Spec Pills */}
              {allDomainSpecs.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {allDomainSpecs.slice(0, 2).map((spec, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-950/75 text-slate-200 border border-slate-800 inline-flex items-center space-x-1.5"
                    >
                      <span>{spec.icon}</span>
                      <span className="text-slate-400">{spec.label}:</span>
                      <span className="text-white font-bold">{spec.value}</span>
                    </span>
                  ))}
                </div>
              )}

              {/* Primary Website CTA Buttons */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1 print-hide">
                <button
                  onClick={() => setBookingModal(true)}
                  className={`px-4 sm:px-6 py-3 rounded-xl ${currentTheme.accentBg} font-extrabold text-xs sm:text-sm shadow-lg flex items-center justify-center space-x-2 transition-all transform active:scale-95`}
                >
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span className="truncate">{domainCfg.heroCtaLabel}</span>
                </button>

                <button
                  onClick={() => scrollToSection('site-contact')}
                  className="px-4 sm:px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm border border-slate-700/80 flex items-center justify-center space-x-2 transition-all"
                >
                  <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Contact Us</span>
                </button>

                <Link
                  to={`/messages/${profile.username}`}
                  className="px-4 sm:px-5 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg shadow-teal-500/20 flex items-center justify-center space-x-2 transition-all"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>Live Chat</span>
                </Link>

                <a
                  href={`/api/v1/profiles/${profile.username}/vcard`}
                  download={`${profile.username}.vcf`}
                  onClick={() => {
                    handleTrackClick('vCard Download', `/api/v1/profiles/${profile.username}/vcard`);
                    toast.success('Downloading contact card (.vcf)...');
                  }}
                  className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-xs sm:text-sm border border-slate-700/80 flex items-center justify-center space-x-2 transition-all"
                >
                  <Download className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Save Contact</span>
                </a>
              </div>
            </div>

            {/* Right Column: Brand Showcase Visual & Quick Contact Card */}
            <div className={`lg:col-span-5 rounded-3xl border backdrop-blur-xl overflow-hidden shadow-2xl ${currentTheme.card}`}>
              {profile.businessDetails?.coverPhotoUrl && (
                <div className="h-44 sm:h-52 w-full overflow-hidden border-b border-slate-800/80">
                  <img
                    src={profile.businessDetails.coverPhotoUrl}
                    alt={brandDisplayName}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 space-y-5 bg-slate-950/75">
                <div className="flex items-center space-x-4">
                  <img
                    src={getProfileAvatar(profile.photoUrl, brandDisplayName)}
                    alt={brandDisplayName}
                    className={`w-16 h-16 rounded-2xl object-cover ring-2 bg-slate-900 shrink-0 ${currentTheme.ring}`}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center space-x-1.5">
                      <h2 className="text-lg font-black text-white truncate">{brandDisplayName}</h2>
                      <CheckCircle className={`w-4 h-4 shrink-0 ${currentTheme.accentText}`} />
                    </div>
                    <p className="text-xs text-slate-400 truncate">
                      {profile.subCategory || profile.category || profile.profileType}
                    </p>
                    <p className="text-xs font-extrabold text-amber-400 mt-1">
                      {avgRating ? `★ ${avgRating} / 5.0 (${testimonials.length} Reviews)` : '★ Verified Business'}
                    </p>
                  </div>
                </div>

                {profile.businessDetails?.timing && (
                  <div className="text-xs text-slate-300 flex items-start space-x-2 pt-2 border-t border-slate-800/80">
                    <span className="text-emerald-400 font-bold shrink-0">⏰ Hours:</span>
                    <span>{profile.businessDetails.timing}</span>
                  </div>
                )}

                {profile.businessDetails?.address && (
                  <div className="text-xs text-slate-300 flex items-start space-x-2">
                    <span className="text-amber-400 font-bold shrink-0">📍 Address:</span>
                    <span>
                      {profile.businessDetails.address}
                      {profile.businessDetails.googleMapsUrl && (
                        <a
                          href={profile.businessDetails.googleMapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-400 hover:underline font-bold ml-1.5"
                        >
                          Map ↗
                        </a>
                      )}
                    </span>
                  </div>
                )}

                {/* Quick Direct Links */}
                <div className="flex flex-wrap gap-2 pt-1 print-hide">
                  {profile.contactDetails?.phone && (
                    <a
                      href={`tel:${profile.contactDetails.phone}`}
                      onClick={() => handleTrackClick('Phone Call', `tel:${profile.contactDetails.phone}`)}
                      className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-bold flex items-center justify-center space-x-1.5"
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
                      onClick={() => handleTrackClick('WhatsApp Message', 'https://wa.me')}
                      className="flex-1 py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center space-x-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                  <button
                    onClick={handleShare}
                    className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold flex items-center justify-center space-x-1"
                    title="Share Website"
                  >
                    <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Share</span>
                  </button>
                  <button
                    onClick={() => setQrModal(true)}
                    className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold flex items-center justify-center space-x-1"
                    title="QR Code"
                  >
                    <QrCode className="w-3.5 h-3.5 text-amber-400" />
                    <span>QR</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {activeTab === 'reels' && (
            <div className="flex items-center justify-between border-t border-slate-800/80 mt-8 pt-4 print-hide">
              <span className="text-xs font-bold text-slate-400">Viewing Media &amp; Reels Gallery</span>
              <button
                onClick={() => setActiveTab('overview')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 transition-all"
              >
                ← Back to Full Website
              </button>
            </div>
          )}
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 sm:space-y-14">

      {/* Collapsible Quick Section Navigation Card */}
      <section className={`rounded-2xl sm:rounded-3xl border backdrop-blur-xl p-4 sm:p-5 ${currentTheme.card} print-hide`}>
        <button
          type="button"
          onClick={() => setShowSectionMenu((prev) => !prev)}
          className="w-full flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center space-x-2.5 min-w-0">
            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/15 border border-emerald-500/30 ${currentTheme.accentText}`}>
              Sections
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-white truncate">
              Jump to Profile Section
            </span>
          </div>
          <span className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] font-bold text-slate-300 hover:text-white shrink-0">
            <span>{showSectionMenu ? 'Hide' : 'Show'}</span>
            {showSectionMenu ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </span>
        </button>

        {showSectionMenu && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 mt-4 pt-4 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => scrollToSection('site-about')}
              className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-left transition-all group flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-base">ℹ️</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-white group-hover:text-emerald-300">About Us</p>
                <p className="text-[10px] text-slate-400 truncate">{domainCfg.aboutEyebrow}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('site-services')}
              className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-left transition-all group flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-base">{domainCfg.icon || '🛠️'}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-white group-hover:text-emerald-300">Services</p>
                <p className="text-[10px] text-slate-400 truncate">{domainCfg.servicesHeading}</p>
              </div>
            </button>

            {sections.some((s) => !['services', 'skills', 'products', 'rate_card', 'menu'].includes(s.type)) && (
              <button
                type="button"
                onClick={() => scrollToSection('site-sections')}
                className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-left transition-all group flex flex-col justify-between gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-base">💼</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-white group-hover:text-emerald-300">Work &amp; Projects</p>
                  <p className="text-[10px] text-slate-400 truncate">Portfolio &amp; Track Record</p>
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('reels')}
              className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-left transition-all group flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-base">🎬</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-white group-hover:text-emerald-300">Reels ({reels.length})</p>
                <p className="text-[10px] text-slate-400 truncate">Video Showcase</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('site-reviews')}
              className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-left transition-all group flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-base">⭐</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-white group-hover:text-emerald-300">Reviews ({testimonials.length})</p>
                <p className="text-[10px] text-slate-400 truncate">{avgRating ? `★ ${avgRating} Rating` : 'Client Feedback'}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('site-contact')}
              className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-left transition-all group flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-base">📞</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-white group-hover:text-emerald-300">Contact Us</p>
                <p className="text-[10px] text-slate-400 truncate">Phone, Email &amp; Map</p>
              </div>
            </button>
          </div>
        )}
      </section>

      {/* 2x2 / 4-Col Website Highlights Strip */}
      {(() => {
        const customHighlights =
          Array.isArray(profile.businessDetails?.highlights) && profile.businessDetails.highlights.length > 0
            ? profile.businessDetails.highlights.slice(0, 4)
            : [
                profile.category ? { icon: '🏷️', title: profile.customCategory || profile.category, subtitle: profile.subCategory || profile.profileType || 'Category' } : null,
                profile.city || profile.businessDetails?.timing ? { icon: '📍', title: profile.city || 'Location', subtitle: profile.businessDetails?.timing || 'Active Profile' } : null,
                sections.length > 0 ? { icon: '📑', title: `${sections.length} Modules`, subtitle: 'Portfolio & Details' } : null,
                reels.length > 0 ? { icon: '🎬', title: `${reels.length} Reels`, subtitle: 'Video Showcase' } : null,
              ].filter(Boolean);
        if (customHighlights.length === 0) return null;
        return (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {customHighlights.map((hl, idx) => (
              <div
                key={idx}
                className={`p-4 sm:p-5 rounded-2xl border backdrop-blur-xl ${currentTheme.card} space-y-1.5 min-w-0`}
              >
                <span className="text-xl">{hl.icon || '✨'}</span>
                <h3 className="text-sm font-extrabold text-white break-words">{hl.title}</h3>
                <p className="text-xs text-slate-400 break-words">{hl.subtitle}</p>
              </div>
            ))}
          </section>
        );
      })()}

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
                  <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                    About {profile.businessDetails?.businessName || profile.name}
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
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
                    <span className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold">
                      {profile.subCategory}
                    </span>
                  )}
                  {profile.profileType && (
                    <span className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold">
                      {profile.profileType}
                    </span>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-slate-950/75 border border-slate-800/90 p-5 sm:p-6 space-y-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-800/80 pb-3">
                  {domainCfg.specsHeading}
                </h3>
                <div className="space-y-3 text-xs sm:text-sm">
                  {allDomainSpecs.map((spec, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3 border-b border-slate-800/50 pb-2">
                      <span className="text-slate-400 shrink-0">{spec.icon} {spec.label}</span>
                      <span className="text-white font-semibold sm:text-right break-words">{spec.value}</span>
                    </div>
                  ))}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3 border-b border-slate-800/50 pb-2">
                    <span className="text-slate-400 shrink-0">Location</span>
                    <span className="text-white font-semibold sm:text-right">{profile.city || 'India'}</span>
                  </div>
                  {profile.businessDetails?.timing && (
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3 border-b border-slate-800/50 pb-2">
                      <span className="text-slate-400 shrink-0">Working Hours</span>
                      <span className="text-white font-semibold sm:text-right break-words">{profile.businessDetails.timing}</span>
                    </div>
                  )}
                  {profile.businessDetails?.address && (
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3 border-b border-slate-800/50 pb-2">
                      <span className="text-slate-400 shrink-0">Address</span>
                      <span className="text-slate-200 sm:text-right break-words">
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
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3 border-b border-slate-800/50 pb-2">
                    <span className="text-slate-400 shrink-0">Verification</span>
                    <span className="text-emerald-400 font-bold sm:text-right">Verified Official Profile</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-3">
                    <span className="text-slate-400 shrink-0">Client Rating</span>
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
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                    <div>
                      <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                        {domainCfg.servicesEyebrow}
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-black text-white mt-0.5">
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
                      <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/90 space-y-2">
                        <span className="text-xl">{CATEGORY_ICONS[profile.category] || '✨'}</span>
                        <h3 className="text-base font-extrabold text-white">
                          {profile.subCategory || profile.customCategory || profile.category || 'Consultation & Services'}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                          Direct {profile.category || 'professional'} services and consultations by {profile.name}. Book an appointment or send an inquiry to get started.
                        </p>
                      </div>
                      <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/90 flex flex-col justify-between gap-4">
                        <div className="space-y-1.5">
                          <h3 className="text-base font-extrabold text-white">Custom Requirements & Quotes</h3>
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
                        return (
                        <div key={section._id} className="space-y-3">
                          <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${currentTheme.accentBg}`} />
                            <span>{section.title}</span>
                          </h3>
                          {section.content?.text && (
                            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                              {section.content.text}
                            </p>
                          )}
                          {secImages.length > 0 && (
                            <div className={`grid gap-3 ${secImages.length === 1 ? 'grid-cols-1 max-w-xl' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                              {secImages.map((imgUrl, iIdx) => (
                                <div key={iIdx} className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/70">
                                  <img
                                    src={imgUrl}
                                    alt={`${section.title} ${iIdx + 1}`}
                                    className="w-full h-48 sm:h-56 object-cover"
                                  />
                                </div>
                              ))}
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
                                  className="p-5 rounded-2xl bg-slate-950/75 border border-slate-800/90 hover:border-emerald-500/40 transition-all flex flex-col justify-between gap-3 group"
                                >
                                  <div className="space-y-2">
                                    <div className="flex items-start justify-between gap-2">
                                      <span className="text-sm sm:text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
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
                      return (
                      <section
                        key={section._id}
                        className={`p-6 sm:p-10 rounded-3xl border backdrop-blur-xl space-y-5 ${currentTheme.card}`}
                      >
                        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                          <div>
                            <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                              {section.type?.replace('_', ' ') || 'Section'}
                            </p>
                            <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
                              {section.title}
                            </h2>
                          </div>
                        </div>

                        {section.type === 'experience' ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {section.content?.items?.map((exp, idx) => (
                              <div
                                key={idx}
                                className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/90 space-y-2"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-base font-extrabold text-white">
                                    {typeof exp === 'object' ? exp.role : exp}
                                  </p>
                                  {typeof exp === 'object' && exp.period && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold text-slate-300 shrink-0">
                                      {exp.period}
                                    </span>
                                  )}
                                </div>
                                {typeof exp === 'object' && exp.company && (
                                  <p className={`text-xs font-bold ${currentTheme.accentText}`}>{exp.company}</p>
                                )}
                                {typeof exp === 'object' && exp.description && (
                                  <p className="text-xs text-slate-300 leading-relaxed pt-1">{exp.description}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : section.type === 'portfolio' ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                            {section.content?.items?.map((proj, idx) => (
                              <div
                                key={idx}
                                className="p-5 rounded-2xl bg-slate-950/75 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between gap-3"
                              >
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="text-base font-extrabold text-white">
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
                                    <p className="text-xs text-slate-300 leading-relaxed">{proj.description}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : secImages.length === 1 && section.content?.text ? (
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                            <div className="lg:col-span-7 space-y-4">
                              <p className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
                                {section.content.text}
                              </p>
                              {Array.isArray(section.content?.items) && section.content.items.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {section.content.items.map((item, idx) => (
                                    <span
                                      key={idx}
                                      className="px-3 py-1 rounded-xl bg-slate-950/75 border border-slate-800 text-xs font-semibold text-slate-200"
                                    >
                                      {typeof item === 'object' ? item?.title || item?.name || '' : String(item)}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/70 shadow-lg">
                              <img
                                src={secImages[0]}
                                alt={section.title}
                                className="w-full h-56 sm:h-64 object-cover"
                              />
                            </div>
                          </div>
                        ) : (
                          <>
                            {section.content?.text && (
                              <p className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
                                {section.content.text}
                              </p>
                            )}
                            {Array.isArray(section.content?.items) && section.content.items.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {section.content.items.map((item, idx) => (
                                  <span
                                    key={idx}
                                    className="px-3 py-1 rounded-xl bg-slate-950/75 border border-slate-800 text-xs font-semibold text-slate-200"
                                  >
                                    {typeof item === 'object' ? item?.title || item?.name || '' : String(item)}
                                  </span>
                                ))}
                              </div>
                            )}
                          </>
                        )}
                        {secImages.length > 0 && !(secImages.length === 1 && section.content?.text && section.type !== 'experience' && section.type !== 'portfolio') && (
                          <div className={`grid gap-4 pt-2 ${secImages.length === 1 ? 'grid-cols-1 max-w-2xl' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                            {secImages.map((imgUrl, iIdx) => (
                              <div key={iIdx} className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/70">
                                <img
                                  src={imgUrl}
                                  alt={`${section.title} ${iIdx + 1}`}
                                  className="w-full h-52 sm:h-60 object-cover"
                                />
                              </div>
                            ))}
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
                <div className="border-b border-slate-800/80 pb-4">
                  <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                    Inside Our Space
                  </p>
                  <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
                    Photo Gallery
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {profile.businessDetails.galleryImages.map((img, gIdx) => (
                    <div
                      key={gIdx}
                      className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/70 relative group"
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
                    </div>
                  ))}
                </div>
              </section>
            )}

          {/* Featured Reels Website Preview Strip */}
          {reels.length > 0 && (
            <section className={`p-6 sm:p-8 rounded-3xl border backdrop-blur-xl space-y-5 ${currentTheme.card}`}>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                <div>
                  <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                    Media Showcase
                  </p>
                  <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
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
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
              <div className="space-y-1">
                <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                  Client Trust & Feedback
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl sm:text-3xl font-black text-white">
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
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-400 text-xs font-bold border border-emerald-500/30 transition-all"
              >
                + Write a Review
              </button>
            </div>

            {testimonials.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-slate-400">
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
                    className="p-5 sm:p-6 rounded-2xl bg-slate-950/75 border border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm sm:text-base font-bold text-white">{t.name}</p>
                        {(t.role || t.company) && (
                          <p className="text-[11px] text-slate-400">
                            {[t.role, t.company].filter(Boolean).join(' • ')}
                          </p>
                        )}
                      </div>
                      <span className="text-xs font-extrabold text-amber-400 shrink-0">
                        {'★'.repeat(Number(t.rating) || 5)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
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
                <div className="border-b border-slate-800/80 pb-4">
                  <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                    Contact Us
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                    Get in Touch with {profile.businessDetails?.businessName || profile.name}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs sm:text-sm">
                  {profile.contactDetails?.phone && (
                    <a
                      href={`tel:${profile.contactDetails.phone}`}
                      onClick={() => handleTrackClick('Phone Call', `tel:${profile.contactDetails.phone}`)}
                      className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800 hover:border-emerald-500/40 flex items-center space-x-3 transition-all"
                    >
                      <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Phone</p>
                        <p className="text-white font-semibold truncate">{profile.contactDetails.phone}</p>
                      </div>
                    </a>
                  )}

                  {(profile.contactDetails?.whatsapp || profile.businessDetails?.whatsappNumber) && (
                    <a
                      href={`https://wa.me/${(profile.contactDetails?.whatsapp || profile.businessDetails?.whatsappNumber).replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => handleTrackClick('WhatsApp Message', 'https://wa.me')}
                      className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800 hover:border-emerald-500/40 flex items-center space-x-3 transition-all"
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">WhatsApp</p>
                        <p className="text-emerald-300 font-semibold truncate">
                          {profile.contactDetails?.whatsapp || profile.businessDetails?.whatsappNumber}
                        </p>
                      </div>
                    </a>
                  )}

                  {profile.contactDetails?.email && (
                    <a
                      href={`mailto:${profile.contactDetails.email}`}
                      onClick={() => handleTrackClick('Send Email', `mailto:${profile.contactDetails.email}`)}
                      className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800 hover:border-cyan-500/40 flex items-center space-x-3 transition-all"
                    >
                      <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Email</p>
                        <p className="text-white font-semibold truncate">{profile.contactDetails.email}</p>
                      </div>
                    </a>
                  )}

                  {(profile.businessDetails?.address || profile.city) && (
                    <div className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800 flex items-center space-x-3">
                      <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Location</p>
                        <p className="text-slate-200 font-semibold truncate">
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
                          className="px-4 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 text-slate-200 hover:text-white text-xs font-bold flex items-center space-x-2 transition-all hover:scale-105"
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
              <div className="lg:col-span-5 rounded-2xl bg-slate-950/85 border border-slate-800/90 p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-black text-white">Send a Message</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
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
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-emerald-500"
                      />
                      <input
                        type="tel"
                        placeholder="Phone / WhatsApp"
                        value={contactForm.senderPhone}
                        onChange={(e) => setContactForm({ ...contactForm, senderPhone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={contactForm.senderEmail}
                      onChange={(e) => setContactForm({ ...contactForm, senderEmail: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="text"
                      placeholder="Subject / Service Interested In"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                    <textarea
                      rows={3}
                      required
                      placeholder="Your Message *"
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-emerald-500 resize-none"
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
      <footer className="border-t border-slate-800/80 bg-slate-950/95 py-10 mt-auto print-hide">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center space-x-3">
              <img
                src={getProfileAvatar(profile.photoUrl, brandDisplayName)}
                alt={brandDisplayName}
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-white/10 shrink-0"
              />
              <div>
                <p className="text-sm font-black text-white">{brandDisplayName}</p>
                <p className="text-xs text-slate-400">
                  {profile.subCategory || profile.category || 'Official Website'}{profile.city ? ` • ${profile.city}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-400">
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

          <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <p>© {new Date().getFullYear()} {brandDisplayName}. All rights reserved.</p>
            <Link
              to="/"
              className="hover:text-slate-300 transition-colors"
            >
              Powered by <span className="font-bold text-emerald-400">MyProfile</span>
            </Link>
          </div>
        </div>
      </footer>

      {/* Instagram-Style Reel Video Player Modal */}
      {activeReel && (() => {
        const activeIndex = reels.findIndex((r) => r._id === activeReel._id);
        const hasPrev = activeIndex > 0;
        const hasNext = activeIndex >= 0 && activeIndex < reels.length - 1;
        const reelLiked = !!likedReelMap[activeReel._id];
        const reelLikes = likesCountMap[activeReel._id] ?? activeReel.likesCount ?? 0;

        return (
          <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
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
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-2xl border-t border-slate-800/80 px-4 py-3 shadow-[0_-10px_25px_rgba(0,0,0,0.7)] flex items-center justify-between gap-2 print-hide">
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
    </div>
  );
};

export default PublicProfilePage;
