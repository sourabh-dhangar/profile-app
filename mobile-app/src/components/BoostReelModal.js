import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useAppTheme } from '../theme';

export default function BoostReelModal({
  visible,
  reel,
  coins = 0,
  boostCost = 25,
  loading = false,
  onClose,
  onConfirmBoost,
  onOpenEarnCoins,
}) {
  const { isLight, colors } = useAppTheme();
  if (!reel) return null;

  const hasEnoughCoins = coins >= boostCost;
  const remainingCoins = Math.max(0, coins - boostCost);
  const creatorHandle = reel?.profileId?.username
    ? `@${reel.profileId.username}`
    : (reel?.profileId?.name || 'this creator');

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={[styles.card, isLight && { backgroundColor: '#ffffff', borderColor: 'rgba(217, 119, 6, 0.35)' }]}>
          <View style={styles.topRow}>
            <View style={styles.iconCircle}>
              <Text style={styles.iconEmoji}>🚀</Text>
            </View>
            <TouchableOpacity style={[styles.closeBtn, isLight && { backgroundColor: '#f1f5f9' }]} onPress={onClose} activeOpacity={0.8}>
              <Text style={[styles.closeText, isLight && { color: '#334155' }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.title, isLight && { color: colors.text }]}>Boost This Post</Text>
          <Text style={[styles.subtitle, isLight && { color: colors.textSecondary }]}>
            Push {creatorHandle}'s {reel.mediaType === 'image' ? 'post' : 'reel'} to the top of the For You discovery feed for 24 hours.
          </Text>

          {reel.caption ? (
            <View style={[styles.previewBox, isLight && { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }]}>
              <Text style={[styles.previewCaption, isLight && { color: '#334155' }]} numberOfLines={2}>
                "{reel.caption}"
              </Text>
              <Text style={[styles.previewMeta, isLight && { color: '#b45309' }]}>
                Current Boosts: {reel.boostCount || 0} {reel.isBoosted ? '• 🔥 Active' : ''}
              </Text>
            </View>
          ) : null}

          <View style={[styles.mathBox, isLight && { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }]}>
            <View style={styles.mathRow}>
              <Text style={[styles.mathLabel, isLight && { color: colors.textSecondary }]}>Your Coin Balance</Text>
              <Text style={[styles.mathValue, isLight && { color: colors.text }]}>🪙 {coins}</Text>
            </View>
            <View style={styles.mathRow}>
              <Text style={[styles.mathLabel, isLight && { color: colors.textSecondary }]}>Boost Fee</Text>
              <Text style={[styles.mathCost, isLight && { color: '#d97706' }]}>-{boostCost} 🪙</Text>
            </View>
            <View style={[styles.divider, isLight && { backgroundColor: '#e2e8f0' }]} />
            <View style={styles.mathRow}>
              <Text style={[styles.mathLabelStrong, isLight && { color: colors.text }]}>Balance After Boost</Text>
              <Text style={[styles.mathValueStrong, isLight && { color: '#059669' }, !hasEnoughCoins && { color: '#ef4444' }]}>
                {hasEnoughCoins ? `🪙 ${remainingCoins}` : 'Insufficient Coins'}
              </Text>
            </View>
          </View>

          {hasEnoughCoins ? (
            <TouchableOpacity
              style={[styles.confirmBtn, loading && { opacity: 0.65 }]}
              onPress={() => onConfirmBoost?.(reel)}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#020617" />
              ) : (
                <Text style={styles.confirmBtnText}>🚀 Confirm Boost (Pay {boostCost} 🪙)</Text>
              )}
            </TouchableOpacity>
          ) : (
            <View style={styles.insufficientBox}>
              <Text style={styles.insufficientText}>
                You need {boostCost} coins to boost a post. Invite a friend with your referral link to earn +25 coins!
              </Text>
              <TouchableOpacity
                style={styles.earnBtn}
                onPress={() => {
                  onClose?.();
                  onOpenEarnCoins?.();
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.earnBtnText}>🎁 Refer & Earn +25 Coins →</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#0f172a',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(245, 158, 11, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEmoji: {
    fontSize: 22,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: '#cbd5e1',
    fontSize: 14,
    fontWeight: '800',
  },
  title: {
    fontSize: 19,
    fontWeight: '900',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 12.5,
    color: '#94a3b8',
    lineHeight: 18,
  },
  previewBox: {
    backgroundColor: '#020617',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 4,
  },
  previewCaption: {
    fontSize: 12,
    color: '#e2e8f0',
    fontStyle: 'italic',
  },
  previewMeta: {
    fontSize: 10.5,
    color: '#fbbf24',
    fontWeight: '800',
  },
  mathBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 16,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  mathRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mathLabel: {
    fontSize: 12,
    color: '#94a3b8',
  },
  mathValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  mathCost: {
    fontSize: 13,
    fontWeight: '800',
    color: '#fbbf24',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginVertical: 2,
  },
  mathLabelStrong: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#e2e8f0',
  },
  mathValueStrong: {
    fontSize: 14,
    fontWeight: '900',
    color: '#34d399',
  },
  confirmBtn: {
    backgroundColor: '#f59e0b',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    color: '#020617',
    fontSize: 14,
    fontWeight: '900',
  },
  insufficientBox: {
    gap: 10,
  },
  insufficientText: {
    fontSize: 12,
    color: '#fca5a5',
    lineHeight: 17,
  },
  earnBtn: {
    backgroundColor: '#10b981',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  earnBtnText: {
    color: '#020617',
    fontSize: 13,
    fontWeight: '900',
  },
  cancelBtn: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  cancelText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
  },
});
