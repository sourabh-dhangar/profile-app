import React, { useState } from 'react';
import { Rocket, X, Coins, Gift, AlertCircle } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';

const BOOST_COST = 25;

const BoostReelModal = ({ reel, onClose, onBoosted }) => {
  const { user, updateUserCoins, openWallet, refreshWallet } = useAuth();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  if (!reel) return null;

  const coins = user?.coins ?? 0;
  const hasEnoughCoins = coins >= BOOST_COST;
  const remainingCoins = Math.max(0, coins - BOOST_COST);
  const creatorHandle = reel?.profileId?.username
    ? `@${reel.profileId.username}`
    : (reel?.profileId?.name || 'this creator');

  const handleConfirmBoost = async () => {
    setSubmitting(true);
    try {
      const res = await api.post(`/reels/${reel._id}/boost`);
      if (res.data?.success && res.data?.data) {
        const {
          coins: newCoins,
          totalCoinsSpent,
          totalCoinsEarned,
          reel: boostedReel,
        } = res.data.data;
        updateUserCoins(newCoins, totalCoinsSpent, totalCoinsEarned);
        refreshWallet();
        toast.success(res.data.message || 'Post boosted to the top of the discovery feed! 🚀');
        onBoosted?.(boostedReel, newCoins);
        onClose?.();
      }
    } catch (err) {
      const data = err.response?.data;
      if (data?.code === 'INSUFFICIENT_COINS' && typeof data?.data?.currentCoins === 'number') {
        updateUserCoins(data.data.currentCoins);
      }
      toast.error(data?.message || 'Failed to boost post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-amber-500/35 p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Rocket className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h3 className="text-lg font-extrabold text-white">Boost This Post</h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Push {creatorHandle}&apos;s {reel.mediaType === 'image' ? 'post' : 'reel'} to the top of the For You discovery feed for 24 hours.
          </p>
        </div>

        {reel.caption && (
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <p className="text-xs text-slate-200 italic line-clamp-2">&ldquo;{reel.caption}&rdquo;</p>
            <p className="text-[11px] font-bold text-amber-400">
              Current Boosts: {reel.boostCount || 0} {reel.isBoosted ? '• 🔥 Active' : ''}
            </p>
          </div>
        )}

        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Your Coin Balance</span>
            <span className="font-bold text-white flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-amber-400" /> {coins}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Boost Fee</span>
            <span className="font-bold text-amber-400">-{BOOST_COST} 🪙</span>
          </div>
          <div className="border-t border-slate-800 pt-2 flex items-center justify-between font-extrabold">
            <span className="text-slate-200">Balance After Boost</span>
            <span className={hasEnoughCoins ? 'text-emerald-400' : 'text-rose-400'}>
              {hasEnoughCoins ? `${remainingCoins} 🪙` : 'Insufficient Coins'}
            </span>
          </div>
        </div>

        {hasEnoughCoins ? (
          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirmBoost}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
          >
            {submitting ? 'Boosting...' : `🚀 Confirm Boost (Pay ${BOOST_COST} 🪙)`}
          </button>
        ) : (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-start space-x-2 text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>You need 25 coins to boost a post. Refer a friend to earn +25 coins!</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose?.();
                openWallet();
              }}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center space-x-1.5"
            >
              <Gift className="w-4 h-4" />
              <span>Refer &amp; Earn +25 Coins →</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2 text-xs text-slate-400 hover:text-white font-semibold"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default BoostReelModal;
