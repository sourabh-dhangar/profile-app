import React from 'react';
import { Play, Film, Heart, ChevronRight } from 'lucide-react';

const ProfileBentoOverview = ({
  profile,
  sections,
  reels,
  currentTheme,
  onOpenReel,
  onViewAllReels,
}) => {
  const customHighlights =
    Array.isArray(profile.businessDetails?.highlights) && profile.businessDetails.highlights.length > 0
      ? profile.businessDetails.highlights.slice(0, 4)
      : [
          profile.category
            ? {
                icon: '🏷️',
                title: profile.customCategory || profile.category,
                subtitle: profile.subCategory || profile.profileType || 'Category',
              }
            : null,
          profile.city || profile.businessDetails?.timing
            ? {
                icon: '📍',
                title: profile.city || 'Location',
                subtitle: profile.businessDetails?.timing || 'Active Profile',
              }
            : null,
          sections.length > 0
            ? { icon: '📑', title: `${sections.length} Modules`, subtitle: 'Portfolio & Details' }
            : null,
          reels.length > 0
            ? { icon: '🎬', title: `${reels.length} Reels`, subtitle: 'Video Showcase' }
            : null,
        ].filter(Boolean);

  return (
    <div className="space-y-8">
      {/* Bento Highlights Strip */}
      {customHighlights.length > 0 && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {customHighlights.map((hl, idx) => (
            <div
              key={idx}
              className={`p-4 sm:p-5 rounded-2xl border backdrop-blur-xl ${currentTheme.card} space-y-1.5 min-w-0 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg`}
            >
              <span className="text-xl">{hl.icon || '✨'}</span>
              <h3 className={`text-sm font-extrabold break-words ${currentTheme.heading}`}>{hl.title}</h3>
              <p className={`text-xs break-words ${currentTheme.mutedText}`}>{hl.subtitle}</p>
            </div>
          ))}
        </section>
      )}

      {/* Inline Reels Preview Strip (Visible immediately in Overview) */}
      {reels.length > 0 && (
        <section className={`p-5 sm:p-7 rounded-3xl border backdrop-blur-xl space-y-4 ${currentTheme.card}`}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center space-x-2.5">
              <div className={`p-2 rounded-xl border ${currentTheme.subCard}`}>
                <Film className={`w-4 h-4 ${currentTheme.accentText}`} />
              </div>
              <div>
                <p className={`text-[11px] font-bold uppercase tracking-widest ${currentTheme.accentText}`}>
                  Video Showcase
                </p>
                <h2 className={`text-lg sm:text-xl font-black ${currentTheme.heading}`}>
                  Featured Reels ({reels.length})
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={onViewAllReels}
              className={`inline-flex items-center space-x-1 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all ${currentTheme.pillBg}`}
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {reels.slice(0, 4).map((reel) => (
              <button
                key={reel._id}
                type="button"
                onClick={() => onOpenReel(reel)}
                className="group relative aspect-[9/14] rounded-2xl overflow-hidden bg-slate-900 border border-slate-800/80 text-left shadow-md hover:-translate-y-1 hover:shadow-xl active:scale-95 transition-all duration-200"
              >
                {reel.thumbnailUrl ? (
                  <img
                    src={reel.thumbnailUrl}
                    alt={reel.caption || 'Reel'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center">
                    <Film className="w-8 h-8 text-slate-600" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-black/55 backdrop-blur-md border border-white/25 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <Play className="w-4 h-4 ml-0.5 fill-white" />
                  </div>
                </div>
                <div className="absolute bottom-2.5 left-2.5 right-2.5 space-y-1">
                  {reel.caption && (
                    <p className="text-[11px] font-bold text-white line-clamp-2 leading-snug">
                      {reel.caption}
                    </p>
                  )}
                  <div className="flex items-center space-x-2 text-[10px] text-slate-300 font-semibold">
                    <span className="inline-flex items-center space-x-1">
                      <Heart className="w-3 h-3 text-rose-400" />
                      <span>{reel.likesCount ?? 0}</span>
                    </span>
                    <span>•</span>
                    <span>{reel.viewsCount ?? 0} views</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProfileBentoOverview;
