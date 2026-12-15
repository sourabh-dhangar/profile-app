import React, { useState, useEffect } from 'react';
import { X, Coins, Rocket, Copy, Check, Share2, Gift, RefreshCw, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';

const CoinsWalletModal = () => {
  const {
    user,
    walletModalOpen,
    closeWallet,
    walletData,
    walletLoading,
    refreshWallet,
  } = useAuth();
  const toast = useToast();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (walletModalOpen && user) {
      refreshWallet();
    }
  }, [walletModalOpen]);

  if (!walletModalOpen || !user) return null;

  const coins = walletData?.coins ?? user?.coins ?? 25;
  const referralCode = walletData?.referralCode || user?.referralCode || '';
  const referralLink = walletData?.referralLink || user?.referralLink || (
    referralCode
      ? `${window.location.origin}/login?ref=${encodeURIComponent(referralCode)}`
      : `${window.location.origin}/login`
  );
  const referralCount = walletData?.referralCount ?? user?.referralCount ?? 0;
  const transactions = walletData?.transactions || [];
  const boostsAvailable = Math.floor(coins / 25);

  const handleCopyCode = () => {
    if (!referralCode) return;
    navigator.clipboard.writeText(referralCode);
    setCopiedCode(true);
    toast.success(`Referral code ${referralCode} copied!`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    toast.success('Referral link copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleShare = async () => {
    const text = `Join ProfileGO and get 25 free coins to boost posts! Use my referral code ${referralCode}: ${referralLink}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join ProfileGO & Get 25 Coins',
          text,
          url: referralLink,
        });
        return;
      } catch (e) {}
    }
    handleCopyLink();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-amber-500/30 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">Coins &amp; Referral Wallet</h3>
              <p className="text-[11px] text-slate-400">Boost any reel or post for 25 coins</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeWallet}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close wallet"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Balance Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-amber-500/5 to-emerald-500/10 border border-amber-500/30">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Available Balance
                </p>
                <p className="text-2xl sm:text-3xl font-black text-white mt-0.5 whitespace-nowrap">
                  🪙 {coins} <span className="text-sm font-bold text-amber-300">Coins</span>
                </p>
              </div>
              <div className="px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-extrabold flex items-center space-x-1.5">
                <Rocket className="w-3.5 h-3.5" />
                <span>{boostsAvailable} {boostsAvailable === 1 ? 'Boost' : 'Boosts'} Ready</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-950/60 border border-slate-800 text-slate-200">
                🎁 +25 Welcome Coins
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-950/60 border border-slate-800 text-slate-200">
                🤝 +25 per Referral
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-950/60 border border-slate-800 text-slate-200">
                🚀 25 Coins / Boost
              </span>
            </div>
          </div>

          {/* Refer & Earn Card */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-emerald-500/25 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white flex items-center space-x-2">
                <Gift className="w-4 h-4 text-emerald-400" />
                <span>Refer Friends &amp; Earn +25 Coins</span>
              </h4>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 whitespace-nowrap shrink-0">
                {referralCount} Joined
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Share your referral link or code. When a friend creates and verifies their account using it, you automatically get <span className="text-amber-300 font-bold">+25 coins</span>!
            </p>

            {/* Referral Code */}
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Your Referral Code
                </p>
                <p className="text-base font-black tracking-widest text-amber-400 font-mono">
                  {referralCode || 'LOADING...'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center space-x-1.5 transition-colors"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-xs flex items-center justify-center space-x-1.5 shadow-lg shadow-emerald-500/20 transition-all whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" />
                <span>Share Link (+25 🪙)</span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
                title="Copy referral URL"
              >
                {copiedLink ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          </div>

          {/* Transaction History */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Coin Activity
              </p>
              <button
                type="button"
                onClick={() => refreshWallet()}
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1"
              >
                <RefreshCw className={`w-3 h-3 ${walletLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {transactions.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 text-center text-xs text-slate-500">
                Your coin transactions will appear here as you refer friends and boost posts.
              </div>
            ) : (
              <div className="space-y-2">
                {transactions.map((tx, idx) => {
                  const isCredit = (tx.amount || 0) >= 0;
                  return (
                    <div
                      key={tx._id || idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 gap-3"
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isCredit
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-amber-500/15 text-amber-400'
                          }`}
                        >
                          {isCredit ? (
                            <ArrowUpRight className="w-4 h-4" />
                          ) : (
                            <ArrowDownRight className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-100 truncate">
                            {tx.description}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : 'Just now'} • Bal: {tx.balanceAfter ?? '-'} 🪙
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-black shrink-0 ${
                          isCredit ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {isCredit ? `+${tx.amount}` : tx.amount} 🪙
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoinsWalletModal;
