import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../theme';

export default function MobileEssentialsEditor({
  profile = {},
  sectionsCount = 0,
  reelsCount = 0,
  unreadNotificationsCount = 0,
  unreadInquiriesCount = 0,
  userCoins = 25,
  onEditWebsite,
  onAddSection,
  onAddReel,
  onPreviewWebsite,
  onShareWebsite,
  onOpenQr,
  onOpenActivity,
  onOpenInquiries,
  onOpenWallet,
}) {
  const { isLight, colors } = useAppTheme();
  const [showMoreTools, setShowMoreTools] = useState(false);

  const essentialBlocks = [
    {
      id: 'edit',
      icon: 'color-palette-outline',
      color: '#10b981',
      title: 'Look, Story & Contact',
      subtitle: profile?.businessDetails?.heroHeadline || profile?.bio || 'Update name, bio, theme & WhatsApp',
      onPress: onEditWebsite,
    },
    {
      id: 'sections',
      icon: 'layers-outline',
      color: '#06b6d4',
      title: `Services & Sections (${sectionsCount})`,
      subtitle: 'Add rate cards, menus, or portfolio items',
      onPress: onAddSection,
    },
    {
      id: 'reels',
      icon: 'videocam-outline',
      color: '#a855f7',
      title: `Video Reels & Posts (${reelsCount})`,
      subtitle: 'Upload 60s showcase clips or boost any post',
      onPress: onAddReel,
    },
  ];

  return (
    <View style={[styles.card, isLight && { backgroundColor: '#ffffff', borderColor: 'rgba(15, 23, 42, 0.1)' }]}>
      <View style={styles.topRow}>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>FREE LIFETIME WEBSITE LIVE</Text>
        </View>
        <Text style={styles.freeTag}>₹0/year</Text>
      </View>

      <Text style={[styles.siteTitle, isLight && { color: colors.text }]} numberOfLines={1}>
        {profile?.name || 'My Website'}
      </Text>
      <Text style={styles.siteUrl} numberOfLines={1}>
        myprofile-official-web.vercel.app/p/{profile?.username || 'you'}
      </Text>

      {/* Primary One-Tap Website Actions */}
      <View style={styles.primaryActionsRow}>
        <TouchableOpacity style={styles.previewBtn} onPress={onPreviewWebsite} activeOpacity={0.85}>
          <Ionicons name="globe-outline" size={16} color="#020617" />
          <Text style={styles.previewBtnText}>Preview Site</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.secondaryBtn, isLight && { backgroundColor: '#f1f5f9', borderColor: '#cbd5e1' }]}
          onPress={onShareWebsite}
          activeOpacity={0.85}
        >
          <Ionicons name="share-social-outline" size={16} color="#10b981" />
          <Text style={[styles.secondaryBtnText, isLight && { color: colors.text }]}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.secondaryBtn, isLight && { backgroundColor: '#f1f5f9', borderColor: '#cbd5e1' }]}
          onPress={onOpenQr}
          activeOpacity={0.85}
        >
          <Ionicons name="qr-code-outline" size={16} color="#10b981" />
          <Text style={[styles.secondaryBtnText, isLight && { color: colors.text }]}>QR</Text>
        </TouchableOpacity>
      </View>

      {/* 3 Effortless Building Blocks */}
      <View style={styles.blocksList}>
        {essentialBlocks.map((b) => (
          <TouchableOpacity
            key={b.id}
            style={[styles.blockItem, isLight && { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }]}
            onPress={b.onPress}
            activeOpacity={0.8}
          >
            <View style={[styles.blockIconBox, { backgroundColor: `${b.color}20`, borderColor: `${b.color}40` }]}>
              <Ionicons name={b.icon} size={18} color={b.color} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.blockTitle, isLight && { color: colors.text }]} numberOfLines={1}>
                {b.title}
              </Text>
              <Text style={[styles.blockSub, isLight && { color: colors.textSecondary }]} numberOfLines={1}>
                {b.subtitle}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#64748b" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Collapsible More Tools */}
      <TouchableOpacity
        style={styles.moreToggle}
        onPress={() => setShowMoreTools((s) => !s)}
        activeOpacity={0.8}
      >
        <Text style={styles.moreToggleText}>More Tools (Leads, Coins &amp; Activity)</Text>
        <Ionicons name={showMoreTools ? 'chevron-up' : 'chevron-down'} size={16} color="#94a3b8" />
      </TouchableOpacity>

      {showMoreTools && (
        <View style={styles.toolsGrid}>
          <TouchableOpacity
            style={[styles.toolBtn, isLight && { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }]}
            onPress={onOpenInquiries}
          >
            <Ionicons name="mail-unread-outline" size={16} color="#fbbf24" />
            <Text style={[styles.toolBtnText, isLight && { color: colors.text }]}>
              Leads {unreadInquiriesCount > 0 ? `(${unreadInquiriesCount})` : ''}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toolBtn, isLight && { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }]}
            onPress={onOpenActivity}
          >
            <Ionicons name="notifications-outline" size={16} color="#38bdf8" />
            <Text style={[styles.toolBtnText, isLight && { color: colors.text }]}>
              Activity {unreadNotificationsCount > 0 ? `(${unreadNotificationsCount})` : ''}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toolBtn, isLight && { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }]}
            onPress={onOpenWallet}
          >
            <Ionicons name="sparkles-outline" size={16} color="#f59e0b" />
            <Text style={[styles.toolBtnText, isLight && { color: colors.text }]}>
              {userCoins} Coins
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.28)',
    marginBottom: 14,
    gap: 10,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10b981' },
  liveText: { fontSize: 11, fontWeight: '800', color: '#34d399', letterSpacing: 0.4 },
  freeTag: {
    fontSize: 11,
    fontWeight: '800',
    color: '#10b981',
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  siteTitle: { fontSize: 18, fontWeight: '900', color: '#ffffff' },
  siteUrl: { fontSize: 12, fontWeight: '600', color: '#10b981' },
  primaryActionsRow: { flexDirection: 'row', gap: 8, marginTop: 2 },
  previewBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 11,
  },
  previewBtnText: { fontSize: 13, fontWeight: '900', color: '#020617' },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 12,
    paddingVertical: 11,
  },
  secondaryBtnText: { fontSize: 12.5, fontWeight: '800', color: '#e2e8f0' },
  blocksList: { gap: 8, marginTop: 2 },
  blockItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 11,
    borderRadius: 14,
    backgroundColor: 'rgba(2, 6, 23, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  blockIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockTitle: { fontSize: 13.5, fontWeight: '800', color: '#f8fafc' },
  blockSub: { fontSize: 12, color: '#94a3b8', marginTop: 1 },
  moreToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
  },
  moreToggleText: { fontSize: 12, fontWeight: '700', color: '#94a3b8' },
  toolsGrid: { flexDirection: 'row', gap: 8 },
  toolBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  toolBtnText: { fontSize: 12, fontWeight: '700', color: '#e2e8f0' },
});
