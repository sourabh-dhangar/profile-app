import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, SafeAreaView, View, StatusBar, Text, TouchableOpacity, ActivityIndicator, BackHandler, Platform, Linking, AppState } from 'react-native';
import { COLORS, AppThemeContext, getThemeColors } from './src/theme';
import Header from './src/components/Header';
import TabBar from './src/components/TabBar';
import Toast from './src/components/Toast';
import CoinsWalletModal from './src/components/CoinsWalletModal';
import BoostReelModal from './src/components/BoostReelModal';
import NotificationCenterModal from './src/components/NotificationCenterModal';
import NotificationPopupBanner from './src/components/NotificationPopupBanner';

import ProfileScreen from './src/screens/ProfileScreen';
import ReelsScreen from './src/screens/ReelsScreen';
import DiscoverScreen from './src/screens/DiscoverScreen';
import MessagesScreen from './src/screens/MessagesScreen';
import LoginScreen from './src/screens/LoginScreen';
import AdminScreen from './src/screens/AdminScreen';

import { saveAuthSession, loadAuthSession, clearAuthSession, saveThemeMode, loadThemeMode } from './src/services/storage';
import {
  Notifications,
  registerForPushNotificationsAsync,
  updateAppBadgeCount,
} from './src/services/notifications';
import {
  fetchPublicProfile,
  fetchMyProfile,
  updateMyProfile,
  createSection,
  updateSection,
  deleteSection,
  reorderSections,
  fetchReels,
  createReel,
  likeReelApi,
  recordReelView,
  deleteReelApi,
  updateReelApi,
  fetchProfileAnalytics,
  sendInquiry,
  fetchMyInquiries,
  updateInquiryStatus,
  searchByPhone,
  requestOtp,
  verifyOtp,
  trackProfileView,
  fetchAdminUsers,
  fetchAdminAnalytics,
  updateAdminUserStatus,
  fetchAdminReports,
  resolveAdminReport,
  fetchFollowingReels,
  toggleFollowCreator,
  checkFollowStatus,
  toggleBookmarkReel,
  fetchSavedReels,
  replyToInquiry,
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  registerPushTokenApi,
  unregisterPushTokenApi,
  togglePinReel,
  vouchSkill,
  fetchUnreadChatCountApi,
  fetchReelByIdApi,
  deleteMyAccountApi,
  fetchAuthMeApi,
  fetchWalletApi,
  boostReelApi,
} from './src/services/api';


const DEFAULT_PROFILE_DATA = {
  profile: {
    name: 'Verified Creator',
    username: 'creator',
    profileType: 'Creator',
    bio: 'Digital Profile & Content Showcase building modern mobile experiences.',
    city: 'India',
    photoUrl: 'https://ui-avatars.com/api/?name=Creator&background=1e293b&color=10b981&size=256',
    theme: 'default',
    completionPercentage: 100,
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=http%3A%2F%2Flocalhost%3A8081%2Fp%2Fcreator&bgcolor=ffffff&color=020617&margin=8',
  },
  sections: [
    {
      _id: 'sec-1',
      title: 'Technical Skills & Stacks',
      type: 'skills',
      content: { items: ['React Native', 'Expo', 'Node.js', 'System Architecture', 'Tailwind'] },
    },
    {
      _id: 'sec-2',
      title: 'Work Experience',
      type: 'experience',
      content: { text: 'Staff Mobile Engineer @ Tech Innovators (2022-Present). Architected cross-platform video feed apps.' },
    },
    {
      _id: 'sec-3',
      title: 'Education',
      type: 'education',
      content: { text: 'B.Tech in Computer Science & Engineering • Honors' },
    },
  ],
  reels: [
    {
      _id: 'demo-reel-1',
      caption: 'Building smooth 60fps vertical swipe video reels in React Native!',
      likesCount: 142,
      viewsCount: 1240,
      thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
    },
  ],
};

const DEFAULT_REELS = [
  {
    _id: 'reel-demo-1',
    isDemo: true,
    caption: 'Speedrunning mobile UI/UX engineering with dark glassmorphism & fluid animations 🚀',
    likesCount: 384,
    viewsCount: 2890,
    thumbnailUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
    profileId: {
      name: 'Sourabh Kumar Dhangar',
      username: 'sourabh-dhangar',
      photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400',
    },
  },
  {
    _id: 'reel-demo-2',
    isDemo: true,
    caption: 'Design systems breakdown: Color tokens, typography hierarchy, and micro-interactions.',
    likesCount: 195,
    viewsCount: 1420,
    thumbnailUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800',
    profileId: {
      name: 'Kavya Verma',
      username: 'kavya_ux',
      photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
    },
  },
  {
    _id: 'reel-demo-3',
    isDemo: true,
    caption: 'Interventional cardiology: Preventive wellness and daily heart vitality tips 🩺',
    likesCount: 420,
    viewsCount: 3100,
    thumbnailUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800',
    profileId: {
      name: 'Dr. Arjun Mehta',
      username: 'dr_arjun_mehta',
      photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400',
    },
  },
];

class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.log('App ErrorBoundary caught:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#030712', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(244,63,94,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#f43f5e' }} />
          </View>
          <Text style={{ fontSize: 20, fontWeight: '900', color: '#ffffff', marginBottom: 8, textAlign: 'center' }}>ProfileGO App</Text>
          <Text style={{ fontSize: 13, color: '#94a3b8', textAlign: 'center', marginBottom: 24, lineHeight: 18 }}>
            {this.state.error?.message || 'Recovering session...'}
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: '#10b981', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14 }}
            onPress={() => this.setState({ hasError: false, error: null })}
            activeOpacity={0.8}
          >
            <Text style={{ color: '#030712', fontWeight: '900', fontSize: 14 }}>Tap to Refresh</Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

function MainApp() {
  const [activeTab, setActiveTab] = useState('reels'); // 'login' | 'profile' | 'reels' | 'discover' | 'admin'
  const [themeMode, setThemeMode] = useState('dark');
  const isLight = themeMode === 'light';
  const themeColors = getThemeColors(themeMode);

  const toggleTheme = () => {
    const next = themeMode === 'light' ? 'dark' : 'light';
    setThemeMode(next);
    saveThemeMode(next);
  };

  // Toast Notification State
  const [toast, setToast] = useState({ message: '', type: 'info', visible: false });

  const showToast = (message, type = 'info') => {
    setToast({ message, type, visible: true });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2800);
  };

  // Profile State
  const [profileUsername, setProfileUsername] = useState('');
  const [profileData, setProfileData] = useState(DEFAULT_PROFILE_DATA);
  const [loadingProfile, setLoadingProfile] = useState(false);

  // Reels & Social State
  const [reels, setReels] = useState(DEFAULT_REELS);
  const [loadingReels, setLoadingReels] = useState(false);
  const [reelsFeedTab, setReelsFeedTab] = useState('forYou'); // 'forYou' | 'following'
  const [isFollowingCurrentProfile, setIsFollowingCurrentProfile] = useState(false);
  const [deepLinkReelId, setDeepLinkReelId] = useState(null);

  // Chat & Messaging State
  const [unreadChatsCount, setUnreadChatsCount] = useState(0);
  const [chatTargetUsername, setChatTargetUsername] = useState(null);

  // Coins Wallet, Referral & Boost State
  const [walletModalVisible, setWalletModalVisible] = useState(false);
  const [walletData, setWalletData] = useState({
    coins: 25,
    totalCoinsEarned: 25,
    totalCoinsSpent: 0,
    referralCode: '',
    referralLink: '',
    referralCount: 0,
    transactions: [],
    boostedPosts: [],
  });
  const [loadingWallet, setLoadingWallet] = useState(false);
  const [boostTargetReel, setBoostTargetReel] = useState(null);
  const [boostingReel, setBoostingReel] = useState(false);
  const [pendingReferralCode, setPendingReferralCode] = useState('');


  // Discover State
  const [searchPhone, setSearchPhone] = useState('');
  const [discoverResult, setDiscoverResult] = useState(null);
  const [discoverMsg, setDiscoverMsg] = useState('');
  const [loadingDiscover, setLoadingDiscover] = useState(false);

  // Auth State & User Isolation
  const [mobileInput, setMobileInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpStep, setOtpStep] = useState(1);
  const [authMsg, setAuthMsg] = useState('');
  const [authToken, setAuthToken] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [isRestoringSession, setIsRestoringSession] = useState(true);

  // Creator Analytics State
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Inquiries & Proposals State
  const [inquiries, setInquiries] = useState([]);
  const [unreadInquiriesCount, setUnreadInquiriesCount] = useState(0);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  // Notifications Hub State
  const [notifications, setNotifications] = useState([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationCenterVisible, setNotificationCenterVisible] = useState(false);
  const [popupNotification, setPopupNotification] = useState(null);
  const [popupVisible, setPopupVisible] = useState(false);

  const expoPushTokenRef = useRef(null);
  const lastSeenNotifIdRef = useRef(null);
  const popupTimerRef = useRef(null);

  // Super Admin Governance State
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminAnalytics, setAdminAnalytics] = useState(null);
  const [adminReports, setAdminReports] = useState([]);
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  const activeDeepLinkRef = useRef(false);
  const desiredProfileUsernameRef = useRef(null);
  const deepLinkReelIdRef = useRef(null);
  const deepLinkReelObjRef = useRef(null);
  const expiredHandledRef = useRef(false);

  const handleExpiredSession = async () => {
    if (expiredHandledRef.current) return;
    expiredHandledRef.current = true;
    setAuthToken(null);
    setCurrentUser(null);
    setUnreadChatsCount(0);
    setUnreadNotificationsCount(0);
    setNotifications([]);
    setWalletData({
      coins: 25,
      totalCoinsEarned: 25,
      totalCoinsSpent: 0,
      referralCode: '',
      referralLink: '',
      referralCount: 0,
      transactions: [],
      boostedPosts: [],
    });
    await clearAuthSession().catch(() => {});
    setActiveTab((prev) => (prev === 'messages' || prev === 'profile' || prev === 'admin' ? 'login' : prev));
    showToast('Session expired — please sign in again', 'info');
  };

  // Restore persistent mobile session across app restarts & tab reloads
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const savedTheme = await loadThemeMode();
        if (savedTheme === 'light' || savedTheme === 'dark') {
          setThemeMode(savedTheme);
        }
        const savedSession = await loadAuthSession();
        if (savedSession && savedSession.token) {
          const { token, user } = savedSession;
          const meRes = await fetchAuthMeApi(token).catch(() => null);
          if (meRes && meRes.status === 401) {
            await clearAuthSession().catch(() => {});
            setIsRestoringSession(false);
            if (!activeDeepLinkRef.current) {
              setActiveTab('reels');
            }
            return;
          }

          expiredHandledRef.current = false;
          setAuthToken(token);
          const freshUser = meRes?.success && meRes.data ? meRes.data : user;
          if (freshUser) {
            setCurrentUser(freshUser);
            if (!activeDeepLinkRef.current) {
              if (freshUser.profile?.username) {
                setProfileUsername(freshUser.profile.username);
              }
              if (freshUser.profile) {
                setProfileData((prev) => ({
                  ...prev,
                  profile: freshUser.profile,
                  sections: freshUser.sections || prev.sections || [],
                  reels: freshUser.reels || prev.reels || [],
                }));
              }
            }
          }
          // Direct reel section opens immediately on app open unless launched via deep link
          if (!activeDeepLinkRef.current) {
            setActiveTab('reels');
            loadMyProfile(token, freshUser?.profile?.username);
          }
          setIsRestoringSession(false);

          // Background sync wallet balance without disrupting deep-linked view
          loadWallet(token);
          return;
        }
      } catch (err) {
        console.log('[Auth] Session restore error:', err.message);
      } finally {
        setIsRestoringSession(false);
      }
      // Direct reel section opens immediately on the app unless launched via deep link
      if (!activeDeepLinkRef.current) {
        setActiveTab('reels');
      }
    };
    restoreSession();
    // Pre-fetch reels immediately so the feed is instant
    loadReels('forYou');
  }, []);

  // Handle Android Hardware Back Button safely without resetting session (returns to Reels home)
  useEffect(() => {
    const onBackPress = () => {
      if (activeTab !== 'reels') {
        setActiveTab('reels');
        return true;
      }
      return false;
    };
    const backSub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backSub.remove();
  }, [activeTab]);

  // Strict Authentication Guard when activeTab changes
  useEffect(() => {
    if (isRestoringSession) return;
    const isAuth = Boolean(authToken || currentUser?.token);
    if (!isAuth && ((activeTab === 'profile' && !profileUsername) || activeTab === 'admin' || activeTab === 'messages')) {
      setActiveTab('login');
      return;
    }

    if (activeTab === 'profile' && isAuth) {
      const effectiveToken = authToken || currentUser?.token;
      if (effectiveToken && profileUsername === currentUser?.profile?.username && !activeDeepLinkRef.current) {
        loadMyProfile(effectiveToken);
      } else if (profileUsername && !activeDeepLinkRef.current) {
        loadProfile(profileUsername);
        if (effectiveToken) {
          loadNotifications(effectiveToken);
        }
      } else if (effectiveToken) {
        loadNotifications(effectiveToken);
      }
    } else if (activeTab === 'reels') {
      loadReels();
    } else if (activeTab === 'admin' && isAuth) {
      loadAdminData(currentUser?.token || authToken);
    }
  }, [activeTab, authToken, isRestoringSession]);

  const handleStartChat = (targetUsername) => {
    const token = authToken || currentUser?.token;
    if (!token) {
      showToast('Sign in to start a direct chat 💬', 'info');
      setActiveTab('login');
      return;
    }
    if (targetUsername && targetUsername === currentUser?.profile?.username) {
      showToast('You cannot message yourself', 'info');
      return;
    }
    setChatTargetUsername(targetUsername || null);
    setActiveTab('messages');
  };

  // Poll unread chat count when authenticated
  useEffect(() => {
    const token = authToken || currentUser?.token;
    if (!token) {
      setUnreadChatsCount(0);
      return;
    }
    const checkUnread = () => {
      fetchUnreadChatCountApi(token)
        .then((res) => {
          if (res?.status === 401) {
            handleExpiredSession();
            return;
          }
          if (res?.success && typeof res.data?.unreadCount === 'number') {
            setUnreadChatsCount(res.data.unreadCount);
          }
        })
        .catch(() => {});
    };
    checkUnread();
    const timer = setInterval(checkUnread, 10000);
    return () => clearInterval(timer);
  }, [authToken, currentUser]);

  // Deep Link & Universal/App Link Handler (https://myprofile-official-web.vercel.app & myprofile://)
  useEffect(() => {
    const reservedRootPaths = new Set([
      'login', 'register', 'dashboard', 'discover', 'reels',
      'privacy', 'privacy-policy', 'admin', 'messages', 'api', 'assets', '.well-known',
    ]);

    const handleIncomingUrl = async (rawUrl) => {
      if (!rawUrl || typeof rawUrl !== 'string') return;
      try {
        const cleaned = rawUrl.replace(/^myprofile:\/\//i, 'https://myprofile-official-web.vercel.app/');
        const parsed = new URL(cleaned);
        const pathParts = parsed.pathname.split('/').filter(Boolean);
        const firstSeg = (pathParts[0] || '').toLowerCase();
        const queryReelId = parsed.searchParams.get('reelId');
        const queryRefCode = parsed.searchParams.get('ref');

        if (queryRefCode || (firstSeg === 'ref' && pathParts[1])) {
          const refCode = decodeURIComponent(queryRefCode || pathParts[1]).trim().toUpperCase();
          if (refCode) {
            activeDeepLinkRef.current = true;
            setPendingReferralCode(refCode);
            setActiveTab('login');
            showToast(`Referral code ${refCode} applied! Sign up to reward +25 coins 🪙`, 'success');
            return;
          }
        }

        if (queryReelId || (firstSeg === 'r' && pathParts[1])) {
          const targetId = String(queryReelId || pathParts[1]).trim();
          if (!targetId) return;
          activeDeepLinkRef.current = true;
          deepLinkReelIdRef.current = targetId;
          setReelsFeedTab('forYou');
          setDeepLinkReelId(targetId);
          setActiveTab('reels');
          try {
            const res = await fetchReelByIdApi(targetId);
            if (res?.success && res.data?.reel && deepLinkReelIdRef.current === targetId) {
              const targetReel = res.data.reel;
              deepLinkReelObjRef.current = targetReel;
              setReels((prev) => {
                const rest = (prev || []).filter((r) => String(r._id || r.id) !== String(targetId));
                return [targetReel, ...rest];
              });
              setDeepLinkReelId(targetId);
            }
          } catch (e) {}
          return;
        }

        if (firstSeg === 'p' && pathParts[1]) {
          const targetUsername = decodeURIComponent(pathParts[1]).trim().toLowerCase();
          if (!targetUsername) return;
          activeDeepLinkRef.current = true;
          desiredProfileUsernameRef.current = targetUsername;
          setProfileUsername(targetUsername);
          setActiveTab('profile');
          loadProfile(targetUsername);
          return;
        }

        if (firstSeg === 'messages' && pathParts[1]) {
          activeDeepLinkRef.current = true;
          handleStartChat(decodeURIComponent(pathParts[1]).toLowerCase());
          return;
        }

        if (firstSeg === 'reels') {
          activeDeepLinkRef.current = true;
          setActiveTab('reels');
          return;
        }

        if (firstSeg === 'discover') {
          activeDeepLinkRef.current = true;
          setActiveTab('discover');
          return;
        }

        if (firstSeg === 'login') {
          activeDeepLinkRef.current = true;
          setActiveTab('login');
          return;
        }

        if (pathParts.length === 1 && firstSeg && !reservedRootPaths.has(firstSeg)) {
          const targetUsername = decodeURIComponent(firstSeg).trim().toLowerCase();
          if (!targetUsername) return;
          activeDeepLinkRef.current = true;
          desiredProfileUsernameRef.current = targetUsername;
          setProfileUsername(targetUsername);
          setActiveTab('profile');
          loadProfile(targetUsername);
          return;
        }
      } catch (err) {
        console.warn('Deep link parse skipped:', err.message);
      }
    };

    Linking.getInitialURL().then((url) => {
      if (url) handleIncomingUrl(url);
    });
    const sub = Linking.addEventListener('url', (event) => {
      if (event?.url) handleIncomingUrl(event.url);
    });
    return () => sub?.remove?.();
  }, []);

  const loadAdminData = async (token) => {
    const effectiveToken = token || authToken || currentUser?.token;
    if (!effectiveToken) return;
    setLoadingAdmin(true);
    try {
      const [usersRes, analyticsRes, reportsRes] = await Promise.all([
        fetchAdminUsers(effectiveToken),
        fetchAdminAnalytics(effectiveToken),
        fetchAdminReports(effectiveToken),
      ]);
      if (usersRes?.success && usersRes.data?.users) {
        setAdminUsers(usersRes.data.users);
      }
      if (analyticsRes?.success && analyticsRes.data) {
        setAdminAnalytics(analyticsRes.data);
      }
      if (reportsRes?.success && reportsRes.data?.reports) {
        setAdminReports(reportsRes.data.reports);
      }
    } catch (err) {
      console.log('Error loading admin data:', err.message);
    } finally {
      setLoadingAdmin(false);
    }
  };

  const loadWallet = async (tokenOverride) => {
    const token = tokenOverride || authToken || currentUser?.token;
    if (!token) return;
    setLoadingWallet(true);
    try {
      const res = await fetchWalletApi(token);
      if (res?.status === 401) {
        handleExpiredSession();
        return;
      }
      if (res?.success && res.data) {
        setWalletData(res.data);
        setCurrentUser((prev) => {
          if (!prev) return prev;
          const nextUserObj = {
            ...(prev.user || {}),
            coins: res.data.coins,
            totalCoinsEarned: res.data.totalCoinsEarned ?? prev.user?.totalCoinsEarned ?? 25,
            totalCoinsSpent: res.data.totalCoinsSpent ?? prev.user?.totalCoinsSpent ?? 0,
            referralCode: res.data.referralCode,
            referralLink: res.data.referralLink,
            referralCount: res.data.referralCount,
          };
          const updated = { ...prev, user: nextUserObj };
          saveAuthSession(token, updated).catch(() => {});
          return updated;
        });
      }
    } catch (err) {
      console.log('Wallet sync notice:', err.message);
    } finally {
      setLoadingWallet(false);
    }
  };

  const handleOpenWallet = () => {
    const token = authToken || currentUser?.token;
    if (!token) {
      showToast('Sign in to view your Coins Wallet & Referral Code 🪙', 'info');
      setActiveTab('login');
      return;
    }
    setWalletModalVisible(true);
    loadWallet(token);
  };

  const handleRequestBoost = (reel) => {
    if (!reel?._id) return;
    if (reel.isDemo || String(reel._id).startsWith('demo') || String(reel._id).startsWith('reel-demo')) {
      showToast('This is a sample reel. Boost any creator reel or upload your own post!', 'info');
      return;
    }
    const token = authToken || currentUser?.token;
    if (!token) {
      showToast('Sign in to get 25 free coins & boost posts 🚀', 'info');
      setActiveTab('login');
      return;
    }
    setBoostTargetReel(reel);
    loadWallet(token);
  };

  const handleConfirmBoost = async (reel) => {
    const token = authToken || currentUser?.token;
    if (!token || !reel?._id) return;
    setBoostingReel(true);
    try {
      const res = await boostReelApi(token, reel._id);
      if (res?.success && res.data) {
        const nextCoins = res.data.coins;
        const nextSpent = res.data.totalCoinsSpent;
        const nextEarned = res.data.totalCoinsEarned;
        const boostedReelInfo = res.data.reel || {};

        setWalletData((prev) => ({
          ...prev,
          coins: nextCoins,
          ...(typeof nextSpent === 'number' ? { totalCoinsSpent: nextSpent } : {}),
          ...(typeof nextEarned === 'number' ? { totalCoinsEarned: nextEarned } : {}),
        }));
        setCurrentUser((prev) => {
          if (!prev) return prev;
          const updated = {
            ...prev,
            user: {
              ...(prev.user || {}),
              coins: nextCoins,
              ...(typeof nextSpent === 'number' ? { totalCoinsSpent: nextSpent } : {}),
              ...(typeof nextEarned === 'number' ? { totalCoinsEarned: nextEarned } : {}),
            },
          };
          saveAuthSession(token, updated).catch(() => {});
          return updated;
        });

        const mergeBoost = (r) =>
          String(r._id) === String(reel._id)
            ? {
                ...r,
                boostCount: boostedReelInfo.boostCount ?? (r.boostCount || 0) + 1,
                boostedUntil: boostedReelInfo.boostedUntil || r.boostedUntil,
                isBoosted: true,
                algorithmicScore: boostedReelInfo.algorithmicScore ?? r.algorithmicScore,
              }
            : r;

        setReels((prev) => prev.map(mergeBoost));
        setProfileData((prev) =>
          prev ? { ...prev, reels: (prev.reels || []).map(mergeBoost) } : prev
        );
        setBoostTargetReel(null);
        showToast(res.message || 'Post boosted for 24h! 🚀', 'success');
        loadReels(reelsFeedTab);
        loadWallet(token);
      } else {
        if (res?.code === 'INSUFFICIENT_COINS' && typeof res?.data?.currentCoins === 'number') {
          setWalletData((prev) => ({ ...prev, coins: res.data.currentCoins }));
          setCurrentUser((prev) =>
            prev ? { ...prev, user: { ...(prev.user || {}), coins: res.data.currentCoins } } : prev
          );
        }
        showToast(res?.message || 'Could not boost post', 'error');
      }
    } catch (err) {
      showToast(err?.message || 'Network error while boosting post', 'error');
    } finally {
      setBoostingReel(false);
    }
  };

  const loadAnalytics = async (token) => {
    if (!token) return;
    setLoadingAnalytics(true);
    try {
      const res = await fetchProfileAnalytics(token);
      if (res.success && res.data) {
        setAnalyticsData(res.data);
      }
    } catch (err) {
      console.log('Error fetching analytics:', err.message);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const loadInquiries = async (token) => {
    if (!token) return;
    setLoadingInquiries(true);
    try {
      const res = await fetchMyInquiries(token);
      if (res.success && res.data) {
        setInquiries(res.data.inquiries || []);
        setUnreadInquiriesCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.log('Error fetching inquiries:', err.message);
    } finally {
      setLoadingInquiries(false);
    }
  };

  const loadMyProfile = async (token, fallbackUsername) => {
    setLoadingProfile(true);
    setIsFollowingCurrentProfile(false);
    try {
      const res = await fetchMyProfile(token);
      if (res?.status === 401) {
        handleExpiredSession();
        return;
      }
      if (res.success && res.data) {
        const safeProfile = {
          ...res.data.profile,
          businessDetails: res.data.profile?.businessDetails || {
            businessName: '',
            tagline: '',
            timing: '',
            address: '',
            googleMapsUrl: '',
            whatsappNumber: '',
            bookingUrl: '',
            upiId: '',
            gstNumber: '',
          },
          verifiedBadge: res.data.profile?.verifiedBadge || 'verified_pro',
          followersCount: res.data.profile?.followersCount || 0,
          followingCount: res.data.profile?.followingCount || 0,
          testimonials: res.data.profile?.testimonials || [],
        };
        const shouldApplyOwnProfile =
          !desiredProfileUsernameRef.current ||
          desiredProfileUsernameRef.current === safeProfile.username;
        if (shouldApplyOwnProfile) {
          setProfileData({
            ...res.data,
            profile: safeProfile,
            sections: res.data.sections || [],
            reels: res.data.reels || [],
          });
          if (safeProfile?.username) {
            setProfileUsername(safeProfile.username);
          }
        }
        setCurrentUser((prev) => ({
          ...prev,
          profile: safeProfile,
        }));
        loadAnalytics(token);
        loadInquiries(token);
        loadNotifications(token);
        return;
      }
    } catch (err) {
      console.log('Error loading my profile:', err.message);
    } finally {
      setLoadingProfile(false);
    }

    if (fallbackUsername) {
      await loadProfile(fallbackUsername);
    }
  };

  const loadProfile = async (username) => {
    setLoadingProfile(true);
    try {
      const res = await fetchPublicProfile(username);
      if (desiredProfileUsernameRef.current && desiredProfileUsernameRef.current !== username) {
        return;
      }
      if (res.success) {
        setProfileData(res.data);
        trackProfileView(username);
        const token = authToken || currentUser?.token;
        if (token && currentUser?.profile?.username && currentUser.profile.username !== username) {
          checkFollowStatus(token, username).then((fRes) => {
            if (fRes?.success) {
              setIsFollowingCurrentProfile(Boolean(fRes.data?.isFollowing));
            }
          }).catch(() => {});
        } else {
          setIsFollowingCurrentProfile(false);
        }
      } else {
        setProfileData(null);
        showToast(res?.message || 'Profile not found or currently private', 'error');
      }
    } catch (e) {
      console.log('Profile loading error:', e.message);
      setProfileData(null);
      showToast('Unable to load profile. Please check your connection and try again.', 'error');
    } finally {
      setLoadingProfile(false);
    }
  };

  const loadReels = async (feedTab = reelsFeedTab, tag = '', search = '') => {
    setLoadingReels(true);
    try {
      if (feedTab === 'following') {
        const token = authToken || currentUser?.token;
        if (!token) {
          setReels([]);
          return;
        }
        const res = await fetchFollowingReels(token);
        if (res.success && res.data?.reels) {
          setReels(res.data.reels);
        } else {
          setReels([]);
        }
      } else if (feedTab === 'saved') {
        const token = authToken || currentUser?.token;
        if (!token) {
          setReels([]);
          return;
        }
        const res = await fetchSavedReels(token);
        if (res.success && res.data?.reels) {
          setReels(res.data.reels);
        } else {
          setReels([]);
        }
      } else {
        const res = await fetchReels(1, 50, tag, search);
        let nextReels = res.success && res.data?.reels?.length > 0
          ? res.data.reels
          : [
            {
              _id: 'reel-demo-1',
              caption: 'Speedrunning mobile UI/UX engineering with dark glassmorphism & fluid animations 🚀',
              likesCount: 384,
              viewsCount: 2890,
              thumbnailUrl:
                'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
              profileId: {
                name: 'Sourabh Kumar Dhangar',
                username: 'sourabh-dhangar',
                photoUrl:
                  'https://ui-avatars.com/api/?name=User&background=1e293b&color=94a3b8&size=256',
              },
            },
            {
              _id: 'reel-demo-2',
              caption: 'Design systems breakdown: Color tokens, typography hierarchy, and micro-interactions.',
              likesCount: 195,
              viewsCount: 1420,
              thumbnailUrl:
                'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800',
              profileId: {
                name: 'Priya Patel',
                username: 'priya_design',
                photoUrl:
                  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
              },
            },
            {
              _id: 'reel-demo-3',
              caption: 'Next-gen privacy: Zero-knowledge phone discovery with salted HMAC-SHA256 indexing 🛡️',
              likesCount: 512,
              viewsCount: 4200,
              thumbnailUrl:
                'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800',
              profileId: {
                name: 'Alex Vance',
                username: 'alex_cyber',
                photoUrl:
                  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
              },
            },
          ];

        const targetId = deepLinkReelIdRef.current;
        if (targetId && !tag && !search) {
          const matchInFeed = nextReels.find((r) => String(r._id || r.id) === String(targetId));
          const pinnedReel = matchInFeed || (
            deepLinkReelObjRef.current && String(deepLinkReelObjRef.current._id || deepLinkReelObjRef.current.id) === String(targetId)
              ? deepLinkReelObjRef.current
              : null
          );
          if (pinnedReel) {
            const rest = nextReels.filter((r) => String(r._id || r.id) !== String(targetId));
            nextReels = [pinnedReel, ...rest];
            setDeepLinkReelId(targetId);
          }
        }
        setReels(nextReels);
      }
    } catch (e) {
      console.log('Reels error:', e.message);
      if (feedTab === 'following') {
        setReels([]);
      } else {
        // Fallback
        setReels([
          {
            _id: 'reel-demo-1',
            caption: 'Speedrunning mobile UI/UX engineering with dark glassmorphism 🚀',
            likesCount: 245,
            viewsCount: 1820,
            thumbnailUrl:
              'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
            profileId: {
                name: 'Sourabh Kumar Dhangar',
                username: 'sourabh-dhangar',
              photoUrl:
                'https://ui-avatars.com/api/?name=User&background=1e293b&color=94a3b8&size=256',
            },
          },
        ]);
      }
    } finally {
      setLoadingReels(false);
    }
  };

  const handleSwitchReelsFeedTab = (tab, tag = '', search = '') => {
    if (tab !== 'forYou' || tag || search) {
      deepLinkReelIdRef.current = null;
      deepLinkReelObjRef.current = null;
    }
    setReelsFeedTab(tab);
    loadReels(tab, tag, search);
  };

  const handleReplyInquiry = async (inquiryId, message) => {
    const token = authToken || currentUser?.token;
    if (!token) {
      showToast('Please sign in to reply to inquiries', 'error');
      return false;
    }
    try {
      const res = await replyToInquiry(token, inquiryId, message);
      if (res.success && res.data) {
        showToast('Reply sent to client! 🚀', 'success');
        setInquiries((prev) =>
          prev.map((inq) => (inq._id === inquiryId ? res.data : inq))
        );
        return true;
      }
      showToast(res.message || 'Failed to send reply', 'error');
      return false;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    }
  };

  const handleToggleBookmark = async (reelId) => {
    const token = authToken || currentUser?.token;
    if (!token) {
      showToast('Please sign in to save reels to your vault', 'info');
      setActiveTab('login');
      return null;
    }
    try {
      const res = await toggleBookmarkReel(token, reelId);
      if (res.success && res.data) {
        showToast(res.message, 'success');
        return res.data;
      }
      return null;
    } catch (err) {
      showToast(err.message, 'error');
      return null;
    }
  };

  const handleToggleFollow = async (targetUsername) => {
    const token = authToken || currentUser?.token;
    if (!token) {
      showToast('Please sign in to follow creators', 'error');
      return false;
    }
    try {
      const res = await toggleFollowCreator(token, targetUsername);
      if (res.success && res.data) {
        const isNowFollowing = res.data.isFollowing;
        setIsFollowingCurrentProfile(isNowFollowing);
        setProfileData((prev) => {
          if (prev?.profile?.username === targetUsername) {
            return {
              ...prev,
              profile: {
                ...prev.profile,
                followersCount: res.data.followersCount,
              },
            };
          }
          return prev;
        });
        showToast(
          isNowFollowing ? `Now following @${targetUsername}! 🎉` : `Unfollowed @${targetUsername}`,
          'success'
        );
        return true;
      } else {
        showToast(res.message || 'Could not update follow status', 'error');
        return false;
      }
    } catch (err) {
      showToast('Could not complete follow request', 'error');
      return false;
    }
  };

  const handleSearchPhone = async () => {
    setLoadingDiscover(true);
    setDiscoverResult(null);
    setDiscoverMsg('');
    try {
      const res = await searchByPhone(searchPhone);
      if (res.success && res.data) {
        setDiscoverResult(res.data);
        showToast('Profile discovered!', 'success');
      } else {
        setDiscoverMsg(res.message || 'No discoverable profile found for this phone number.');
      }
    } catch (e) {
      // Fallback demo match for demo testing
      if (searchPhone === '9876543210') {
        setDiscoverResult({
          name: 'Rahul Sharma',
          username: 'rahul_dev',
          profileType: 'Engineer',
          category: 'IT & Software',
          city: 'Bengaluru, India',
          photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400',
        });
        showToast('Demo profile matched!', 'success');
      } else if (searchPhone === '9820112233') {
        setDiscoverResult({
          name: 'Dr. Arjun Mehta',
          username: 'dr_arjun_mehta',
          profileType: 'Doctor & Clinic',
          category: 'Doctor & Clinic',
          city: 'Indiranagar, Bengaluru',
          photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400',
        });
        showToast('Dr. Arjun Mehta matched!', 'success');
      } else if (searchPhone === '9820223344') {
        setDiscoverResult({
          name: 'Pooja Hegde Studios',
          username: 'pooja_hegde',
          profileType: 'Content Creator & Artist',
          category: 'Content Creator & Artist',
          city: 'Colaba, Mumbai',
          photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
        });
        showToast('Pooja Hegde Studios matched!', 'success');
      } else {
        setDiscoverMsg('No profile found. Ensure owner enabled "Allow Mobile Discovery".');
      }
    } finally {
      setLoadingDiscover(false);
    }
  };

  const handleAuthSuccess = async (authData) => {
    if (!authData) return;
    expiredHandledRef.current = false;
    activeDeepLinkRef.current = false;
    const token = authData.token;
    const profile = authData.profile;
    desiredProfileUsernameRef.current = profile?.username || null;
    const user = authData.user;
    const loggedUser = { token, user, profile };

    await saveAuthSession(token, loggedUser);

    setAuthToken(token);
    setCurrentUser(loggedUser);
    setProfileUsername(profile?.username);

    if (profile) {
      const safeProfile = {
        ...profile,
        businessDetails: profile.businessDetails || {
          businessName: '',
          tagline: '',
          timing: '',
          address: '',
          googleMapsUrl: '',
          whatsappNumber: '',
          bookingUrl: '',
          upiId: '',
          gstNumber: '',
        },
        verifiedBadge: profile.verifiedBadge || 'verified_pro',
        followersCount: profile.followersCount || 0,
        followingCount: profile.followingCount || 0,
        testimonials: profile.testimonials || [],
      };
      setProfileData({
        profile: safeProfile,
        sections: authData.sections || [],
        reels: authData.reels || [],
      });
    }

    await loadMyProfile(token, profile?.username);
    loadWallet(token);

    if (user?.role === 'admin') {
      loadAdminData(token);
      setActiveTab('admin');
      showToast('Welcome, Super Admin! Governance console ready.', 'success');
    } else {
      setActiveTab('profile');
      showToast(`Welcome, ${profile?.name || user?.name || 'Creator'}! Your ID is active.`, 'success');
    }
  };

  const handleSendOtp = async (mode = 'signin') => {
    setAuthMsg('');
    setLoadingAuth(true);
    try {
      const res = await requestOtp(mobileInput, '+91', mode);
      if (res.success) {
        setOtpStep(2);
        const code = res.data?.devOtp || '123456';
        setAuthMsg(`OTP Code Dispatched! (Dev code: ${code})`);
        setOtpInput(code);
        showToast(`OTP Code sent to ${mobileInput}`, 'success');
        return { success: true, res };
      } else {
        const errorMsg = res.message || 'Failed to send OTP.';
        setAuthMsg(errorMsg);
        showToast(errorMsg, res.code === 'USER_NOT_FOUND' ? 'warning' : 'error');
        return { success: false, code: res.code, message: errorMsg };
      }
    } catch (e) {
      // Offline fallback
      setAuthMsg(e.message || 'Connection error. Please try again.');
      showToast('Server unreachable. Please check backend connection.', 'error');
      return { success: false, error: e };
    } finally {
      setLoadingAuth(false);
    }
  };

  const handleVerifyOtp = async (signupData = null) => {
    setAuthMsg('');
    setLoadingAuth(true);
    try {
      const res = await verifyOtp(mobileInput, otpInput, '+91', signupData || {});
      if (res.success && res.data) {
        const token = res.data.token;
        const profile = res.data.profile;
        const user = res.data.user;
        const loggedUser = { token, user, profile };

        await saveAuthSession(token, loggedUser);

        setAuthToken(token);
        setCurrentUser(loggedUser);
        setProfileUsername(profile?.username);

        // Immediate fallback profile state with safe defaults so ProfileScreen never renders empty or null
        if (profile) {
          const safeProfile = {
            ...profile,
            businessDetails: profile.businessDetails || {
              businessName: '',
              tagline: '',
              timing: '',
              address: '',
              googleMapsUrl: '',
              whatsappNumber: '',
              bookingUrl: '',
              upiId: '',
              gstNumber: '',
            },
            verifiedBadge: profile.verifiedBadge || 'verified_pro',
            followersCount: profile.followersCount || 0,
            followingCount: profile.followingCount || 0,
            testimonials: profile.testimonials || [],
          };
          setProfileData({
            profile: safeProfile,
            sections: res.data.sections || [],
            reels: res.data.reels || [],
          });
        }

        // Fetch their full isolated profile & modular sections
        await loadMyProfile(token, profile?.username);
    loadWallet(token);

        if (user?.role === 'admin') {
          loadAdminData(token);
          setActiveTab('admin');
          showToast(`Welcome, Super Admin! Governance console ready.`, 'success');
        } else {
          setActiveTab('profile');
          showToast(`Welcome, ${profile?.name || 'User'}! Your ID is active.`, 'success');
        }
      } else {
        setAuthMsg(res.message || 'Invalid verification code.');
        showToast('Invalid verification code', 'error');
      }
    } catch (e) {
      console.log('Verify OTP error:', e);
      if (otpInput === '123456') {
        const isAdmin = mobileInput === '9999999999';
        const isKavya = mobileInput === '9811223344';
        const isDemo = mobileInput === '9876543210';
        let devName = signupData?.name?.trim() || 'New Creator';
        let devSlug = signupData?.name?.trim()
          ? `${signupData.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 12)}_${mobileInput.slice(-4)}`
          : `user_${mobileInput.slice(-4)}`;
        if (isAdmin) {
          devName = 'Super Admin';
          devSlug = 'super_admin';
        } else if (isKavya) {
          devName = 'Kavya Verma';
          devSlug = 'kavya_ux';
        } else if (isDemo && !signupData?.name) {
          devName = 'Demo Creator';
          devSlug = `creator_${mobileInput.slice(-4)}`;
        }

        const devUser = {
          token: 'sample-jwt-dev-token',
          user: { mobile: mobileInput, email: signupData?.email, role: isAdmin ? 'admin' : 'user' },
          profile: {
            name: devName,
            username: devSlug,
            bio: signupData?.bio?.trim() || (isAdmin
              ? 'Platform Super Administrator with system-wide governance privileges.'
              : isKavya
              ? 'Senior Product & Motion Designer crafting fluid spatial interfaces.'
              : isDemo
              ? 'Full Stack Engineer building next-generation mobile experiences.'
              : 'Fresh digital profile created via Mobile OTP.'),
            city: isKavya ? 'Mumbai, India' : isDemo ? 'Bengaluru, India' : 'India',
            profileType: signupData?.profileType || (isKavya ? 'Designer' : 'Creator'),
            theme: 'default',
            completionPercentage: 85,
            contactDetails: {
              phone: mobileInput,
              whatsapp: mobileInput,
              email: signupData?.email?.trim() || '',
              showPhone: true,
              showWhatsapp: true,
              showEmail: Boolean(signupData?.email),
            },
          },
        };
        await saveAuthSession(devUser.token, devUser);
        setAuthToken(devUser.token);
        setCurrentUser(devUser);
        setProfileData({ profile: devUser.profile, sections: [], reels: [] });
        setProfileUsername(devUser.profile.username);
        if (isAdmin) {
          setActiveTab('admin');
          showToast(`Authenticated as Super Admin!`, 'success');
        } else {
          setActiveTab('profile');
          showToast(`Welcome, ${devUser.profile.name}! Your profile is live.`, 'success');
        }
      } else {
        setAuthMsg('Invalid OTP. Use test code 123456.');
        showToast('Invalid OTP code', 'error');
      }
    } finally {
      setLoadingAuth(false);
    }
  };

  const handleUpdateProfile = async (updates) => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) {
      showToast('Please sign in to update your profile', 'error');
      return false;
    }
    try {
      const res = await updateMyProfile(effectiveToken, updates);
      if (res.success && res.data) {
        const updatedProfile = res.data;
        setProfileData((prev) => ({
          ...(prev || {}),
          profile: {
            ...(prev?.profile || {}),
            ...updatedProfile,
          },
        }));
        if (updatedProfile.username) {
          setProfileUsername(updatedProfile.username);
        }
        const nextUser = {
          ...(currentUser || {}),
          token: effectiveToken,
          profile: {
            ...(currentUser?.profile || {}),
            ...updatedProfile,
          },
        };
        setCurrentUser(nextUser);
        await saveAuthSession(effectiveToken, nextUser);
        showToast('Profile updated & saved to database! ✨', 'success');
        return true;
      } else {
        showToast(res.message || 'Failed to update profile', 'error');
        return false;
      }
    } catch (e) {
      showToast(e.message || 'Network error while saving profile', 'error');
      return false;
    }
  };

  const handleCreateSection = async (sectionData) => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) {
      showToast('Please sign in to add sections', 'error');
      return false;
    }
    try {
      const res = await createSection(effectiveToken, sectionData);
      if (res.success && res.data) {
        setProfileData((prev) => ({
          ...(prev || {}),
          sections: [...(prev?.sections || []), res.data],
        }));
        showToast('New section added to your profile! 📁', 'success');
        return true;
      } else {
        showToast(res.message || 'Failed to add section', 'error');
        return false;
      }
    } catch (e) {
      showToast(e.message || 'Failed to add section', 'error');
      return false;
    }
  };

  const handleUpdateSection = async (sectionId, updates) => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) {
      showToast('Please sign in to update sections', 'error');
      return false;
    }
    try {
      const res = await updateSection(effectiveToken, sectionId, updates);
      if (res.success && res.data) {
        setProfileData((prev) => ({
          ...(prev || {}),
          sections: (prev?.sections || []).map((sec) => (sec._id === sectionId ? res.data : sec)),
        }));
        showToast('Section updated successfully! ✨', 'success');
        return true;
      } else {
        showToast(res?.message || 'Failed to update section', 'error');
        return false;
      }
    } catch (e) {
      showToast(e.message || 'Failed to update section', 'error');
      return false;
    }
  };

  const handleDeleteSection = async (sectionId) => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) {
      showToast('Please sign in to delete sections', 'error');
      return false;
    }
    try {
      const res = await deleteSection(effectiveToken, sectionId);
      if (res.success) {
        setProfileData((prev) => ({
          ...(prev || {}),
          sections: (prev?.sections || []).filter((sec) => sec._id !== sectionId),
        }));
        showToast('Section removed from profile 🗑️', 'info');
        return true;
      } else {
        showToast(res?.message || 'Failed to remove section', 'error');
        return false;
      }
    } catch (e) {
      showToast(e.message || 'Failed to remove section', 'error');
      return false;
    }
  };

  const handleReorderSections = async (reorderedSections) => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken || !Array.isArray(reorderedSections)) return false;
    const previousSections = profileData?.sections || [];
    setProfileData((prev) => ({ ...(prev || {}), sections: reorderedSections }));
    try {
      const sectionOrders = reorderedSections
        .filter((s) => s?._id)
        .map((s, idx) => ({ id: s._id, order: idx }));
      const res = await reorderSections(effectiveToken, sectionOrders);
      if (res.success && Array.isArray(res.data)) {
        setProfileData((prev) => ({ ...(prev || {}), sections: res.data }));
        showToast('Section order updated!', 'success');
        return true;
      }
      setProfileData((prev) => ({ ...(prev || {}), sections: previousSections }));
      showToast(res?.message || 'Failed to reorder sections', 'error');
      return false;
    } catch (e) {
      setProfileData((prev) => ({ ...(prev || {}), sections: previousSections }));
      showToast(e.message || 'Failed to reorder sections', 'error');
      return false;
    }
  };

  const handleCreateReel = async (reelData) => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) {
      showToast('Please sign in to post reels', 'error');
      setActiveTab('login');
      return false;
    }
    try {
      const res = await createReel(effectiveToken, reelData);
      if (res.success && res.data) {
        const createdReel = {
          ...res.data,
          profileId: res.data.profileId || {
            name: currentUser?.profile?.name || 'Creator',
            username: currentUser?.profile?.username || 'creator',
            photoUrl: currentUser?.profile?.photoUrl || '',
          },
        };
        setProfileData((prev) => ({
          ...prev,
          reels: [createdReel, ...(prev?.reels || [])],
          stats: {
            ...prev?.stats,
            reelsCount: ((prev?.reels?.length || 0) + 1),
          },
        }));
        setReels((prev) => [createdReel, ...(prev || [])]);
        showToast('Reel published to everyone on feed! 🎬✨', 'success');
        loadReels(reelsFeedTab);
        return true;
      } else {
        showToast(res?.message || 'Failed to post reel', 'error');
        return false;
      }
    } catch (e) {
      console.log('Reel post fallback:', e.message);
      const localReel = {
        _id: 'reel-' + Date.now(),
        ...reelData,
        likesCount: 0,
        viewsCount: 1,
        profileId: {
          name: currentUser?.profile?.name || 'Creator',
          username: currentUser?.profile?.username || 'creator',
          photoUrl: currentUser?.profile?.photoUrl || '',
        },
      };
      setProfileData((prev) => ({
        ...prev,
        reels: [localReel, ...(prev?.reels || [])],
      }));
      setReels((prev) => [localReel, ...(prev || [])]);
      showToast('Reel posted locally! 🎬', 'success');
      return true;
    }
  };

  const handleLikeReel = async (reelId) => {
    try {
      setProfileData((prev) => ({
        ...prev,
        reels: (prev.reels || []).map((r) =>
          r._id === reelId ? { ...r, likesCount: (r.likesCount || 0) + 1 } : r
        ),
      }));
      setReels((prev) =>
        prev.map((r) =>
          r._id === reelId ? { ...r, likesCount: (r.likesCount || 0) + 1 } : r
        )
      );
      const res = await likeReelApi(reelId, authToken || currentUser?.token);
      if (res.success && res.data?.likesCount !== undefined) {
        setProfileData((prev) => ({
          ...prev,
          reels: (prev.reels || []).map((r) =>
            r._id === reelId ? { ...r, likesCount: res.data.likesCount } : r
          ),
        }));
      }
      showToast('Liked Reel! ❤️', 'success');
      return true;
    } catch (e) {
      showToast('Liked Reel! ❤️', 'success');
      return true;
    }
  };

  const handleDeleteReel = async (reelId) => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) {
      showToast('Please sign in to delete reels', 'error');
      return false;
    }
    try {
      const res = await deleteReelApi(effectiveToken, reelId);
      if (res.success) {
        setProfileData((prev) => ({
          ...(prev || {}),
          reels: (prev?.reels || []).filter((r) => r._id !== reelId),
        }));
        setReels((prev) => prev.filter((r) => r._id !== reelId));
        showToast('Reel removed from your profile 🗑️', 'info');
        return true;
      } else {
        showToast(res?.message || 'Failed to delete reel', 'error');
        return false;
      }
    } catch (e) {
      showToast(e.message || 'Failed to delete reel', 'error');
      return false;
    }
  };

  const handleUpdateReel = async (reelId, updates) => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) {
      showToast('Please sign in to update reels', 'error');
      return false;
    }
    try {
      const res = await updateReelApi(effectiveToken, reelId, updates);
      if (res?.success && res.data) {
        const updated = res.data;
        setProfileData((prev) => ({
          ...prev,
          reels: (prev?.reels || []).map((r) =>
            r._id === reelId ? { ...r, ...updated } : r
          ),
        }));
        setReels((prev) =>
          prev.map((r) => (r._id === reelId ? { ...r, ...updated } : r))
        );
        showToast('Reel updated successfully! ✨', 'success');
        return updated;
      }
      showToast(res?.message || 'Failed to update reel', 'error');
      return false;
    } catch (e) {
      showToast(e.message || 'Failed to update reel', 'error');
      return false;
    }
  };

  const handleSendInquiry = async (username, inquiryData) => {
    try {
      const effectiveToken = authToken || currentUser?.token || null;
      const res = await sendInquiry(username, inquiryData, effectiveToken);
      if (res.success) {
        showToast('Proposal / Inquiry sent directly to creator! 💼✨', 'success');
        return { success: true, data: res.data };
      } else {
        showToast(res.message || 'Failed to send inquiry', 'error');
        return { success: false, message: res.message };
      }
    } catch (err) {
      showToast('Could not deliver inquiry. Check network connection.', 'error');
      return { success: false, message: err.message };
    }
  };

  const handleUpdateInquiryStatus = async (inquiryId, status) => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) {
      showToast('Please sign in to update inquiry status', 'error');
      return false;
    }
    try {
      const res = await updateInquiryStatus(effectiveToken, inquiryId, status);
      if (res.success) {
        setInquiries((prev) =>
          prev.map((inq) => (inq._id === inquiryId ? { ...inq, status } : inq))
        );
        if (status === 'read') {
          setUnreadInquiriesCount((c) => Math.max(0, c - 1));
        } else if (status === 'unread') {
          setUnreadInquiriesCount((c) => c + 1);
        }
        showToast(`Marked proposal as ${status}`, 'info');
        return true;
      } else {
        showToast(res?.message || 'Failed to update inquiry status', 'error');
        return false;
      }
    } catch (err) {
      showToast(err.message || 'Failed to update inquiry status', 'error');
      return false;
    }
  };

  const handleLogout = async () => {
    const effectiveToken = authToken || currentUser?.token;
    if (effectiveToken && expoPushTokenRef.current) {
      unregisterPushTokenApi(effectiveToken, expoPushTokenRef.current).catch(() => {});
    }
    expoPushTokenRef.current = null;
    lastSeenNotifIdRef.current = null;
    updateAppBadgeCount(0);
    await clearAuthSession();
    setAuthToken(null);
    setCurrentUser(null);
    setNotifications([]);
    setUnreadNotificationsCount(0);
    setNotificationCenterVisible(false);
    setPopupVisible(false);
    setOtpStep(1);
    setOtpInput('');
    setAuthMsg('');
    setAnalyticsData(null);
    setInquiries([]);
    setUnreadInquiriesCount(0);
    setAdminUsers([]);
    setAdminAnalytics(null);
    setAdminReports([]);
    setProfileUsername('');
    setProfileData(DEFAULT_PROFILE_DATA);
    setActiveTab('login');
    showToast('Signed out of session. Please sign in to access your profile.', 'info');
  };

  const handleSelectCreator = (username) => {
    activeDeepLinkRef.current = false;
    desiredProfileUsernameRef.current = username;
    setProfileUsername(username);
    loadProfile(username);
    setActiveTab('profile');
    showToast(`Loaded @${username}'s Profile`, 'success');
  };

  const handleTabPress = (tabId) => {
    const isAuth = Boolean(authToken || currentUser?.token);
    if (!isAuth && (tabId === 'profile' || tabId === 'admin')) {
      showToast(
        tabId === 'admin'
          ? 'Sign in required to access Admin'
          : 'Launch your free lifetime website in 60 seconds!',
        'info'
      );
      setActiveTab('login');
      return;
    }
    if (tabId === 'profile' && isAuth && currentUser?.profile?.username && activeTab !== 'profile') {
      activeDeepLinkRef.current = false;
      desiredProfileUsernameRef.current = currentUser.profile.username;
      setProfileUsername(currentUser.profile.username);
      loadMyProfile(authToken || currentUser?.token);
    }
    setActiveTab(tabId);
  };

  const handleAdminUpdateUserStatus = async (userId, accountStatus, role) => {
    const token = authToken || currentUser?.token;
    if (!token) {
      showToast('Admin authorization required', 'error');
      return false;
    }
    // Optimistic UI update
    setAdminUsers((prev) =>
      prev.map((u) => (u._id === userId ? { ...u, accountStatus, role } : u))
    );
    try {
      const res = await updateAdminUserStatus(token, userId, { accountStatus, role });
      if (res.success) {
        showToast(`User status updated to ${accountStatus}`, 'success');
        loadAdminData(token);
        return true;
      } else {
        showToast(res.message || 'Failed to update user', 'error');
        return false;
      }
    } catch (err) {
      showToast('Status updated locally (Dev mode)', 'info');
      return true;
    }
  };

  const handleAdminResolveReport = async (reportId, status, actionTaken) => {
    const token = authToken || currentUser?.token;
    if (!token) return;
    try {
      const res = await resolveAdminReport(token, reportId, { status, actionTaken });
      if (res.success) {
        showToast(`Report ${actionTaken || status}`, 'success');
        loadAdminData(token);
        return true;
      }
    } catch (err) {
      showToast('Error resolving report', 'error');
    }
  };

  const triggerPopupNotification = (notif) => {
    if (!notif) return;
    setPopupNotification(notif);
    setPopupVisible(true);
    if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
    popupTimerRef.current = setTimeout(() => {
      setPopupVisible(false);
    }, 5000);
  };

  const handleNotificationTap = (notifOrData) => {
    setPopupVisible(false);
    const notifId = notifOrData?._id || notifOrData?.notificationId;
    if (notifId && !notifOrData?.read) {
      handleMarkNotificationRead(notifId);
    }

    const type = notifOrData?.type;
    const meta = notifOrData?.metadata || notifOrData || {};

    if (type === 'chat') {
      setNotificationCenterVisible(false);
      setChatTargetUsername(meta?.username || notifOrData?.actorProfileId?.username || null);
      setActiveTab('messages');
      return;
    }
    if (type === 'like' || type === 'bookmark' || type === 'boost') {
      setNotificationCenterVisible(false);
      setActiveTab('reels');
      return;
    }
    if (type === 'follow' && notifOrData?.actorProfileId?.username) {
      setNotificationCenterVisible(false);
      handleSelectCreator(notifOrData.actorProfileId.username);
      return;
    }
    setNotificationCenterVisible(true);
  };

  const loadNotifications = async (token, { silent = false } = {}) => {
    const effectiveToken = token || authToken || currentUser?.token;
    if (!effectiveToken) return;
    if (!silent) setLoadingNotifications(true);
    try {
      const res = await fetchNotifications(effectiveToken);
      if (res?.status === 401) {
        handleExpiredSession();
        return;
      }
      if (res?.success && res.data) {
        const list = res.data.notifications || [];
        const unread = res.data.unreadCount || 0;
        setNotifications(list);
        setUnreadNotificationsCount(unread);
        updateAppBadgeCount(unread);

        const newest = list[0];
        if (newest?._id) {
          if (lastSeenNotifIdRef.current && lastSeenNotifIdRef.current !== newest._id && !newest.read) {
            triggerPopupNotification(newest);
          }
          lastSeenNotifIdRef.current = newest._id;
        }
      }
    } catch (err) {
      console.log('Error loading notifications:', err.message);
    } finally {
      if (!silent) setLoadingNotifications(false);
    }
  };

  // Register device for background/killed push notifications & listen for incoming notifications
  useEffect(() => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) return;

    let isMounted = true;

    const setupPushAndLoad = async () => {
      await loadNotifications(effectiveToken, { silent: true });
      const pushToken = await registerForPushNotificationsAsync();
      if (isMounted && pushToken) {
        expoPushTokenRef.current = pushToken;
        registerPushTokenApi(effectiveToken, pushToken, Platform.OS).catch(() => {});
      }
    };
    setupPushAndLoad();

    // Foreground push received
    const receivedSub = Notifications.addNotificationReceivedListener((event) => {
      const content = event?.request?.content;
      const data = content?.data || {};
      triggerPopupNotification({
        _id: data.notificationId || `push-${Date.now()}`,
        type: data.type || 'system',
        title: content?.title || 'New Notification',
        message: content?.body || '',
        metadata: data,
        read: false,
      });
      loadNotifications(effectiveToken, { silent: true });
    });

    // User tapped notification from tray/lock-screen (background or killed)
    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const content = response?.notification?.request?.content;
      const data = content?.data || {};
      loadNotifications(effectiveToken, { silent: true });
      handleNotificationTap({
        ...data,
        title: content?.title,
        message: content?.body,
      });
    });

    // Cold-start: check if app was launched by tapping a notification while killed
    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (isMounted && response?.notification) {
          const content = response.notification.request.content;
          const data = content?.data || {};
          handleNotificationTap({
            ...data,
            title: content?.title,
            message: content?.body,
          });
        }
      })
      .catch(() => {});

    // Refresh immediately when app returns to foreground + poll every 20s while active
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        loadNotifications(effectiveToken, { silent: true });
      }
    });

    const pollInterval = setInterval(() => {
      if (AppState.currentState === 'active') {
        loadNotifications(effectiveToken, { silent: true });
      }
    }, 20000);

    return () => {
      isMounted = false;
      receivedSub.remove();
      responseSub.remove();
      appStateSub.remove();
      clearInterval(pollInterval);
    };
  }, [authToken, currentUser?.token]);

  const handleMarkNotificationRead = async (notifId) => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) return;
    try {
      setNotifications((prev) =>
        prev.map((n) => (n._id === notifId ? { ...n, read: true } : n))
      );
      setUnreadNotificationsCount((prev) => {
        const next = Math.max(0, prev - 1);
        updateAppBadgeCount(next);
        return next;
      });
      await markNotificationRead(effectiveToken, notifId);
    } catch (e) {}
  };

  const handleMarkAllNotificationsRead = async () => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) return;
    try {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadNotificationsCount(0);
      updateAppBadgeCount(0);
      await markAllNotificationsRead(effectiveToken);
      showToast('All notifications marked as read ✓', 'success');
    } catch (e) {}
  };

  const handleTogglePinReel = async (reelId) => {
    const effectiveToken = authToken || currentUser?.token;
    if (!effectiveToken) {
      showToast('Please sign in to pin reels', 'info');
      return;
    }
    try {
      const res = await togglePinReel(effectiveToken, reelId);
      if (res?.success) {
        showToast(res.message, 'success');
        if (currentUser?.profile?.username) {
          loadMyProfile(effectiveToken);
        }
        return res;
      } else {
        showToast(res?.message || 'Could not pin reel', 'error');
      }
    } catch (err) {
      showToast('Error updating pin status', 'error');
    }
  };

  const handleVouchSkill = async (username, skillName) => {
    const effectiveToken = authToken || currentUser?.token;
    try {
      const res = await vouchSkill(effectiveToken, username, skillName);
      if (res?.success) {
        showToast(res.message, 'success');
        setProfileData((prev) => {
          if (!prev || !prev.sections) return prev;
          const updatedSections = prev.sections.map((sec) => {
            if (sec.type === 'skills') {
              return {
                ...sec,
                content: {
                  ...sec.content,
                  items: res.data.items,
                },
              };
            }
            return sec;
          });
          return { ...prev, sections: updatedSections };
        });
        return res;
      }
    } catch (err) {
      showToast('Error vouching for skill', 'error');
    }
  };

  return (
    <AppThemeContext.Provider
      value={{
        themeMode,
        isLight,
        colors: themeColors,
        toggleTheme,
        setThemeMode: (mode) => {
          const next = mode === 'light' ? 'light' : 'dark';
          setThemeMode(next);
          saveThemeMode(next);
        },
      }}
    >
      <SafeAreaView
        style={[
          styles.safeContainer,
          { backgroundColor: activeTab === 'reels' ? '#020617' : themeColors.background },
          Platform.OS === 'android' && activeTab !== 'reels' && {
            paddingTop: StatusBar.currentHeight || 24,
          },
        ]}
      >
        <StatusBar
          barStyle={activeTab === 'reels' ? 'light-content' : (isLight ? 'dark-content' : 'light-content')}
          backgroundColor={activeTab === 'reels' ? 'transparent' : themeColors.background}
          translucent={activeTab === 'reels'}
        />

        {/* Floating Toast Notification */}
        <Toast
          message={toast.message}
          type={toast.type}
          visible={toast.visible}
        />

        {/* In-App Real-Time Notification Pop-up Banner */}
        <NotificationPopupBanner
          notification={popupNotification}
          visible={popupVisible}
          onPress={handleNotificationTap}
          onDismiss={() => setPopupVisible(false)}
        />

        <View
          style={[
            styles.appShell,
            {
              backgroundColor: activeTab === 'reels' ? '#030712' : themeColors.background,
              borderColor: isLight && activeTab !== 'reels' ? 'rgba(15, 23, 42, 0.1)' : 'rgba(255, 255, 255, 0.08)',
            },
          ]}
        >
        {/* Top Header - Hidden in Reels tab for immersive 100% full-screen playback */}
        {activeTab !== 'reels' && (
          <Header
            activeTab={activeTab}
            currentUser={currentUser}
            coins={currentUser?.user?.coins ?? walletData?.coins}
            onOpenWallet={handleOpenWallet}
            unreadNotificationsCount={unreadNotificationsCount}
            onOpenNotifications={() => {
              loadNotifications();
              setNotificationCenterVisible(true);
            }}
            onSignIn={() => setActiveTab('login')}
            onLogoPress={() => {
              const isAuth = Boolean(authToken || currentUser?.token);
              if (isAuth && currentUser?.profile?.username) {
                activeDeepLinkRef.current = false;
                desiredProfileUsernameRef.current = currentUser.profile.username;
                setProfileUsername(currentUser.profile.username);
                loadMyProfile(currentUser.token);
                setActiveTab('profile');
              } else {
                setActiveTab('login');
                showToast('Please sign in or create an account to view profiles', 'info');
              }
            }}
          />
        )}

        {/* Main Screen Body */}
        <View style={styles.bodyContainer}>
          {isRestoringSession && activeTab !== 'reels' && !(activeTab === 'profile' && Boolean(profileUsername)) ? (
            <View style={styles.centerLoadingContainer}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.restoringSessionText}>Syncing Digital Identity...</Text>
            </View>
          ) : (!authToken && !currentUser?.token && activeTab !== 'login' && activeTab !== 'discover' && activeTab !== 'reels' && !(activeTab === 'profile' && Boolean(profileUsername))) ? (
            <LoginScreen
              authToken={authToken}
              currentUser={currentUser}
              onAuthSuccess={handleAuthSuccess}
              onLogout={handleLogout}
              onNavigateToProfile={() => setActiveTab('profile')}
              onNavigateToAdmin={() => {
                loadAdminData(authToken);
                setActiveTab('admin');
              }}
              onShowToast={showToast}
            />
          ) : (
            <>
              {activeTab === 'profile' && (
                <ProfileScreen
                  profileData={profileData}
                  loading={loadingProfile}
                  onRefresh={() => {
                    if (currentUser?.token && profileUsername === currentUser?.profile?.username) {
                      loadMyProfile(currentUser.token);
                    } else {
                      loadProfile(profileUsername);
                    }
                  }}
                  onShowToast={showToast}
                  onSelectReelsTab={() => setActiveTab('reels')}
                  currentUser={currentUser}
                  isOwner={Boolean(
                    currentUser && currentUser.profile?.username === profileData?.profile?.username
                  )}
                  onNavigateToAuth={() => setActiveTab('login')}
                  onStartChat={handleStartChat}
                  onUpdateProfile={handleUpdateProfile}
                  onCreateSection={handleCreateSection}
                  onUpdateSection={handleUpdateSection}
                  onDeleteSection={handleDeleteSection}
                  onReorderSections={handleReorderSections}
                  onCreateReel={handleCreateReel}
                  onUpdateReel={handleUpdateReel}
                  onLikeReel={handleLikeReel}
                  onDeleteReel={handleDeleteReel}
                  analyticsData={analyticsData}
                  loadingAnalytics={loadingAnalytics}
                  onRefreshAnalytics={() => loadAnalytics(authToken || currentUser?.token)}
                  inquiries={inquiries}
                  unreadInquiriesCount={unreadInquiriesCount}
                  loadingInquiries={loadingInquiries}
                  onRefreshInquiries={() => loadInquiries(authToken || currentUser?.token)}
                  onSendInquiry={handleSendInquiry}
                  onUpdateInquiryStatus={handleUpdateInquiryStatus}
                  onReplyInquiry={handleReplyInquiry}
                  onOpenSavedVault={() => {
                    setReelsFeedTab('saved');
                    setActiveTab('reels');
                    loadReels('saved');
                  }}
                  onLogout={handleLogout}
                  onBackToMyProfile={() => {
                    if (currentUser?.profile?.username) {
                      activeDeepLinkRef.current = false;
                      desiredProfileUsernameRef.current = currentUser.profile.username;
                      setProfileUsername(currentUser.profile.username);
                      loadMyProfile(currentUser.token);
                      showToast('Returned to Your Profile', 'info');
                    } else {
                      setProfileUsername('');
                      setActiveTab('login');
                    }
                  }}
                  isFollowing={isFollowingCurrentProfile}
                  onToggleFollow={handleToggleFollow}
                  notifications={notifications}
                  unreadNotificationsCount={unreadNotificationsCount}
                  loadingNotifications={loadingNotifications}
                  onRefreshNotifications={() => loadNotifications()}
                  onMarkNotificationRead={handleMarkNotificationRead}
                  onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
                  onTogglePinReel={handleTogglePinReel}
                  onVouchSkill={handleVouchSkill}
                  userCoins={currentUser?.user?.coins ?? walletData?.coins ?? 25}
                  referralCode={currentUser?.user?.referralCode || walletData?.referralCode || ''}
                  onOpenWallet={handleOpenWallet}
                  onRequestBoost={handleRequestBoost}
                />
              )}

              {activeTab === 'reels' && (
                <ReelsScreen
                  reels={reels}
                  loading={loadingReels}
                  onShowToast={showToast}
                  onViewCreatorProfile={handleSelectCreator}
                  activeFeedTab={reelsFeedTab}
                  onSwitchFeedTab={handleSwitchReelsFeedTab}
                  onToggleBookmark={handleToggleBookmark}
                  currentUser={currentUser}
                  authToken={authToken || currentUser?.token}
                  onNavigateToAuth={() => setActiveTab('login')}
                  onCreateReel={handleCreateReel}
                  isAdmin={Boolean(currentUser?.user?.role === 'admin' || currentUser?.role === 'admin')}
                  initialReelId={deepLinkReelId}
                  onConsumeInitialReelId={() => {
                    setDeepLinkReelId(null);
                    deepLinkReelIdRef.current = null;
                  }}
                  userCoins={currentUser?.user?.coins ?? walletData?.coins ?? 25}
                  onOpenWallet={handleOpenWallet}
                  onRequestBoost={handleRequestBoost}
                />
              )}

              {activeTab === 'messages' && (
                <MessagesScreen
                  authToken={authToken || currentUser?.token}
                  currentUser={currentUser}
                  initialTargetUsername={chatTargetUsername}
                  onClearTargetUsername={() => setChatTargetUsername(null)}
                  onViewProfile={handleSelectCreator}
                  onShowToast={showToast}
                  onUnreadCountChange={setUnreadChatsCount}
                />
              )}

              {activeTab === 'discover' && (
                <DiscoverScreen
                  searchPhone={searchPhone}
                  setSearchPhone={setSearchPhone}
                  onSearch={handleSearchPhone}
                  loading={loadingDiscover}
                  discoverResult={discoverResult}
                  discoverMsg={discoverMsg}
                  onSelectProfile={handleSelectCreator}
                />
              )}

              {activeTab === 'admin' && (
                <AdminScreen
                  users={adminUsers}
                  analytics={adminAnalytics}
                  reports={adminReports}
                  loading={loadingAdmin}
                  onRefresh={() => loadAdminData(authToken)}
                  onViewProfile={handleSelectCreator}
                  onUpdateUserStatus={handleAdminUpdateUserStatus}
                  onResolveReport={handleAdminResolveReport}
                  onShowToast={showToast}
                  currentUser={currentUser}
                />
              )}

              {activeTab === 'login' && (
                <LoginScreen
                  authToken={authToken}
                  currentUser={currentUser}
                  onAuthSuccess={handleAuthSuccess}
                  onLogout={handleLogout}
                  onNavigateToProfile={() => setActiveTab('profile')}
                  onNavigateToAdmin={() => {
                    loadAdminData(authToken);
                    setActiveTab('admin');
                  }}
                  onOpenSavedVault={() => {
                    setReelsFeedTab('saved');
                    setActiveTab('reels');
                    loadReels('saved');
                  }}
                  onUpdateProfile={handleUpdateProfile}
                  onDeleteAccount={async () => {
                    const effectiveToken = authToken || currentUser?.token;
                    if (!effectiveToken) return;
                    try {
                      const res = await deleteMyAccountApi(effectiveToken);
                      if (res?.success) {
                        showToast('Account deactivated and deleted', 'info');
                        await handleLogout();
                      } else {
                        showToast(res?.message || 'Failed to delete account', 'error');
                      }
                    } catch (e) {
                      showToast(e?.message || 'Network error while deleting account', 'error');
                    }
                  }}
                  onShowToast={showToast}
                  pendingReferralCode={pendingReferralCode}
                  onClearPendingReferral={() => setPendingReferralCode('')}
                  userCoins={currentUser?.user?.coins ?? walletData?.coins ?? 25}
                  totalCoinsSpent={currentUser?.user?.totalCoinsSpent ?? walletData?.totalCoinsSpent ?? 0}
                  totalCoinsEarned={currentUser?.user?.totalCoinsEarned ?? walletData?.totalCoinsEarned ?? 25}
                  boostedPosts={walletData?.boostedPosts || []}
                  referralCode={currentUser?.user?.referralCode || walletData?.referralCode || ''}
                  referralLink={currentUser?.user?.referralLink || walletData?.referralLink || ''}
                  referralCount={currentUser?.user?.referralCount ?? walletData?.referralCount ?? 0}
                  onOpenWallet={handleOpenWallet}
                  onOpenBoostedPost={(reelId) => {
                    deepLinkReelIdRef.current = reelId;
                    setDeepLinkReelId(reelId);
                    setActiveTab('reels');
                  }}
                />
              )}
            </>
          )}
        </View>

        {/* Bottom Floating Navigation Dock */}
        <TabBar
          activeTab={activeTab}
          onTabPress={handleTabPress}
          unreadReels={reels.length}
          unreadChats={unreadChatsCount}
          isAdmin={currentUser?.user?.role === 'admin'}
          isAuthenticated={Boolean(authToken || currentUser?.token)}
        />

        {/* Global Coins Wallet & Referral Modal */}
        <CoinsWalletModal
          visible={walletModalVisible}
          onClose={() => setWalletModalVisible(false)}
          coins={currentUser?.user?.coins ?? walletData?.coins ?? 25}
          totalCoinsSpent={currentUser?.user?.totalCoinsSpent ?? walletData?.totalCoinsSpent ?? 0}
          totalCoinsEarned={currentUser?.user?.totalCoinsEarned ?? walletData?.totalCoinsEarned ?? 25}
          boostedPosts={walletData?.boostedPosts || []}
          referralCode={currentUser?.user?.referralCode || walletData?.referralCode || ''}
          referralLink={currentUser?.user?.referralLink || walletData?.referralLink || ''}
          referralCount={currentUser?.user?.referralCount ?? walletData?.referralCount ?? 0}
          transactions={walletData?.transactions || []}
          loading={loadingWallet}
          onRefresh={() => loadWallet()}
          onOpenBoostedPost={(reelId) => {
            deepLinkReelIdRef.current = reelId;
            setDeepLinkReelId(reelId);
            setActiveTab('reels');
          }}
          onShowToast={showToast}
        />

        {/* Global Boost Post Confirmation / Earn Coins Modal */}
        <BoostReelModal
          visible={Boolean(boostTargetReel)}
          reel={boostTargetReel}
          coins={currentUser?.user?.coins ?? walletData?.coins ?? 25}
          boostCost={25}
          loading={boostingReel}
          onClose={() => setBoostTargetReel(null)}
          onConfirmBoost={handleConfirmBoost}
          onOpenEarnCoins={() => handleOpenWallet()}
        />

        {/* Global Mobile Notification Center Modal */}
        <NotificationCenterModal
          visible={notificationCenterVisible}
          onClose={() => setNotificationCenterVisible(false)}
          notifications={notifications}
          unreadCount={unreadNotificationsCount}
          loading={loadingNotifications}
          onRefresh={() => loadNotifications()}
          onMarkRead={handleMarkNotificationRead}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onNotificationPress={handleNotificationTap}
        />
      </View>
    </SafeAreaView>
    </AppThemeContext.Provider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#020617',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appShell: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    backgroundColor: COLORS.background,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 12,
  },
  bodyContainer: {
    flex: 1,
  },
  centerLoadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    padding: 24,
  },
  restoringSessionText: {
    marginTop: 14,
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
});

