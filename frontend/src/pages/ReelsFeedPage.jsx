import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { PLAY_STORE_URL } from '../config/appLinks';
import {
  isAndroidBrowser as checkAndroidBrowser,
  buildAndroidIntentUrl,
  attemptAndroidAppRedirect,
} from '../utils/appRedirect';
import {
  Heart,
  Eye,
  Share2,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ExternalLink,
  Film,
  Sparkles,
  User,
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  X,
  Rocket,
  Coins,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import BoostReelModal from '../components/BoostReelModal';
import { optimizeCloudinaryVideoUrl, getCloudinaryThumbnail } from '../utils/cloudinary';

const shuffleReels = (items = []) => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const ReelsFeedPage = () => {
  const { reelId: paramReelId } = useParams();
  const [searchParams] = useSearchParams();
  const targetReelId = paramReelId || searchParams.get('reelId');

  const [reels, setReels] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState({});
  const [likesCount, setLikesCount] = useState({});
  const [isMuted, setIsMuted] = useState(true); // default muted for browser autoplay policy
  const [isPlaying, setIsPlaying] = useState(true);
  const [showHeartAnim, setShowHeartAnim] = useState(false);
  const [showPlayOverlay, setShowPlayOverlay] = useState(false);

  const { user, profile, openWallet } = useAuth();
  const navigate = useNavigate();
  const [boostModalReel, setBoostModalReel] = useState(null);
  const [authorMenuOpen, setAuthorMenuOpen] = useState(false);
  const [editCaptionModal, setEditCaptionModal] = useState(false);
  const [editedCaption, setEditedCaption] = useState('');
  const [isUpdatingCaption, setIsUpdatingCaption] = useState(false);

  const videoRef = useRef(null);
  const lastTapRef = useRef(0);
  const toast = useToast();

  useEffect(() => {
    const appPath = targetReelId ? `r/${encodeURIComponent(targetReelId)}` : 'reels';
    const dedupeKey = targetReelId ? `reel_${targetReelId}` : 'reels_feed';
    attemptAndroidAppRedirect(appPath, dedupeKey);
    fetchReelsFeed();
  }, [targetReelId]);

  useEffect(() => {
    // Keyboard navigation
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === ' ' || e.key === 'k') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setIsMuted((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, reels.length, isPlaying]);

  // Force autoplay whenever the active reel or reels list loads
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch(() => {
            // Autoplay with sound might be blocked, retry muted to ensure instant playback
            if (videoRef.current) {
              videoRef.current.muted = true;
              setIsMuted(true);
              videoRef.current.play().catch(() => {});
            }
          });
      }
    }
  }, [currentIndex, reels, isMuted]);

  const fetchReelsFeed = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reels/feed?limit=50');
      if (res.data.success) {
        // Always show random reels for everyone (until interest-based ranking is enabled at scale)
        let fetched = shuffleReels(res.data.data.reels || []);
        let startIndex = 0;

        if (targetReelId) {
          const existingIdx = fetched.findIndex((r) => String(r._id) === String(targetReelId));
          if (existingIdx >= 0) {
            startIndex = existingIdx;
          } else {
            try {
              const singleRes = await api.get(`/reels/${targetReelId}`);
              if (singleRes.data?.success && singleRes.data?.data?.reel) {
                fetched = [singleRes.data.data.reel, ...fetched];
                startIndex = 0;
              }
            } catch (singleErr) {
              console.warn('Target reel lookup failed:', singleErr.message);
            }
          }
        }

        setReels(fetched);
        setCurrentIndex(startIndex);

        const initialLikes = {};
        fetched.forEach((r) => {
          initialLikes[r._id] = r.likesCount || 0;
        });
        setLikesCount(initialLikes);

        // Record initial view
        if (fetched[startIndex]) {
          api.post(`/reels/${fetched[startIndex]._id}/view`).catch(() => {});
        }
      }
    } catch (err) {
      console.error('Failed to load reels feed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    setAuthorMenuOpen(false);
    if (currentIndex < reels.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setIsPlaying(true);
      api.post(`/reels/${reels[nextIdx]._id}/view`).catch(() => {});
    }
  };

  const handlePrev = () => {
    setAuthorMenuOpen(false);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsPlaying(true);
    }
  };

  const handleLike = async (reelId) => {
    const current = likesCount[reelId] || 0;
    const liked = isLiked[reelId];

    setIsLiked((prev) => ({ ...prev, [reelId]: !liked }));
    setLikesCount((prev) => ({ ...prev, [reelId]: liked ? Math.max(current - 1, 0) : current + 1 }));

    try {
      await api.post(`/reels/${reelId}/like`);
    } catch (err) {
      // rollback if failed
      setIsLiked((prev) => ({ ...prev, [reelId]: liked }));
      setLikesCount((prev) => ({ ...prev, [reelId]: current }));
    }
  };

  const handleVideoTap = (e) => {
    const now = Date.now();
    const timeDiff = now - lastTapRef.current;

    if (timeDiff < 320) {
      // Double tap detected!
      const reelId = reels[currentIndex]?._id;
      if (reelId) {
        if (!isLiked[reelId]) {
          handleLike(reelId);
        }
        setShowHeartAnim(true);
        setTimeout(() => setShowHeartAnim(false), 750);
      }
      lastTapRef.current = 0;
    } else {
      // Single tap candidate
      lastTapRef.current = now;
      setTimeout(() => {
        if (lastTapRef.current === now) {
          togglePlayPause();
        }
      }, 330);
    }
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        const p = videoRef.current.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
        setIsPlaying(true);
      }
      setShowPlayOverlay(true);
      setTimeout(() => setShowPlayOverlay(false), 600);
    }
  };

  const handleShare = (reel) => {
    const reelUrl = reel?._id
      ? `${window.location.origin}/reels?reelId=${reel._id}`
      : `${window.location.origin}/p/${reel.profileId?.username || ''}`;
    if (navigator.share) {
      navigator
        .share({
          title: `Reel by @${reel.profileId?.username || 'creator'}`,
          text: reel.caption || 'Watch this reel on ProfileGO',
          url: reelUrl,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(reelUrl);
      toast.success('Reel link copied to clipboard!');
    }
  };

  const currentReel = reels[currentIndex];
  const isAndroidBrowser = checkAndroidBrowser();
  const playStoreUrl = PLAY_STORE_URL;
  const openReelInAppUrl = isAndroidBrowser
    ? buildAndroidIntentUrl(
        currentReel?._id
          ? `r/${encodeURIComponent(currentReel._id)}`
          : targetReelId
          ? `r/${encodeURIComponent(targetReelId)}`
          : 'reels',
        playStoreUrl
      )
    : playStoreUrl;
  const currentAuthorUserId = currentReel?.profileId?.userId?._id || currentReel?.profileId?.userId;

  const isAuthor = Boolean(
    user &&
    currentReel?.profileId &&
    (
      (currentAuthorUserId && String(currentAuthorUserId) === String(user._id)) ||
      (currentReel.profileId._id && profile?._id && String(currentReel.profileId._id) === String(profile._id)) ||
      (currentReel.profileId.username && profile?.username && currentReel.profileId.username.toLowerCase() === profile.username.toLowerCase()) ||
      user.role === 'admin'
    )
  );

  const handleOpenEditCaption = () => {
    setAuthorMenuOpen(false);
    setEditedCaption(currentReel?.caption || '');
    setEditCaptionModal(true);
  };

  const handleSaveCaption = async (e) => {
    e.preventDefault();
    if (!currentReel) return;
    setIsUpdatingCaption(true);
    try {
      const res = await api.put(`/reels/${currentReel._id}`, { caption: editedCaption });
      if (res.data?.success) {
        setReels((prev) =>
          prev.map((r) => (r._id === currentReel._id ? { ...r, caption: editedCaption } : r))
        );
        toast.success('Caption updated successfully!');
        setEditCaptionModal(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update caption');
    } finally {
      setIsUpdatingCaption(false);
    }
  };

  const handleDeleteReelFromFeed = async () => {
    setAuthorMenuOpen(false);
    if (!window.confirm('Delete this reel permanently?')) return;
    try {
      const res = await api.delete(`/reels/${currentReel._id}`);
      if (res.data?.success) {
        toast.success('Reel deleted successfully');
        const remaining = reels.filter((r) => r._id !== currentReel._id);
        setReels(remaining);
        if (currentIndex >= remaining.length) {
          setCurrentIndex(Math.max(0, remaining.length - 1));
        }
      }
    } catch (err) {
      toast.error('Failed to delete reel');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (reels.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="w-16 h-16 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-4 text-emerald-400">
          <Film className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white mb-1">No Public Reels Yet</h2>
        <p className="text-sm text-slate-400 mb-6 max-w-sm">
          Be the first to share a high-impact video showcase from your Creator Studio dashboard!
        </p>
        <Link
          to="/dashboard"
          className="px-6 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
        >
          Go to Creator Studio
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-4 select-none">
      {isAndroidBrowser && (
        <div className="w-full max-w-[370px] mb-3 px-3.5 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2 min-w-0">
            <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold text-emerald-200 truncate">
              Watch this reel in ProfileGO App
            </span>
          </div>
          <a
            href={openReelInAppUrl}
            className="shrink-0 px-3 py-1 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow-sm"
          >
            Open App
          </a>
        </div>
      )}
      {/* Header bar: Keyboard hints & Upload Reel CTA */}
      <div className="flex items-center justify-between w-full max-w-[370px] mb-3">
        <div className="hidden md:flex items-center space-x-2 text-[11px] text-slate-500 font-mono">
          <span>Use <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">↑</kbd> <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">↓</kbd> to scroll</span>
          <span>•</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">M</kbd> mute</span>
        </div>
        <div className="flex items-center space-x-2 ml-auto">
          {user ? (
            <button
              type="button"
              onClick={openWallet}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-extrabold transition-all shadow-sm"
              title="Open Coins Wallet & Refer & Earn"
            >
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>{user.coins ?? 25}</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-extrabold"
            >
              <span>🎁 25 Free Coins</span>
            </Link>
          )}
          <Link
            to="/dashboard"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-400 text-xs font-bold transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Upload Reel</span>
          </Link>
        </div>
      </div>

      <div className="relative w-full max-w-[370px] aspect-[9/16] rounded-[36px] overflow-hidden glass-panel border border-slate-800/90 shadow-2xl bg-black keep-dark-stage">
        {/* Direct Auto-Streaming Media Player (Cloudinary Fast Stream & Poster) */}
        {currentReel.mediaType === 'image' ? (
          <img
            key={currentReel._id}
            src={currentReel.videoUrl || currentReel.mediaUrl}
            alt={currentReel.caption || 'Reel showcase'}
            onClick={handleVideoTap}
            className="w-full h-full object-cover cursor-pointer select-none"
          />
        ) : (
          <video
            ref={videoRef}
            key={currentReel._id}
            src={currentReel.streamUrl || optimizeCloudinaryVideoUrl(currentReel.videoUrl)}
            poster={currentReel.thumbnailUrl || getCloudinaryThumbnail(currentReel.videoUrl)}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="auto"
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
            onClick={handleVideoTap}
            className="w-full h-full object-cover cursor-pointer"
          />
        )}

        {/* Double-tap burst heart animation */}
        {showHeartAnim && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <Heart className="w-24 h-24 text-rose-500 fill-rose-500 animate-heart-burst drop-shadow-[0_0_20px_rgba(244,63,94,0.8)]" />
          </div>
        )}

        {/* Play / Pause transient indicator */}
        {showPlayOverlay && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white border border-white/20 animate-scale-up">
              {isPlaying ? <Play className="w-8 h-8 fill-white ml-1" /> : <Pause className="w-8 h-8 fill-white" />}
            </div>
          </div>
        )}

        {/* Ambient Top & Bottom Gradients and Overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90 flex flex-col justify-between p-5 pointer-events-none">
          {/* Top Info Bar */}
          <div className="flex items-center justify-between pointer-events-auto relative">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-black/60 text-white border border-white/10 backdrop-blur-md">
                {currentIndex + 1} / {reels.length}
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                LIVE
              </span>
              {currentReel.isBoosted && (
                <span className="text-[10px] font-extrabold text-amber-200 bg-amber-500/25 px-2.5 py-0.5 rounded-full border border-amber-400/50 backdrop-blur-md flex items-center space-x-1">
                  <Rocket className="w-3 h-3 text-amber-300" />
                  <span>BOOSTED{(currentReel.boostCount || 0) > 1 ? ` ×${currentReel.boostCount}` : ''}</span>
                </span>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {/* Author Actions (3 dots) */}
              {isAuthor && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAuthorMenuOpen(!authorMenuOpen)}
                    className="p-2.5 rounded-full bg-black/60 text-white hover:bg-black/80 backdrop-blur-md border border-white/10 transition-colors shadow-lg"
                    aria-label="Author Options"
                    title="Author Options"
                  >
                    <MoreVertical className="w-4 h-4 text-emerald-400" />
                  </button>

                  {authorMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setAuthorMenuOpen(false)}
                      />
                      <div className="absolute right-0 top-12 w-44 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-700 shadow-2xl p-1.5 z-50 space-y-1">
                        <button
                          type="button"
                          onClick={handleOpenEditCaption}
                          className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded-xl flex items-center space-x-2 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Edit Caption</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleDeleteReelFromFeed}
                          className="w-full px-3 py-2 text-left text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl flex items-center space-x-2 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Reel</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="p-2.5 rounded-full bg-black/60 text-white hover:bg-black/80 backdrop-blur-md border border-white/10 transition-colors shadow-lg"
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              </button>
            </div>
          </div>

          {/* Bottom Info & Action Bar */}
          <div className="flex items-end justify-between pointer-events-auto gap-4 pb-2">
            {/* Creator details */}
            <div className="flex-1 space-y-2">
              {currentReel.profileId && (
                <Link
                  to={`/p/${currentReel.profileId.username}`}
                  className="flex items-center space-x-2.5 group bg-black/40 hover:bg-black/60 p-1.5 pr-3 rounded-full backdrop-blur-md border border-white/10 transition-all w-fit max-w-full"
                >
                  <img
                    src={currentReel.profileId.photoUrl && !currentReel.profileId.photoUrl.includes('photo-1534528741775') ? currentReel.profileId.photoUrl : `https://ui-avatars.com/api/?name=${encodeURIComponent(currentReel.profileId.name || 'User')}&background=1e293b&color=10b981&bold=true&size=256`}
                    alt={currentReel.profileId.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-emerald-500 flex-shrink-0"
                  />
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors flex items-center space-x-1 truncate">
                      <span className="truncate">{currentReel.profileId.name}</span>
                      <ExternalLink className="w-2.5 h-2.5 opacity-70 flex-shrink-0" />
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">@{currentReel.profileId.username}</p>
                  </div>
                </Link>
              )}

              {currentReel.caption && (
                <p className="text-xs text-slate-100 line-clamp-3 leading-relaxed drop-shadow bg-black/30 p-2 rounded-xl backdrop-blur-sm border border-white/5">
                  {currentReel.caption}
                </p>
              )}
            </div>

            {/* Right interaction column */}
            <div className="flex flex-col items-center space-y-2.5 flex-shrink-0">
              {/* Like Button */}
              <button
                type="button"
                onClick={() => handleLike(currentReel._id)}
                className="flex flex-col items-center group"
                aria-label="Like reel"
              >
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 shadow-lg border border-white/10 backdrop-blur-md ${
                    isLiked[currentReel._id]
                      ? 'bg-rose-500 text-white shadow-rose-500/30'
                      : 'bg-black/60 text-white'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isLiked[currentReel._id] ? 'fill-current' : ''}`} />
                </div>
                <span className="text-[11px] text-white font-bold mt-1 drop-shadow">
                  {likesCount[currentReel._id] || 0}
                </span>
              </button>

              {/* View Counter */}
              <div className="flex flex-col items-center">
                <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center border border-white/10 shadow-lg">
                  <Eye className="w-5 h-5 text-emerald-400" />
                </div>
                <span className="text-[11px] text-white font-bold mt-1 drop-shadow">
                  {currentReel.viewsCount || 0}
                </span>
              </div>

              {/* Share Button */}
              <button
                type="button"
                onClick={() => handleShare(currentReel)}
                className="flex flex-col items-center group"
                aria-label="Share creator link"
              >
                <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-md text-white group-hover:text-emerald-300 flex items-center justify-center border border-white/10 shadow-lg transition-transform group-hover:scale-110">
                  <Share2 className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-slate-300 font-semibold mt-1 drop-shadow">
                  Share
                </span>
              </button>

              {/* Boost Button (Works for own OR other creators' posts/reels) */}
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    toast.info('Sign in to get 25 free coins & boost any post! 🚀');
                    navigate('/login');
                    return;
                  }
                  setBoostModalReel(currentReel);
                }}
                className="flex flex-col items-center group"
                aria-label="Boost post for 25 coins"
                title="Boost post for 25 coins"
              >
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center border shadow-lg backdrop-blur-md transition-transform group-hover:scale-110 ${
                    currentReel.isBoosted
                      ? 'bg-amber-500/30 text-amber-300 border-amber-400/60 shadow-amber-500/30'
                      : 'bg-black/60 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
                  }`}
                >
                  <Rocket className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-amber-300 font-extrabold mt-1 drop-shadow">
                  {(currentReel.boostCount || 0) > 0 ? currentReel.boostCount : 'Boost'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Up / Down navigation overlay triggers (positioned in upper-right clear of action rail) */}
        <div className="absolute right-3 top-20 flex flex-col space-y-2 z-20">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="p-2.5 rounded-full bg-black/50 hover:bg-black/80 text-white disabled:opacity-20 transition-all backdrop-blur-md border border-white/10 shadow-lg"
            aria-label="Previous reel"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={currentIndex === reels.length - 1}
            className="p-2.5 rounded-full bg-black/50 hover:bg-black/80 text-white disabled:opacity-20 transition-all backdrop-blur-md border border-white/10 shadow-lg"
            aria-label="Next reel"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Edit Caption Modal for Author */}
      {editCaptionModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Pencil className="w-4 h-4 text-emerald-400" />
                <span>Edit Reel Caption</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditCaptionModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCaption} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Caption</label>
                <textarea
                  rows={4}
                  value={editedCaption}
                  onChange={(e) => setEditedCaption(e.target.value)}
                  placeholder="Update your reel caption..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                  maxLength={300}
                  required
                />
                <span className="text-[10px] text-slate-500 float-right">
                  {editedCaption.length}/300 characters
                </span>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditCaptionModal(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingCaption}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs disabled:opacity-50 shadow-md shadow-emerald-500/20"
                >
                  {isUpdatingCaption ? 'Saving...' : 'Save Caption'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                      algorithmicScore: boostedReel.algorithmicScore,
                    }
                  : r
              )
            );
          }}
        />
      )}
    </div>
  );
};

export default ReelsFeedPage;
