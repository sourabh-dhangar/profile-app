import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Film,
  UserPlus,
  ShieldCheck,
  Smartphone,
  ExternalLink,
  Layers,
  Cpu,
} from 'lucide-react';
import GooglePlayBadge from './GooglePlayBadge';
import {
  PLAY_STORE_URL,
  EXPO_PROJECT_URL,
  EXPO_BUILDS_URL,
  APP_VERSION,
} from '../config/appLinks';

const Footer = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/80 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-slate-800/80 text-left">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-3.5">
              <img
                src="/logo-full.png"
                alt="ProfileGO"
                className="w-12 h-12 rounded-2xl object-cover ring-2 ring-amber-400/50 shadow-xl shadow-amber-500/20 shrink-0"
              />
              <div>
                <p className="text-lg font-black text-white tracking-tight">
                  Profile<span className="text-amber-400">GO</span>
                </p>
                <p className="text-[11px] text-emerald-400 font-semibold tracking-wider uppercase">
                  MY WEBSITE • MY IDENTITY
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Break the website trap forever. Launch a fast, mobile-ready website with ₹0 domain fees, ₹0 hosting bills, and ₹0 yearly renewals—complete with instant WhatsApp leads, QR stands, and 60s video reels.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">Platform</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link to="/discover" className="group inline-flex items-center space-x-2 hover:text-emerald-400 transition-colors">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                    <Compass className="w-3.5 h-3.5" />
                  </span>
                  <span>Discover Creators &amp; Pros</span>
                </Link>
              </li>
              <li>
                <Link to="/reels" className="group inline-flex items-center space-x-2 hover:text-teal-400 transition-colors">
                  <span className="w-6 h-6 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 group-hover:scale-105 transition-transform">
                    <Film className="w-3.5 h-3.5" />
                  </span>
                  <span>60s Video Reels</span>
                </Link>
              </li>
              <li>
                <Link to="/login" className="group inline-flex items-center space-x-2 hover:text-amber-400 transition-colors">
                  <span className="w-6 h-6 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                    <UserPlus className="w-3.5 h-3.5" />
                  </span>
                  <span>Create Free Profile</span>
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="group inline-flex items-center space-x-2 hover:text-sky-400 transition-colors">
                  <span className="w-6 h-6 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </span>
                  <span>Privacy Policy &amp; Data Safety</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Mobile App & Promise */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center space-x-1.5">
              <Smartphone className="w-3.5 h-3.5" />
              <span>Free Forever &amp; Mobile</span>
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="pb-1">
                <GooglePlayBadge
                  href={PLAY_STORE_URL}
                  meta={`${APP_VERSION} • Android App`}
                  compact
                  className="w-full sm:w-auto"
                />
              </li>
              <li>
                <Link
                  to="/login?mode=wizard"
                  className="group inline-flex items-center space-x-2 hover:text-emerald-300 transition-colors"
                >
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                    <Layers className="w-3.5 h-3.5" />
                  </span>
                  <span>Launch Free Lifetime Website</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/discover"
                  className="group inline-flex items-center space-x-2 hover:text-white transition-colors"
                >
                  <span className="w-6 h-6 rounded-lg bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-slate-300 group-hover:border-emerald-500/40 transition-colors">
                    <Cpu className="w-3.5 h-3.5" />
                  </span>
                  <span>Browse Live Websites</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Line */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ProfileGO. Free Lifetime Websites — ₹0 Domain, ₹0 Hosting, ₹0 Renewals.</p>
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1.5 text-emerald-400/80">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Always Free &amp; Online</span>
            </span>
            <span>Web &amp; Android Ready</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
