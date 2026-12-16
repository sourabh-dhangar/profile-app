import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Share,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useAppTheme } from '../theme';

export default function CoinsWalletModal({
  visible,
  onClose,
  coins = 25,
  totalCoinsSpent = 0,
  totalCoinsEarned = 25,
  boostedPosts = [],
  referralCode = '',
  referralLink = '',
  referralCount = 0,
  transactions = [],
  loading = false,
  onRefresh,
  onOpenBoostedPost,
  onShowToast,
}) {
  const { isLight, colors } = useAppTheme();
  const [copied, setCopied] = useState(false);
  const boostsAvailable = Math.floor((coins || 0) / 25);
  const shareUrl = referralLink || (referralCode
    ? `https://myprofile-official-web.vercel.app/login?ref=${encodeURIComponent(referralCode)}`
    : 'https://myprofile-official-web.vercel.app/login');

  const handleCopyCode = async () => {
    if (!referralCode) return;
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(referralCode);
        setCopied(true);
        onShowToast?.(`Referral code ${referralCode} copied!`, 'success');
        setTimeout(() => setCopied(false), 2000);
        return;
      } catch (e) {}
    }
    try {
      await Share.share({
        message: `Use my ProfileGO referral code ${referralCode} when signing up! ${shareUrl}`,
      });
    } catch (e) {}
  };

  const handleShareReferral = async () => {
    const shareMessage = `Join me on ProfileGO! Get 25 free coins when you create your profile, and help me earn +25 coins to boost posts 🚀\n\nUse Referral Code: ${referralCode}\nSign up here: ${shareUrl}`;
    try {
      await Share.share({
        title: 'Earn Coins & Boost Posts on ProfileGO',
        message: shareMessage,
        url: shareUrl,
      });
    } catch (e) {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        onShowToast?.('Referral link copied to clipboard!', 'success');
      } else {
        onShowToast?.('Could not open share dialog', 'error');
      }
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={[styles.sheet, isLight && { backgroundColor: '#ffffff', borderColor: 'rgba(217, 119, 6, 0.3)' }]}>
          {/* Header */}
          <View style={[styles.header, isLight && { borderBottomColor: 'rgba(15, 23, 42, 0.08)' }]}>
            <View style={styles.headerTitleRow}>
              <Text style={styles.headerCoinEmoji}>🪙</Text>
              <View>
                <Text style={[styles.headerTitle, isLight && { color: colors.text }]}>Coins & Referrals</Text>
                <Text style={[styles.headerSub, isLight && { color: colors.textSecondary }]}>Boost any reel or post for 25 coins</Text>
              </View>
            </View>
            <TouchableOpacity style={[styles.closeBtn, isLight && { backgroundColor: '#f1f5f9' }]} onPress={onClose} activeOpacity={0.8}>
              <Text style={[styles.closeBtnText, isLight && { color: '#334155' }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Coin Balance Hero */}
            <View style={[styles.balanceCard, isLight && { backgroundColor: '#fffbeb', borderColor: '#fde68a' }]}>
              <View style={styles.balanceTopRow}>
                <View>
                  <Text style={[styles.balanceLabel, isLight && { color: '#b45309' }]}>AVAILABLE BALANCE</Text>
                  <Text style={[styles.balanceValue, isLight && { color: colors.text }]}>{coins} Coins</Text>
                </View>
                <View style={styles.boostsReadyPill}>
                  <Text style={[styles.boostsReadyText, isLight && { color: '#047857' }]}>
                    🚀 {boostsAvailable} {boostsAvailable === 1 ? 'Boost' : 'Boosts'} Ready
                  </Text>
                </View>
              </View>

              <View style={styles.balanceStatsGrid}>
                <View style={[styles.balanceStatBox, isLight && { backgroundColor: '#ffffff', borderColor: '#fde68a' }]}>
                  <Text style={styles.balanceStatLabel}>CURRENT</Text>
                  <Text style={[styles.balanceStatVal, { color: '#fbbf24' }]}>{coins} 🪙</Text>
                </View>
                <View style={[styles.balanceStatBox, isLight && { backgroundColor: '#ffffff', borderColor: '#fde68a' }]}>
                  <Text style={styles.balanceStatLabel}>SPENT</Text>
                  <Text style={[styles.balanceStatVal, { color: '#fb7185' }]}>{totalCoinsSpent} 🪙</Text>
                </View>
                <View style={[styles.balanceStatBox, isLight && { backgroundColor: '#ffffff', borderColor: '#fde68a' }]}>
                  <Text style={styles.balanceStatLabel}>EARNED</Text>
                  <Text style={[styles.balanceStatVal, { color: '#34d399' }]}>{totalCoinsEarned} 🪙</Text>
                </View>
              </View>

              <View style={styles.rulesRow}>
                <View style={[styles.ruleChip, isLight && { backgroundColor: '#ffffff', borderColor: '#fde68a' }]}>
                  <Text style={[styles.ruleChipText, isLight && { color: '#334155' }]}>🎁 +25 Welcome</Text>
                </View>
                <View style={[styles.ruleChip, isLight && { backgroundColor: '#ffffff', borderColor: '#fde68a' }]}>
                  <Text style={[styles.ruleChipText, isLight && { color: '#334155' }]}>🤝 +25 / Referral</Text>
                </View>
                <View style={[styles.ruleChip, isLight && { backgroundColor: '#ffffff', borderColor: '#fde68a' }]}>
                  <Text style={[styles.ruleChipText, isLight && { color: '#334155' }]}>🚀 25 / Boost</Text>
                </View>
              </View>
            </View>

            {/* Posts You Boosted */}
            <View style={styles.historySection}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyTitle}>POSTS YOU BOOSTED ({boostedPosts.length})</Text>
              </View>
              {boostedPosts.length === 0 ? (
                <View style={[styles.emptyHistory, isLight && { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }]}>
                  <Text style={styles.emptyHistoryText}>
                    Tap 🚀 Boost on any post or reel to push it to the top for 24 hours. Boosted posts appear here.
                  </Text>
                </View>
              ) : (
                boostedPosts.map((bp, idx) => (
                  <TouchableOpacity
                    key={bp.reelId || idx}
                    style={[styles.txRow, isLight && { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }]}
                    onPress={() => {
                      if (bp.reelId && onOpenBoostedPost) {
                        onClose?.();
                        onOpenBoostedPost(bp.reelId);
                      }
                    }}
                    activeOpacity={0.8}
                  >
                    {bp.thumbnailUrl ? (
                      <Image source={{ uri: bp.thumbnailUrl }} style={styles.boostThumb} />
                    ) : (
                      <View style={[styles.txIconBox, styles.txIconDebit]}>
                        <Text style={styles.txIcon}>🚀</Text>
                      </View>
                    )}
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.txDesc, isLight && { color: colors.text }]} numberOfLines={2}>
                        {bp.caption || 'Boosted Post'}
                      </Text>
                      <Text style={styles.txMeta}>
                        {bp.creatorUsername ? `@${bp.creatorUsername}` : 'Creator'} • -{bp.coinsSpent} 🪙 ({bp.timesBoostedByUser}×)
                      </Text>
                    </View>
                    <View style={[styles.boostStatusPill, bp.isBoostActive ? styles.boostStatusActive : styles.boostStatusEnded]}>
                      <Text style={[styles.boostStatusText, bp.isBoostActive ? { color: '#34d399' } : { color: '#94a3b8' }]}>
                        {bp.isBoostActive ? 'Active' : 'Ended'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>

            {/* Refer & Earn Box */}
            <View style={[styles.referCard, isLight && { backgroundColor: '#f8fafc', borderColor: '#a7f3d0' }]}>
              <View style={styles.referHeader}>
                <Text style={[styles.referTitle, isLight && { color: colors.text }]}>Refer Friends & Earn +25 Coins</Text>
                <View style={styles.referCountBadge}>
                  <Text style={[styles.referCountText, isLight && { color: '#047857' }]}>{referralCount} Joined</Text>
                </View>
              </View>
              <Text style={[styles.referDesc, isLight && { color: colors.textSecondary }]}>
                Share your referral code or link. Every time a friend installs & creates their account using it, you get +25 coins!
              </Text>

              <View style={[styles.codeBox, isLight && { backgroundColor: '#ffffff', borderColor: '#e2e8f0' }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.codeBoxLabel}>YOUR REFERRAL CODE</Text>
                  <Text style={[styles.codeBoxValue, isLight && { color: '#d97706' }]} selectable>
                    {referralCode || 'GENERATING...'}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.copyBtn, isLight && { backgroundColor: '#e2e8f0' }]}
                  onPress={handleCopyCode}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.copyBtnText, isLight && { color: '#0f172a' }]}>{copied ? '✓ Copied' : 'Copy'}</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.shareBtn}
                onPress={handleShareReferral}
                activeOpacity={0.85}
              >
                <Text style={styles.shareBtnText}>📤 Share Referral Link (+25 🪙)</Text>
              </TouchableOpacity>
            </View>

            {/* Transaction History */}
            <View style={styles.historySection}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyTitle}>COIN ACTIVITY</Text>
                {onRefresh && (
                  <TouchableOpacity onPress={onRefresh} activeOpacity={0.7}>
                    <Text style={styles.refreshText}>↻ Refresh</Text>
                  </TouchableOpacity>
                )}
              </View>

              {loading ? (
                <ActivityIndicator size="small" color="#f59e0b" style={{ marginVertical: 16 }} />
              ) : transactions.length === 0 ? (
                <View style={styles.emptyHistory}>
                  <Text style={styles.emptyHistoryText}>
                    Your coin transactions will appear here as you refer friends and boost posts.
                  </Text>
                </View>
              ) : (
                transactions.map((tx, idx) => {
                  const isCredit = (tx.amount || 0) >= 0;
                  return (
                    <View key={tx._id || idx} style={[styles.txRow, isLight && { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }]}>
                      <View style={[styles.txIconBox, isCredit ? styles.txIconCredit : styles.txIconDebit]}>
                        <Text style={styles.txIcon}>
                          {tx.type === 'referral_reward' ? '🤝' : tx.type === 'boost_spend' ? '🚀' : '🎁'}
                        </Text>
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={[styles.txDesc, isLight && { color: colors.text }]} numberOfLines={2}>
                          {tx.description}
                        </Text>
                        <Text style={styles.txMeta}>
                          {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : 'Just now'} • Bal: {tx.balanceAfter ?? '-'} 🪙
                        </Text>
                      </View>
                      <Text style={[styles.txAmount, isCredit ? (isLight ? { color: '#059669' } : styles.txAmountCredit) : (isLight ? { color: '#d97706' } : styles.txAmountDebit)]}>
                        {isCredit ? `+${tx.amount}` : tx.amount} 🪙
                      </Text>
                    </View>
                  );
                })
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#0f172a',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    maxHeight: '88%',
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerCoinEmoji: {
    fontSize: 28,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#ffffff',
  },
  headerSub: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: '#cbd5e1',
    fontSize: 15,
    fontWeight: '800',
  },
  scrollContent: {
    padding: 18,
    gap: 16,
  },
  balanceCard: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    borderRadius: 20,
    padding: 16,
  },
  balanceTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  balanceLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#fbbf24',
    letterSpacing: 1,
  },
  balanceValue: {
    fontSize: 30,
    fontWeight: '900',
    color: '#ffffff',
    marginTop: 2,
  },
  boostsReadyPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  boostsReadyText: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '800',
  },
  rulesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  ruleChip: {
    backgroundColor: 'rgba(2, 6, 23, 0.55)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  ruleChipText: {
    color: '#e2e8f0',
    fontSize: 10.5,
    fontWeight: '700',
  },
  referCard: {
    backgroundColor: '#1e293b',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    gap: 10,
  },
  referHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  referTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
    flex: 1,
  },
  referCountBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  referCountText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#34d399',
  },
  referDesc: {
    fontSize: 12,
    color: '#94a3b8',
    lineHeight: 17,
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    gap: 10,
  },
  codeBoxLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 0.8,
  },
  codeBoxValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#fbbf24',
    letterSpacing: 1.5,
    marginTop: 2,
  },
  copyBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  copyBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  shareBtn: {
    backgroundColor: '#10b981',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareBtnText: {
    color: '#020617',
    fontSize: 13,
    fontWeight: '900',
  },
  historySection: {
    gap: 10,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 1,
  },
  refreshText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#34d399',
  },
  emptyHistory: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  emptyHistoryText: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 17,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  txIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txIconCredit: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  txIconDebit: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
  },
  txIcon: {
    fontSize: 16,
  },
  txDesc: {
    fontSize: 12,
    fontWeight: '700',
    color: '#f1f5f9',
  },
  txMeta: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  txAmount: {
    fontSize: 12,
    fontWeight: '900',
  },
  txAmountCredit: {
    color: '#34d399',
  },
  txAmountDebit: {
    color: '#fbbf24',
  },
  balanceStatsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  balanceStatBox: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.55)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  balanceStatLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 0.5,
  },
  balanceStatVal: {
    fontSize: 14,
    fontWeight: '900',
    marginTop: 3,
  },
  boostThumb: {
    width: 42,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#1e293b',
  },
  boostStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  boostStatusActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  boostStatusEnded: {
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
    borderColor: 'rgba(148, 163, 184, 0.25)',
  },
  boostStatusText: {
    fontSize: 11,
    fontWeight: '800',
  },
});
