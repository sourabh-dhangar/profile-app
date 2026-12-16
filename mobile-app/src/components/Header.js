import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';
import { COLORS, useAppTheme } from '../theme';

export default function Header({
  activeTab,
  onLogoPress,
  currentUser,
  onSignIn,
  coins,
  onOpenWallet,
  unreadNotificationsCount = 0,
  onOpenNotifications,
}) {
  const userCoins = typeof coins === 'number' ? coins : (currentUser?.user?.coins ?? 25);
  const { isLight, colors } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        isLight && {
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          borderBottomColor: 'rgba(15, 23, 42, 0.08)',
        },
      ]}
    >
      <TouchableOpacity 
        style={styles.logoRow} 
        activeOpacity={0.8}
        onPress={onLogoPress}
      >
        <Image
          source={require('../../assets/logo-mark.png')}
          style={[styles.logoImage, isLight && { borderColor: 'rgba(217, 119, 6, 0.45)' }]}
          resizeMode="cover"
        />
        <View style={{ minWidth: 0, flexShrink: 1 }}>
          <Text style={[styles.brandTitle, isLight && { color: colors.text }]} numberOfLines={1}>
            Profile<Text style={[styles.brandTitleAccent, isLight && { color: '#d97706' }]}>GO</Text>
          </Text>
          <Text style={[styles.brandSubtitle, isLight && { color: '#64748b' }]} numberOfLines={1}>Free Websites</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.rightCluster}>
        {currentUser && (
          <TouchableOpacity
            style={[
              styles.bellBtn,
              isLight && { backgroundColor: '#f1f5f9', borderColor: 'rgba(15, 23, 42, 0.12)' },
              unreadNotificationsCount > 0 && styles.bellBtnActive,
            ]}
            onPress={onOpenNotifications}
            activeOpacity={0.8}
          >
            <Text style={styles.bellIcon}>🔔</Text>
            {unreadNotificationsCount > 0 && (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}

        {currentUser && (
          <TouchableOpacity
            style={styles.coinPill}
            onPress={onOpenWallet}
            activeOpacity={0.8}
          >
            <Text style={styles.coinPillIcon}>🪙</Text>
            <Text style={styles.coinPillText}>{userCoins}</Text>
          </TouchableOpacity>
        )}

        {currentUser ? (
          <View style={[styles.verifiedBadge, currentUser.user?.role === 'admin' && styles.adminVerifiedBadge]}>
            <View style={styles.liveDot} />
            <Text style={[styles.verifiedText, currentUser.user?.role === 'admin' && styles.adminVerifiedText]}>
              {currentUser.user?.role === 'admin'
                ? 'Admin'
                : (currentUser.profile?.username ? (currentUser.profile.username.length > 8 ? currentUser.profile.username.substring(0, 7) + '..' : currentUser.profile.username) : 'me')}
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.newIdBtn}
            onPress={onSignIn}
            activeOpacity={0.8}
          >
            <Text style={styles.newIdBtnIcon}>✨</Text>
            <Text style={styles.newIdBtnText}>Free Site</Text>
          </TouchableOpacity>
        )}

        {!currentUser && (
          <View
            style={[
              styles.liveIndicator,
              isLight && {
                backgroundColor: '#f1f5f9',
                borderColor: 'rgba(15, 23, 42, 0.1)',
              },
            ]}
          >
            <View style={styles.liveDot} />
            <Text style={[styles.liveText, isLight && { color: '#475569' }]}>LIVE</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 14,
    backgroundColor: 'rgba(3, 7, 18, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.07)',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
    minWidth: 0,
  },
  logoImage: {
    width: 34,
    height: 34,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(245, 158, 11, 0.5)',
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.3,
  },
  brandTitleAccent: {
    color: '#fbbf24',
  },
  brandSubtitle: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#94a3b8',
    letterSpacing: 0.2,
    marginTop: 0,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 0,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  liveText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 0.3,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    gap: 3,
  },
  adminVerifiedBadge: {
    backgroundColor: 'rgba(234, 179, 8, 0.15)',
    borderColor: 'rgba(234, 179, 8, 0.4)',
  },
  verifiedIcon: {
    fontSize: 10,
    color: '#34d399',
    fontWeight: '900',
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#34d399',
    letterSpacing: 0.5,
  },
  adminVerifiedText: {
    color: '#facc15',
  },
  newIdBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#10b981',
    gap: 4,
  },
  newIdBtnIcon: {
    fontSize: 11,
  },
  newIdBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#34d399',
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
    gap: 3,
  },
  coinPillIcon: {
    fontSize: 11,
  },
  coinPillText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#fbbf24',
  },
  bellBtn: {
    position: 'relative',
    width: 30,
    height: 28,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  bellBtnActive: {
    borderColor: 'rgba(56, 189, 248, 0.55)',
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
  },
  bellIcon: {
    fontSize: 13,
  },
  bellBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#ef4444',
    borderWidth: 1.5,
    borderColor: '#030712',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  bellBadgeText: {
    color: '#ffffff',
    fontSize: 8.5,
    fontWeight: '900',
  },
});
