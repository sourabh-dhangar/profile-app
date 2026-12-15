import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, useAppTheme } from '../theme';

export default function TabBar({
  activeTab,
  onTabPress,
  unreadReels = 0,
  unreadChats = 0,
  isAdmin = false,
  isAuthenticated = false,
}) {
  const { isLight } = useAppTheme();
  const tabs = isAuthenticated
    ? [
        { id: 'reels', label: 'Reels', iconActive: 'play-circle', iconInactive: 'play-circle-outline' },
        { id: 'discover', label: 'Discover', iconActive: 'compass', iconInactive: 'compass-outline' },
        { id: 'messages', label: 'Chat', iconActive: 'chatbubble-ellipses', iconInactive: 'chatbubble-ellipses-outline' },
        { id: 'profile', label: 'My Profile', iconActive: 'person-circle', iconInactive: 'person-circle-outline' },
        ...(isAdmin || activeTab === 'admin'
          ? [{ id: 'admin', label: 'Admin', iconActive: 'shield-checkmark', iconInactive: 'shield-checkmark-outline' }]
          : []),
        { id: 'login', label: 'Settings', iconActive: 'settings', iconInactive: 'settings-outline' },
      ]
    : [
        { id: 'reels', label: 'Reels', iconActive: 'play-circle', iconInactive: 'play-circle-outline' },
        { id: 'discover', label: 'Discover', iconActive: 'compass', iconInactive: 'compass-outline' },
        { id: 'profile', label: 'Profile', iconActive: 'person-circle', iconInactive: 'person-circle-outline', isLocked: true },
        { id: 'login', label: 'Sign In', iconActive: 'log-in', iconInactive: 'log-in-outline' },
      ];

  return (
    <View
      style={[
        styles.dockWrapper,
        isLight && { backgroundColor: 'rgba(248, 250, 252, 0.96)' },
      ]}
    >
      <View
        style={[
          styles.dockContainer,
          isLight && {
            backgroundColor: '#ffffff',
            borderColor: 'rgba(15, 23, 42, 0.1)',
            shadowOpacity: 0.12,
          },
        ]}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const activeColor = isLight ? '#059669' : '#34d399';
          const inactiveColor = tab.isLocked
            ? (isLight ? '#94a3b8' : '#475569')
            : (isLight ? '#64748b' : '#94a3b8');

          return (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tabButton,
                isActive && [
                  styles.tabButtonActive,
                  isLight && { backgroundColor: 'rgba(16, 185, 129, 0.1)' },
                ],
                tab.isLocked && styles.tabButtonLocked,
              ]}
              onPress={() => onTabPress(tab.id)}
              activeOpacity={0.75}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
            >
              <View
                style={[
                  styles.iconContainer,
                  isActive && styles.iconContainerActive,
                  isActive && isLight && { backgroundColor: 'rgba(16, 185, 129, 0.14)' },
                ]}
              >
                <Ionicons
                  name={isActive ? tab.iconActive : tab.iconInactive}
                  size={21}
                  color={isActive ? activeColor : inactiveColor}
                />
                {tab.id === 'reels' && unreadReels > 0 && isAuthenticated && (
                  <View style={[styles.badgeDot, isLight && { borderColor: '#ffffff' }]} />
                )}
                {tab.id === 'messages' && unreadChats > 0 && isAuthenticated && (
                  <View style={[styles.badgeDot, isLight && { borderColor: '#ffffff' }]} />
                )}
              </View>

              <Text
                style={[
                  styles.tabLabel,
                  isLight && { color: '#64748b' },
                  isActive && styles.tabLabelActive,
                  isActive && isLight && { color: '#059669' },
                  tab.isLocked && styles.tabLabelLocked,
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                {tab.label}
              </Text>

              {isActive ? (
                <View style={[styles.activePillIndicator, isLight && { backgroundColor: '#059669' }]} />
              ) : (
                <View style={styles.inactivePlaceholder} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dockWrapper: {
    paddingHorizontal: 14,
    paddingBottom: 10,
    paddingTop: 6,
    backgroundColor: 'rgba(3, 7, 18, 0.95)',
  },
  dockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(15, 23, 42, 0.96)',
    borderRadius: 24,
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    paddingHorizontal: 3,
    borderRadius: 16,
  },
  tabButtonActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  tabButtonLocked: {
    opacity: 0.65,
  },
  iconContainer: {
    position: 'relative',
    width: 34,
    height: 28,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainerActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
  },
  badgeDot: {
    position: 'absolute',
    top: 2,
    right: 4,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.rose,
    borderWidth: 1.5,
    borderColor: '#0f172a',
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#94a3b8',
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#34d399',
    fontWeight: '800',
  },
  tabLabelLocked: {
    color: '#475569',
  },
  activePillIndicator: {
    width: 14,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#10b981',
    marginTop: 3,
  },
  inactivePlaceholder: {
    width: 14,
    height: 3,
    marginTop: 3,
  },
});
