import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  MessageSquare,
  Download,
  Share2,
  QrCode,
  Phone,
  Clock,
  Star,
  ExternalLink,
  CheckCircle,
  Copy,
  Check,
} from 'lucide-react';
import { CATEGORY_ICONS } from './profileThemes';

const ProfileHero = ({
  profile,
  brandDisplayName,
  currentTheme,
  domainCfg,
  allDomainSpecs,
  avgRating,
  testimonialsCount,
  activeTab,
  setActiveTab,
  onOpenBooking,
  onOpenQr,
  onShare,
  onTrackClick,
  onSaveContactToast,
}) => {
  const [copiedHandle, setCopiedHandle] = useState(false);
  const whatsappNumber = profile.contactDetails?.whatsapp || profile.businessDetails?.whatsappNumber;

  const handleCopyUsername = () => {
    navigator.clipboard?.writeText(`@${profile.username}`);
    setCopiedHandle(true);
    setTimeout(() => setCopiedHandle(false), 1800);
  };

  return (
    <section
      id="site-hero"
      className={`relative overflow-hidden border-b ${currentTheme.divider} bg-gradient-to-b ${currentTheme.wrapper} profile-hero-section`}
    >
      {profile.businessDetails?.coverPhotoUrl && (
        <img
          src={profile.businessDetails.coverPhotoUrl}
          alt={brandDisplayName}
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
            currentTheme.isLight ? 'opacity-10' : 'opacity-15'
          }`}
        />
      )}
      <div
        className={`absolute -top-24 left-1/3 w-[36rem] h-72 bg-gradient-to-b ${currentTheme.glow} to-transparent blur-3xl pointer-events-none`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Focused Identity, Value Prop & 2 Primary CTAs */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {profile.category && (
                <span
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border inline-flex items-center space-x-1.5 ${
                    currentTheme.isLight
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                  }`}
                >
                  <span>{CATEGORY_ICONS[profile.category] || domainCfg.icon || '🏷️'}</span>
                  <span>
                    {profile.category === 'Custom Category'
                      ? profile.customCategory || 'Custom'
                      : profile.category}
                  </span>
                </span>
              )}
              {profile.subCategory && (
                <span className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${currentTheme.pillBg}`}>
                  {profile.subCategory}
                </span>
              )}
              {profile.city && (
                <span className={`px-3 py-1.5 rounded-full text-xs font-medium border inline-flex items-center space-x-1 ${currentTheme.pillBg}`}>
                  <MapPin className={`w-3.5 h-3.5 ${currentTheme.accentText}`} />
                  <span>{profile.city}</span>
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              <h1 className={`text-3xl sm:text-5xl font-black tracking-tight leading-[1.12] ${currentTheme.heading}`}>
                {profile.businessDetails?.heroHeadline || brandDisplayName}
              </h1>
              {profile.businessDetails?.tagline && (
                <p className={`text-base sm:text-lg font-semibold ${currentTheme.accentText}`}>
                  {profile.businessDetails.tagline}
                </p>
              )}
            </div>

            {profile.bio && (
              <p className={`text-sm sm:text-base leading-relaxed max-w-2xl ${currentTheme.bodyText}`}>
                {profile.bio}
              </p>
            )}

            {allDomainSpecs.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {allDomainSpecs.slice(0, 3).map((spec, sIdx) => (
                  <span
                    key={sIdx}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center space-x-1.5 ${currentTheme.subCard}`}
                  >
                    <span>{spec.icon}</span>
                    <span className={currentTheme.mutedText}>{spec.label}:</span>
                    <span className={`font-bold ${currentTheme.heading}`}>{spec.value}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Focused Primary + Secondary CTAs + Compact Utilities */}
            <div className="flex flex-wrap items-center gap-3 pt-1 print-hide">
              <button
                type="button"
                onClick={onOpenBooking}
                className={`px-5 sm:px-6 py-3 rounded-xl ${currentTheme.accentBg} font-extrabold text-xs sm:text-sm shadow-lg flex items-center space-x-2 transition-all duration-200 hover:-translate-y-0.5 active:scale-95`}
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>{domainCfg.heroCtaLabel}</span>
              </button>

              <Link
                to={`/messages/${profile.username}`}
                className={`px-5 py-3 rounded-xl border font-bold text-xs sm:text-sm flex items-center space-x-2 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 ${currentTheme.pillBg}`}
              >
                <MessageSquare className={`w-4 h-4 shrink-0 ${currentTheme.accentText}`} />
                <span>Live Chat</span>
              </Link>

              <div className="flex items-center gap-2">
                <a
                  href={`/api/v1/profiles/${profile.username}/vcard`}
                  download={`${profile.username}.vcf`}
                  onClick={() => {
                    onTrackClick('vCard Download', `/api/v1/profiles/${profile.username}/vcard`);
                    onSaveContactToast();
                  }}
                  title="Save Contact (.vcf)"
                  className={`px-3.5 py-3 rounded-xl border text-xs font-bold inline-flex items-center space-x-1.5 transition-all ${currentTheme.pillBg}`}
                >
                  <Download className={`w-4 h-4 ${currentTheme.accentText}`} />
                  <span className="hidden sm:inline">Save</span>
                </a>
                <button
                  type="button"
                  onClick={onShare}
                  title="Share Profile"
                  className={`p-3 rounded-xl border transition-all ${currentTheme.pillBg}`}
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenQr}
                  title="QR Code"
                  className={`p-3 rounded-xl border transition-all ${currentTheme.pillBg}`}
                >
                  <QrCode className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Bento Trust & Quick Connect Card (No Duplicate Bio/Avatar) */}
          <div className={`lg:col-span-5 rounded-3xl border backdrop-blur-xl overflow-hidden shadow-xl transition-all duration-300 hover:shadow-2xl ${currentTheme.card}`}>
            {profile.businessDetails?.coverPhotoUrl && (
              <div className={`h-44 sm:h-48 w-full overflow-hidden border-b ${currentTheme.divider}`}>
                <img
                  src={profile.businessDetails.coverPhotoUrl}
                  alt={brandDisplayName}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-5 sm:p-6 space-y-4">
              {/* Bento Mini Stats Row */}
              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3.5 rounded-2xl border ${currentTheme.subCard}`}>
                  <div className="flex items-center space-x-1.5 text-amber-400">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span className={`text-sm font-black ${currentTheme.heading}`}>
                      {avgRating ? `${avgRating} / 5.0` : 'Verified'}
                    </span>
                  </div>
                  <p className={`text-[11px] mt-0.5 ${currentTheme.mutedText}`}>
                    {testimonialsCount > 0 ? `${testimonialsCount} Client Reviews` : 'Official Profile'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyUsername}
                  title="Copy handle"
                  className={`p-3.5 rounded-2xl border text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-95 ${currentTheme.subCard}`}
                >
                  <div className="flex items-center justify-between space-x-1.5">
                    <div className="flex items-center space-x-1.5 min-w-0">
                      <CheckCircle className={`w-4 h-4 shrink-0 ${currentTheme.accentText}`} />
                      <span className={`text-sm font-black truncate ${currentTheme.heading}`}>
                        @{profile.username}
                      </span>
                    </div>
                    {copiedHandle ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Copy className={`w-3.5 h-3.5 shrink-0 opacity-60 ${currentTheme.mutedText}`} />
                    )}
                  </div>
                  <p className={`text-[11px] mt-0.5 ${currentTheme.mutedText}`}>
                    {copiedHandle ? 'Handle copied!' : profile.profileType || 'Public Profile'}
                  </p>
                </button>
              </div>

              {/* Hours & Address */}
              {(profile.businessDetails?.timing || profile.businessDetails?.address) && (
                <div className={`p-3.5 rounded-2xl border space-y-2.5 text-xs ${currentTheme.subCard}`}>
                  {profile.businessDetails?.timing && (
                    <div className={`flex items-start space-x-2 ${currentTheme.bodyText}`}>
                      <Clock className={`w-4 h-4 shrink-0 mt-0.5 ${currentTheme.accentText}`} />
                      <span>{profile.businessDetails.timing}</span>
                    </div>
                  )}
                  {profile.businessDetails?.address && (
                    <div className={`flex items-start space-x-2 ${currentTheme.bodyText}`}>
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                      <span>
                        {profile.businessDetails.address}
                        {profile.businessDetails.googleMapsUrl && (
                          <a
                            href={profile.businessDetails.googleMapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex items-center space-x-0.5 font-bold ml-1.5 hover:underline ${currentTheme.accentText}`}
                          >
                            <span>Map</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Direct Connect Buttons */}
              {(profile.contactDetails?.phone || whatsappNumber) && (
                <div className="grid grid-cols-2 gap-2.5 print-hide">
                  {profile.contactDetails?.phone && (
                    <a
                      href={`tel:${profile.contactDetails.phone}`}
                      onClick={() => onTrackClick('Phone Call', `tel:${profile.contactDetails.phone}`)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors ${currentTheme.pillBg}`}
                    >
                      <Phone className={`w-3.5 h-3.5 ${currentTheme.accentText}`} />
                      <span>Call Now</span>
                    </a>
                  )}
                  {whatsappNumber && (
                    <a
                      href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => onTrackClick('WhatsApp Message', 'https://wa.me')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors ${
                        currentTheme.isLight
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-emerald-600/20 hover:bg-emerald-600/30 border-emerald-500/30 text-emerald-300'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {activeTab === 'reels' && (
          <div className={`flex items-center justify-between border-t mt-8 pt-4 print-hide ${currentTheme.divider}`}>
            <span className={`text-xs font-bold ${currentTheme.mutedText}`}>Viewing Media &amp; Reels Gallery</span>
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${currentTheme.pillBg}`}
            >
              ← Back to Full Profile
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProfileHero;
