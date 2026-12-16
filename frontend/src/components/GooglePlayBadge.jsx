import React from 'react';

export const GooglePlayIcon = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.34V3.154c0-.52.226-.994.61-1.34z"
    />
    <path
      fill="#34A853"
      d="M17.248 8.545L13.793 12l3.455 3.455 3.902-2.228c.86-.491.86-1.963 0-2.454l-3.902-2.228z"
    />
    <path
      fill="#FBBC05"
      d="M3.61 22.186L13.793 12l3.455 3.455-12.19 6.963c-.562.321-1.153.175-1.448-.232z"
    />
    <path
      fill="#EA4335"
      d="M17.248 8.545L13.793 12 3.61 1.814c.295-.407.886-.553 1.448-.232l12.19 6.963z"
    />
  </svg>
);

const GooglePlayBadge = ({
  href,
  subtitle = 'GET IT ON',
  title = 'Google Play',
  meta = '',
  className = '',
  compact = false,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={`group inline-flex items-center gap-3 rounded-2xl bg-slate-950 hover:bg-slate-900 text-white border border-slate-700/90 hover:border-emerald-400/70 shadow-xl shadow-emerald-500/15 hover:shadow-emerald-500/25 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
      compact ? 'px-3.5 py-2' : 'px-5 py-3'
    } ${className}`}
  >
    <GooglePlayIcon className={compact ? 'w-5 h-5 shrink-0' : 'w-7 h-7 shrink-0 group-hover:scale-110 transition-transform'} />
    <div className="text-left leading-tight">
      <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-400">
        {subtitle}
      </span>
      <span className={`block font-black tracking-tight text-white ${compact ? 'text-sm' : 'text-base sm:text-lg'}`}>
        {title}
      </span>
      {meta && (
        <span className="block text-[10px] font-medium text-slate-400 mt-0.5">
          {meta}
        </span>
      )}
    </div>
  </a>
);

export default GooglePlayBadge;
