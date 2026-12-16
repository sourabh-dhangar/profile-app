import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAppTheme } from '../theme';

const ICON_BY_TYPE = {
  like: '❤️',
  bookmark: '🔖',
  vouch: '⭐',
  inquiry: '💼',
  reply: '💬',
  chat: '💬',
  follow: '👥',
  boost: '🚀',
  referral: '🎁',
  system: '🔔',
};

export default function NotificationCenterModal({
  visible,
  onClose,
  notifications = [],
  unreadCount = 0,
  loading = false,
  onRefresh,
  onMarkRead,
  onMarkAllRead,
  onNotificationPress,
}) {
  const { isLight, colors } = useAppTheme();
  const [filter, setFilter] = useState('all');

  const filtered = notifications.filter((item) => {
    if (filter === 'likes') return item.type === 'like' || item.type === 'bookmark' || item.type === 'follow';
    if (filter === 'inquiries') return item.type === 'inquiry' || item.type === 'reply' || item.type === 'chat';
    if (filter === 'vouches') return item.type === 'vouch' || item.type === 'boost' || item.type === 'referral';
    return true;
  });

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.container,
            isLight && {
              backgroundColor: '#ffffff',
              borderColor: 'rgba(15, 23, 42, 0.12)',
            },
          ]}
        >
          <View style={styles.header}>
            <View style={{ flex: 1, minWidth: 0, paddingRight: 10 }}>
              <View style={styles.titleRow}>
                <Text style={[styles.title, isLight && { color: colors.text }]}>
                  🔔 Notification Center
                </Text>
                {unreadCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{unreadCount} New</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.subtitle, isLight && { color: '#64748b' }]}>
                Messages, likes, follows, skill vouches, and inquiries
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={[styles.closeText, isLight && { color: '#334155' }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.refreshBtn, isLight && { backgroundColor: '#f1f5f9', borderColor: '#cbd5e1' }]}
              onPress={onRefresh}
              disabled={loading}
              activeOpacity={0.75}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#38bdf8" />
              ) : (
                <Text style={styles.refreshText}>🔄 Refresh</Text>
              )}
            </TouchableOpacity>

            {unreadCount > 0 && onMarkAllRead && (
              <TouchableOpacity
                style={styles.markAllBtn}
                onPress={onMarkAllRead}
                activeOpacity={0.8}
              >
                <Text style={styles.markAllText}>✓ Mark all read</Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
            contentContainerStyle={styles.filterRow}
          >
            {[
              { key: 'all', label: `All (${notifications.length})` },
              {
                key: 'inquiries',
                label: `💬 Chats & Inquiries (${notifications.filter((n) => ['inquiry', 'reply', 'chat'].includes(n.type)).length})`,
              },
              {
                key: 'likes',
                label: `❤️ Reactions (${notifications.filter((n) => ['like', 'bookmark', 'follow'].includes(n.type)).length})`,
              },
              {
                key: 'vouches',
                label: `⭐ Vouches & Rewards (${notifications.filter((n) => ['vouch', 'boost', 'referral'].includes(n.type)).length})`,
              },
            ].map((tab) => {
              const isActive = filter === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.filterTab,
                    isLight && { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' },
                    isActive && styles.filterTabActive,
                  ]}
                  onPress={() => setFilter(tab.key)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      isLight && { color: '#475569' },
                      isActive && styles.filterTabTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {filtered.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyEmoji}>🔔</Text>
                <Text style={[styles.emptyTitle, isLight && { color: colors.text }]}>
                  No Notifications Yet
                </Text>
                <Text style={[styles.emptySub, isLight && { color: '#64748b' }]}>
                  {filter === 'all'
                    ? 'You will receive real-time alerts here and on your phone lock screen when someone messages you, likes your reels, follows you, or sends an inquiry.'
                    : 'No notifications in this category.'}
                </Text>
              </View>
            ) : (
              filtered.map((notif) => {
                const isUnread = !notif.read;
                const actor = notif.actorProfileId;
                const actorAvatar =
                  actor?.photoUrl ||
                  'https://ui-avatars.com/api/?name=User&background=1e293b&color=94a3b8&size=256';
                const icon = ICON_BY_TYPE[notif.type] || '🔔';
                const timeStr = notif.createdAt
                  ? new Date(notif.createdAt).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Recent';

                return (
                  <TouchableOpacity
                    key={notif._id}
                    style={[
                      styles.card,
                      isLight && { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' },
                      isUnread && (isLight ? styles.cardUnreadLight : styles.cardUnread),
                    ]}
                    onPress={() => {
                      if (isUnread && onMarkRead) {
                        onMarkRead(notif._id);
                      }
                      if (onNotificationPress) {
                        onNotificationPress(notif);
                      }
                    }}
                    activeOpacity={0.8}
                  >
                    <View style={styles.avatarBox}>
                      <Image source={{ uri: actorAvatar }} style={styles.avatar} />
                      <View style={styles.typeBadge}>
                        <Text style={styles.typeBadgeEmoji}>{icon}</Text>
                      </View>
                    </View>

                    <View style={styles.contentCol}>
                      <View style={styles.cardHeaderRow}>
                        <Text
                          style={[styles.cardTitle, isLight && { color: '#0f172a' }]}
                          numberOfLines={1}
                        >
                          {notif.title}
                        </Text>
                        <Text style={styles.cardTime}>{timeStr}</Text>
                      </View>
                      <Text
                        style={[styles.cardMessage, isLight && { color: '#475569' }]}
                        numberOfLines={2}
                      >
                        {notif.message}
                      </Text>
                      {isUnread && (
                        <View style={styles.unreadRow}>
                          <View style={styles.unreadDot} />
                          <Text style={styles.unreadTag}>New • Tap to open</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
            <View style={{ height: 24 }} />
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.footerCloseBtn} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.footerCloseText}>Close Notification Center</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.78)',
    justifyContent: 'flex-end',
  },
  container: {
    height: '86%',
    backgroundColor: '#0b1120',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 18,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 19,
    fontWeight: '900',
    color: '#f8fafc',
  },
  badge: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#38bdf8',
  },
  subtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: '#e2e8f0',
    fontSize: 15,
    fontWeight: '800',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 10,
  },
  refreshBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  refreshText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '800',
  },
  markAllBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  markAllText: {
    color: '#34d399',
    fontSize: 12,
    fontWeight: '800',
  },
  filterScroll: {
    flexGrow: 0,
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 10,
  },
  filterTab: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
  },
  filterTabActive: {
    borderColor: '#38bdf8',
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
  },
  filterTabText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#94a3b8',
  },
  filterTabTextActive: {
    color: '#38bdf8',
    fontWeight: '800',
  },
  list: {
    flex: 1,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 56,
    paddingHorizontal: 24,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#f8fafc',
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 19,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 10,
    gap: 12,
  },
  cardUnread: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  cardUnreadLight: {
    backgroundColor: '#eff6ff',
    borderColor: '#93c5fd',
  },
  avatarBox: {
    position: 'relative',
    width: 44,
    height: 44,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  typeBadge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeBadgeEmoji: {
    fontSize: 10,
  },
  contentCol: {
    flex: 1,
    minWidth: 0,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '800',
    color: '#f8fafc',
  },
  cardTime: {
    fontSize: 10.5,
    color: '#64748b',
    fontWeight: '600',
  },
  cardMessage: {
    fontSize: 12.5,
    color: '#cbd5e1',
    marginTop: 3,
    lineHeight: 17,
  },
  unreadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#38bdf8',
  },
  unreadTag: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#38bdf8',
  },
  footer: {
    paddingTop: 10,
  },
  footerCloseBtn: {
    backgroundColor: 'rgba(148, 163, 184, 0.14)',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  footerCloseText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '800',
  },
});
