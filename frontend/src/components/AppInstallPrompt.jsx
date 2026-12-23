import React, { useState } from 'react';
import { Smartphone, Download, ExternalLink, Copy, Check, X, Gift } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  isAndroidBrowser,
  buildPlayStoreUrl,
  buildAndroidIntentUrl,
  buildCustomSchemeUrl,
} from '../utils/appRedirect';

const AppInstallPrompt = ({
  mode = 'profile',
  variant = 'banner',
  title,
  subtitle,
  appPath = '',
  referrerCode = '',
  onDismiss,
  dismissLabel = 'Continue on Web',
  className = '',
}) => {
  const { isLight } = useTheme();
  const [copied, setCopied] = useState(false);

  const android = isAndroidBrowser();
  const cleanRef = String(referrerCode || '').trim().toUpperCase();
  const playStoreUrl = buildPlayStoreUrl(cleanRef ? { ref: cleanRef } : {});
  const openInAppUrl = android
    ? buildAndroidIntentUrl(appPath, playStoreUrl)
    : buildCustomSchemeUrl(appPath);

  const defaultCopy = {
    profile: {
      title: 'Open in ProfileGO App',
      subtitle: 'Get instant messaging, saved contacts, reels, and the full native experience.',
    },
    reel: {
      title: 'Watch in ProfileGO App',
      subtitle: 'App not installed? Install ProfileGO from Google Play to watch and share reels smoothly.',
    },
    invite: {
      title: 'You are invited to ProfileGO',
      subtitle: 'Install the ProfileGO app from Google Play and use the referral code below for 25 free coins.',
    },
    download: {
      title: 'Get the ProfileGO App',
      subtitle: 'Open profiles, reels, and invitations directly inside the Android app.',
    },
  };

  const resolvedTitle = title || defaultCopy[mode]?.title || defaultCopy.download.title;
  const resolvedSubtitle = subtitle || defaultCopy[mode]?.subtitle || defaultCopy.download.subtitle;

  const handleCopyCode = () => {
    if (!cleanRef || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(cleanRef).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const surfaceClasses = isLight
    ? 'bg-white border-emerald-200 text-slate-900 shadow-lg shadow-slate-900/10'
    : 'bg-slate-900 border-emerald-500/35 text-white shadow-2xl shadow-black/40';
  const mutedText = isLight ? 'text-slate-600' : 'text-slate-300';
  const subtleBtn = isLight
    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
    : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700';

  if (variant === 'banner') {
    return (
      <div
        className={`w-full border px-3.5 py-2.5 flex items-center justify-between gap-2.5 ${
          isLight
            ? 'bg-emerald-50 border-emerald-200 text-slate-900'
            : 'bg-emerald-500/15 border-emerald-500/35 text-white'
        } ${className}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/logo-full.png"
            alt="ProfileGO"
            className="w-8 h-8 rounded-lg object-cover shrink-0 ring-1 ring-emerald-500/40"
          />
          <div className="min-w-0">
            <p className={`text-xs font-extrabold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {resolvedTitle}
            </p>
            <p className={`text-[11px] truncate ${isLight ? 'text-emerald-800' : 'text-emerald-200'}`}>
              {resolvedSubtitle}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <a
            href={openInAppUrl}
            className="px-2.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-extrabold shadow-sm whitespace-nowrap"
          >
            Open App
          </a>
          <a
            href={playStoreUrl}
            target={android ? undefined : '_blank'}
            rel={android ? undefined : 'noopener noreferrer'}
            className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap ${subtleBtn}`}
          >
            Install
          </a>
        </div>
      </div>
    );
  }

  const cardBody = (
    <div className={`relative w-full rounded-3xl border p-5 sm:p-6 ${surfaceClasses} ${variant === 'card' ? className : ''}`}>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close"
          className={`absolute top-3.5 right-3.5 p-1.5 rounded-full transition-colors ${
            isLight ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-900' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      )}

      <div className="flex items-center gap-3.5 pr-7">
        <img
          src="/logo-full.png"
          alt="ProfileGO"
          className="w-12 h-12 rounded-2xl object-cover shrink-0 ring-2 ring-emerald-500/40 shadow-md"
        />
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-500 mb-0.5">
            {mode === 'invite' ? <Gift className="w-3 h-3" /> : <Smartphone className="w-3 h-3" />}
            <span>ProfileGO Android App</span>
          </div>
          <h3 className={`text-base sm:text-lg font-extrabold leading-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {resolvedTitle}
          </h3>
        </div>
      </div>

      <p className={`text-xs sm:text-sm leading-relaxed mt-3 ${mutedText}`}>
        {resolvedSubtitle}
      </p>

      {cleanRef && (
        <div
          className={`mt-3.5 px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-3 ${
            isLight
              ? 'bg-amber-50 border-amber-300'
              : 'bg-amber-500/10 border-amber-500/35'
          }`}
        >
          <div className="min-w-0">
            <p className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-amber-800' : 'text-amber-300'}`}>
              Referral Code
            </p>
            <p className={`text-base font-black tracking-widest font-mono truncate ${isLight ? 'text-amber-900' : 'text-amber-300'}`}>
              {cleanRef}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      )}

      <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
        <a
          href={playStoreUrl}
          target={android ? undefined : '_blank'}
          rel={android ? undefined : 'noopener noreferrer'}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-extrabold shadow-lg shadow-emerald-500/20 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Install on Google Play</span>
        </a>
        <a
          href={openInAppUrl}
          className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-bold transition-colors ${subtleBtn}`}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Open in App</span>
        </a>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className={`mt-3 w-full py-2 text-xs font-semibold transition-colors ${
            isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
          }`}
        >
          {dismissLabel}
        </button>
      )}
    </div>
  );

  if (variant === 'modal') {
    return (
      <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-4 print-hide">
        <div className="w-full max-w-md animate-slide-up">
          {cardBody}
        </div>
      </div>
    );
  }

  return cardBody;
};

export default AppInstallPrompt;
