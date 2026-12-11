import React from 'react';
import { CheckCircle, Phone, QrCode, Share2, Sun, Moon } from 'lucide-react';
import { getProfileAvatar } from '../../utils/avatar';

const ProfileHeader = ({
  profile,
  brandDisplayName,
  currentTheme,
  domainCfg,
  activeTab,
  setActiveTab,
  activeSection = 'site-hero',
  scrollToSection,
  hasPortfolioSections,
  reelsCount,
  reviewsCount,
  onOpenBooking,
  onOpenQr,
  onShare,
  onTrackClick,
  isLightMode,
  onToggleLightMode,
}) => {
  const navItems = [
    { id: 'site-hero', label: 'Overview', show: true, isTab: 'overview' },
    { id: 'site-about', label: 'About', show: true },
    { id: 'site-services', label: 'Services', show: true },
    { id: 'site-sections', label: 'Portfolio', show: hasPortfolioSections },
    { id: 'reels', label: `Reels (${reelsCount})`, show: reelsCount > 0, isTab: 'reels' },
    { id: 'site-reviews', label: `Reviews (${reviewsCount})`, show: true },
    { id: 'site-contact', label: 'Contact', show: true },
  ].filter((item) => item.show);

  return (
    <header className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl ${currentTheme.headerBg} print-hide`}>
      {/* Primary Minimal Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setActiveTab('overview');
            scrollToSection('site-hero');
          }}
          className="flex items-center space-x-3 min-w-0 text-left group"
        >
          <img
            src={getProfileAvatar(profile.photoUrl, brandDisplayName)}
            alt={brandDisplayName}
            className={`w-9 h-9 rounded-xl object-cover ring-2 shrink-0 group-hover:scale-105 transition-transform ${currentTheme.ring}`}
          />
          <div className="min-w-0">
            <div className="flex items-center space-x-1.5">
              <span className={`text-sm sm:text-base font-black truncate ${currentTheme.heading}`}>
                {brandDisplayName}
              </span>
              <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${currentTheme.accentText}`} />
            </div>
            <p className={`text-[11px] truncate ${currentTheme.mutedText}`}>
              {profile.subCategory || profile.category || 'Official Profile'}
            </p>
          </div>
        </button>

        {/* Compact Right Actions */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLightMode}
            title={isLightMode ? 'Switch to Profile Theme' : 'Preview Clean Light Mode'}
            className={`p-2 rounded-xl border text-xs font-bold transition-colors ${currentTheme.pillBg}`}
            aria-label="Toggle light or dark theme"
          >
            {isLightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {profile.contactDetails?.phone && (
            <a
              href={`tel:${profile.contactDetails.phone}`}
              onClick={() => onTrackClick('Header Phone Call', `tel:${profile.contactDetails.phone}`)}
              className={`hidden sm:inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors ${currentTheme.pillBg}`}
            >
              <Phone className={`w-3.5 h-3.5 ${currentTheme.accentText}`} />
              <span>Call</span>
            </a>
          )}

          <button
            type="button"
            onClick={onShare}
            title="Share Profile"
            className={`hidden sm:inline-flex p-2 rounded-xl border transition-colors ${currentTheme.pillBg}`}
            aria-label="Share profile"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenQr}
            title="QR Code"
            className={`p-2 rounded-xl border transition-colors ${currentTheme.pillBg}`}
            aria-label="Open QR Code"
          >
            <QrCode className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenBooking}
            className={`px-3.5 sm:px-4 py-2 rounded-xl ${currentTheme.accentBg} text-xs font-extrabold shadow-md transition-all`}
          >
            {domainCfg.heroCtaLabel}
          </button>
        </div>
      </div>

      {/* Sticky Horizontal Section Pill Bar */}
      <div className={`border-t ${currentTheme.pillBarBg}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2 overflow-x-auto scrollbar-none">
          {navItems.map((item) => {
            const isSelected =
              activeTab === 'reels'
                ? item.isTab === 'reels'
                : item.id === activeSection;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.isTab === 'reels') {
                    setActiveTab('reels');
                  } else {
                    setActiveTab('overview');
                    scrollToSection(item.id);
                  }
                }}
                className={`px-3.5 py-1.5 rounded-full border text-xs font-bold whitespace-nowrap transition-all duration-200 active:scale-95 ${
                  isSelected ? `${currentTheme.pillActive} shadow-sm` : currentTheme.pillBg
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

export default ProfileHeader;
