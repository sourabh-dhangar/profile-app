import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  Platform,
  StatusBar,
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

export default function NotificationPopupBanner({
  notification,
  visible,
  onPress,
  onDismiss,
}) {
  const { isLight } = useAppTheme();
  const translateY = useRef(new Animated.Value(-140)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible && notification) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 10,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -140,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, notification, translateY, opacity]);

  if (!visible || !notification) return null;

  const typeEmoji = ICON_BY_TYPE[notification.type] || '🔔';
  const avatarUrl = notification.actorProfileId?.photoUrl;
  const topOffset = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 8 : 50;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { top: topOffset, opacity, transform: [{ translateY }] },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={() => onPress && onPress(notification)}
        style={[
          styles.card,
          isLight && styles.cardLight,
        ]}
      >
        <View style={styles.leftIconBox}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.emojiCircle}>
              <Text style={styles.emojiText}>{typeEmoji}</Text>
            </View>
          )}
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{typeEmoji}</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={[styles.title, isLight && styles.titleLight]} numberOfLines={1}>
              {notification.title || 'New Notification'}
            </Text>
            <View style={styles.nowPill}>
              <Text style={styles.nowText}>NOW</Text>
            </View>
          </View>
          <Text style={[styles.message, isLight && styles.messageLight]} numberOfLines={2}>
            {notification.message || ''}
          </Text>
          <Text style={styles.tapHint}>Tap to view in Notification Center</Text>
        </View>

        <TouchableOpacity
          onPress={onDismiss}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.closeBtn}
        >
          <Text style={[styles.closeText, isLight && { color: '#64748b' }]}>✕</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 12,
    right: 12,
    zIndex: 1200,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.97)',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.45)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 14,
    gap: 12,
  },
  cardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderColor: 'rgba(2, 132, 199, 0.35)',
  },
  leftIconBox: {
    position: 'relative',
    width: 44,
    height: 44,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.5)',
  },
  emojiCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: {
    fontSize: 20,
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
  typeBadgeText: {
    fontSize: 10,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '800',
    color: '#f8fafc',
  },
  titleLight: {
    color: '#0f172a',
  },
  nowPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.45)',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 999,
  },
  nowText: {
    fontSize: 8.5,
    fontWeight: '900',
    color: '#34d399',
    letterSpacing: 0.4,
  },
  message: {
    fontSize: 12.5,
    color: '#cbd5e1',
    marginTop: 2,
    lineHeight: 17,
  },
  messageLight: {
    color: '#334155',
  },
  tapHint: {
    fontSize: 10,
    fontWeight: '700',
    color: '#38bdf8',
    marginTop: 4,
  },
  closeBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(148, 163, 184, 0.14)',
  },
  closeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#94a3b8',
  },
});
