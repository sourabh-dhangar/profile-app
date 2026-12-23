import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Smartphone } from 'lucide-react';
import AppInstallPrompt from '../components/AppInstallPrompt';
import { useTheme } from '../context/ThemeContext';
import { attemptAndroidAppRedirect } from '../utils/appRedirect';

const SMART_DOWNLOAD_URL =
  typeof window !== 'undefined' && window.location?.origin
    ? `${window.location.origin}/download`
    : 'https://profilego.in/download';

const AppDownloadRedirectPage = () => {
  const { isLight } = useTheme();

  useEffect(() => {
    // On Android, open the ProfileGO app directly if installed, else go straight to Google Play.
    attemptAndroidAppRedirect('', 'download_app', { fallbackMode: 'playstore' });
  }, []);

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
    SMART_DOWNLOAD_URL
  )}&margin=10`;

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-4">
        <AppInstallPrompt
          mode="download"
          variant="card"
          appPath=""
          title="Download ProfileGO App"
          subtitle="Open shared profiles, reels, and invitations directly inside the app. On Android, tapping Install opens Google Play Store."
        />

        <div
          className={`rounded-3xl border p-5 text-center ${
            isLight
              ? 'bg-white border-slate-200 text-slate-800 shadow-sm'
              : 'bg-slate-900/70 border-slate-800 text-slate-200'
          }`}
        >
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-500 mb-3">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Scan with your phone</span>
          </div>
          <div className="mx-auto w-44 h-44 rounded-2xl bg-white p-2 border border-slate-200 shadow-inner">
            <img
              src={qrUrl}
              alt="Scan to open or install ProfileGO"
              className="w-full h-full object-contain"
            />
          </div>
          <p className={`text-xs mt-3 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            Opens ProfileGO directly if installed, or takes you to Google Play Store.
          </p>
        </div>

        <div className="text-center">
          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
              isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue to ProfileGO Web</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AppDownloadRedirectPage;
