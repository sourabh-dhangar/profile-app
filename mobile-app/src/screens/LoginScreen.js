import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Switch,
  Alert,
  Share,
  Image,
} from 'react-native';
import { COLORS, useAppTheme } from '../theme';
import CategoryDropdown from '../components/CategoryDropdown';
import {
  loginWithEmailApi,
  loginRequestOtpApi,
  loginVerifyOtpApi,
  registerRequestOtpApi,
  registerValidateOtpApi,
  registerVerifyApi,
  forgotPasswordRequestOtpApi,
  validateResetOtpApi,
  resetPasswordWithOtpApi,
  prewarmApi,
  fetchSavedReels,
  validateReferralCodeApi,
} from '../services/api';

const CATEGORIES = [
  { id: 'Creator', label: '🎨 Content Creator & Artist' },
  { id: 'Real Estate & Property', label: '🏢 Real Estate & Property' },
  { id: 'IT & Software', label: '💻 IT & Software' },
  { id: 'Professional', label: '⚖️ Professional Services' },
  { id: 'Freelancer', label: '⚡ Freelancer & Consultant' },
  { id: 'Engineer', label: '🛠️ Engineer & Builder' },
  { id: 'Designer', label: '📐 UI/UX & Graphic Designer' },
  { id: 'Student', label: '🎓 Student & Learner' },
  { id: 'SmallBusiness', label: '🏢 Small Business & Startup' },
  { id: 'ServiceProvider', label: '🤝 Service Provider' },
  { id: 'Custom', label: '✨ Other (Type Manually)' },
];

export default function LoginScreen({
  authToken,
  currentUser,
  onAuthSuccess,
  onLogout,
  onNavigateToProfile,
  onNavigateToAdmin,
  onOpenSavedVault,
  onUpdateProfile,
  onDeleteAccount,
  onShowToast,
  pendingReferralCode = '',
  onClearPendingReferral,
  userCoins = 25,
  referralCode: userReferralCode = '',
  referralLink = '',
  referralCount = 0,
  onOpenWallet,
}) {
  const { isLight, colors, toggleTheme, setThemeMode } = useAppTheme();
  // Modes: 'signin' | 'signup' | 'forgot'
  const [authMode, setAuthMode] = useState('signin');
  // Sign-in method: 'password' | 'otp'
  const [signinMethod, setSigninMethod] = useState('password');
  // Steps for signup / forgot: 1 = email/details, 2 = OTP + password
  const [step, setStep] = useState(1);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('Creator');
  const [customCategory, setCustomCategory] = useState('');
  const [bio, setBio] = useState('');
  const [otp, setOtp] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(true);
  const [referralInput, setReferralInput] = useState(pendingReferralCode || '');
  const [referralPreview, setReferralPreview] = useState(null);
  const [checkingReferral, setCheckingReferral] = useState(false);

  // UI State
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Settings State (when logged in)
  const [savedReels, setSavedReels] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [showSavedInline, setShowSavedInline] = useState(true);
  const [showPhonePublic, setShowPhonePublic] = useState(
    Boolean(currentUser?.profile?.contactDetails?.showPhone)
  );
  const [showEmailPublic, setShowEmailPublic] = useState(
    Boolean(currentUser?.profile?.contactDetails?.showEmail)
  );
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [settingsTab, setSettingsTab] = useState('general'); // 'general' | 'privacy' | 'account'
  const [deactivateUnderstood, setDeactivateUnderstood] = useState(false);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);

  // Sync pending deep-linked referral code & switch to Sign Up automatically when unopened
  useEffect(() => {
    if (pendingReferralCode) {
      setReferralInput(pendingReferralCode);
      if (!authToken && !currentUser?.token) {
        setAuthMode('signup');
        setStep(1);
      }
      setCheckingReferral(true);
      validateReferralCodeApi(pendingReferralCode)
        .then((res) => {
          if (res?.success && res?.data?.valid) {
            setReferralPreview(res.data);
          } else {
            setReferralPreview({ valid: false });
          }
        })
        .catch(() => {})
        .finally(() => setCheckingReferral(false));
    }
  }, [pendingReferralCode]);

  // Pre-warm serverless API when entering OTP verification step
  useEffect(() => {
    if (step === 2) {
      prewarmApi();
    }
  }, [step]);

  // Sync privacy toggles and load saved items when Settings screen is active
  useEffect(() => {
    const token = authToken || currentUser?.token;
    if (!token) return;

    setShowPhonePublic(Boolean(currentUser?.profile?.contactDetails?.showPhone));
    setShowEmailPublic(Boolean(currentUser?.profile?.contactDetails?.showEmail));

    let mounted = true;
    setLoadingSaved(true);
    fetchSavedReels(token, 1, 20)
      .then((res) => {
        if (!mounted) return;
        const list = res?.data?.reels || res?.data || [];
        setSavedReels(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (mounted) setSavedReels([]);
      })
      .finally(() => {
        if (mounted) setLoadingSaved(false);
      });

    return () => {
      mounted = false;
    };
  }, [authToken, currentUser?.token, currentUser?.profile?.contactDetails?.showPhone, currentUser?.profile?.contactDetails?.showEmail]);

  const resetFeedback = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const switchMode = (mode) => {
    resetFeedback();
    setAuthMode(mode);
    setSigninMethod('password');
    setStep(1);
    setPassword('');
    setConfirmPassword('');
    setOtp('');
    setMobile('');
    setCity('');
  };

  const switchSigninMethod = (method) => {
    resetFeedback();
    setSigninMethod(method);
    setStep(1);
    setOtp('');
  };

  const toast = (msg, type = 'info') => {
    if (typeof onShowToast === 'function') {
      onShowToast(msg, type);
    }
  };

  // ==========================================
  // 1. SIGN IN (Email + Password)
  // ==========================================
  const handleSignIn = async () => {
    resetFeedback();

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password');
      return;
    }

    setLoading(true);
    try {
      const res = await loginWithEmailApi(email, password);
      if (res.success && res.data) {
        toast('Login successful!', 'success');
        if (onAuthSuccess) {
          await onAuthSuccess(res.data);
        }
      } else {
        const msg = res.message || 'Login failed. Please check your credentials.';
        setErrorMsg(msg);
        toast(msg, 'error');
      }
    } catch (err) {
      const msg = err.message || 'Network error. Please check your connection.';
      setErrorMsg(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 1.5. SIGN IN WITH OTP (Request & Verify)
  // ==========================================
  const handleSignInRequestOtp = async () => {
    resetFeedback();

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      const res = await loginRequestOtpApi(email);
      if (res.success) {
        setStep(2);
        setOtp('');
        const msg = `Login OTP sent to ${email.trim()}. Check your inbox!`;
        setSuccessMsg(msg);
        toast(msg, 'success');
      } else {
        const msg = res.message || 'Failed to send login OTP.';
        setErrorMsg(msg);
        toast(msg, 'error');
      }
    } catch (err) {
      const msg = err.message || 'Network error. Please check your connection.';
      setErrorMsg(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSignInVerifyOtp = async () => {
    resetFeedback();

    if (!otp.trim() || otp.trim().length < 4) {
      setErrorMsg('Please enter the 6-digit login code');
      return;
    }

    setLoading(true);
    try {
      const res = await loginVerifyOtpApi(email, otp);
      if (res.success && res.data) {
        toast('Login successful!', 'success');
        if (onAuthSuccess) {
          await onAuthSuccess(res.data);
        }
      } else {
        const msg = res.message || 'Invalid or expired login OTP.';
        setErrorMsg(msg);
        toast(msg, 'error');
      }
    } catch (err) {
      const msg = err.message || 'Network error. Please check your connection.';
      setErrorMsg(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 2. SIGN UP: STEP 1 (Send Email OTP)
  // ==========================================
  const handleRegisterSendOtp = async () => {
    resetFeedback();

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name or business name');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address');
      return;
    }
    if (!ageConfirmed) {
      setErrorMsg('Please confirm you are 18+ or have guardian consent');
      return;
    }

    setLoading(true);
    try {
      const res = await registerRequestOtpApi(email, fullName);
      if (res.success) {
        setStep(2);
        const msg = `Verification code sent to ${email.trim()}. Please check your email inbox.`;
        setSuccessMsg(msg);
        toast(msg, 'success');
      } else {
        const msg = res.message || 'Failed to send verification code.';
        setErrorMsg(msg);
        toast(msg, 'error');
      }
    } catch (err) {
      const msg = err.message || 'Network error. Please try again.';
      setErrorMsg(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 2. SIGN UP: STEP 2 (Verify OTP Only -> proceed to Set Password)
  // ==========================================
  const handleVerifyOtpOnly = async () => {
    resetFeedback();

    if (!otp.trim() || otp.trim().length < 4) {
      setErrorMsg('Please enter the 6-digit verification code');
      toast('Please enter verification code', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await registerValidateOtpApi(email, otp.trim());
      if (res.success) {
        setStep(3);
        const msg = 'Email OTP verified successfully! Now set your account password.';
        setSuccessMsg(msg);
        toast(msg, 'success');
      } else {
        const msg = res.message || 'Invalid verification code.';
        setErrorMsg(msg);
        toast(msg, 'error');
      }
    } catch (err) {
      const msg = err.message || 'Network error verifying OTP.';
      setErrorMsg(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 3. SIGN UP: STEP 3 (Validate Password -> proceed to Details)
  // ==========================================
  const handleSetPasswordStep = () => {
    resetFeedback();

    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long');
      toast('Password must be at least 6 characters', 'error');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      toast('Passwords do not match', 'error');
      return;
    }

    setStep(4);
    setSuccessMsg('Password confirmed! Now complete your contact number & profile details.');
  };

  // ==========================================
  // 4. SIGN UP: STEP 4 (Complete Registration with Compulsory Mobile & Details)
  // ==========================================
  const handleCompleteRegistration = async () => {
    resetFeedback();

    const cleanMobile = (mobile || '').replace(/\D/g, '');
    if (cleanMobile.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      toast('Enter a valid 10-digit mobile number', 'error');
      return;
    }

    const effectiveCategory = category === 'Custom' ? (customCategory.trim() || 'Creator') : category;

    setLoading(true);
    try {
      const res = await registerVerifyApi({
        email,
        otp: otp.trim(),
        password,
        mobile: cleanMobile.slice(-10),
        countryCode: countryCode.trim() || '+91',
        city: city.trim(),
        name: fullName.trim(),
        bio: bio.trim(),
        profileType: effectiveCategory,
        category: effectiveCategory,
        customCategory: category === 'Custom' ? customCategory.trim() : '',
        referralCode: referralInput.trim().toUpperCase(),
      });

      if (res.success && res.data) {
        onClearPendingReferral?.();
        toast('Account created successfully!', 'success');
        if (onAuthSuccess) {
          await onAuthSuccess(res.data);
        }
      } else {
        const msg = res.message || 'Registration verification failed.';
        setErrorMsg(msg);
        toast(msg, 'error');
      }
    } catch (err) {
      const msg = err.message || 'Network error. Please try again.';
      setErrorMsg(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 3. FORGOT PASSWORD: STEP 1 (Send Recovery OTP)
  // ==========================================
  const handleForgotSendOtp = async () => {
    resetFeedback();

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter your registered email address');
      return;
    }

    setLoading(true);
    try {
      const res = await forgotPasswordRequestOtpApi(email);
      if (res.success) {
        setStep(2);
        const msg = `Recovery code sent to ${email.trim()}. Please check your email inbox.`;
        setSuccessMsg(msg);
        toast(msg, 'success');
      } else {
        const msg = res.message || 'No registered account found with this email.';
        setErrorMsg(msg);
        toast(msg, 'error');
      }
    } catch (err) {
      const msg = err.message || 'Network error. Please try again.';
      setErrorMsg(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 3. FORGOT PASSWORD: STEP 2 (Verify Recovery OTP Only)
  // ==========================================
  const handleForgotVerifyOtp = async () => {
    resetFeedback();

    if (!otp.trim() || otp.trim().length < 4) {
      setErrorMsg('Please enter the 6-digit recovery code');
      toast('Please enter recovery code', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await validateResetOtpApi(email, otp.trim());
      if (res.success) {
        setStep(3);
        const msg = 'Recovery code verified! Please set your new password.';
        setSuccessMsg(msg);
        toast(msg, 'success');
      } else {
        const msg = res.message || 'Invalid recovery code. Please try again.';
        setErrorMsg(msg);
        toast(msg, 'error');
      }
    } catch (err) {
      const msg = err.message || 'Network error verifying recovery code.';
      setErrorMsg(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 3. FORGOT PASSWORD: STEP 3 (Set New Password)
  // ==========================================
  const handleResetPassword = async () => {
    resetFeedback();

    if (!password || password.length < 6) {
      setErrorMsg('New password must be at least 6 characters long');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await resetPasswordWithOtpApi(email, otp.trim(), password);
      if (res.success) {
        setAuthMode('signin');
        setStep(1);
        setPassword('');
        setConfirmPassword('');
        setOtp('');
        const successText = 'Password reset successfully! Please log in with your new password.';
        setSuccessMsg(successText);
        toast(successText, 'success');
      } else {
        const msg = res.message || 'Password reset failed. Invalid or expired code.';
        setErrorMsg(msg);
        toast(msg, 'error');
      }
    } catch (err) {
      const msg = err.message || 'Network error. Please try again.';
      setErrorMsg(msg);
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOGGED IN SETTINGS SCREEN
  // ==========================================
  if (authToken || currentUser?.token) {
    const isAdmin = currentUser?.user?.role === 'admin';
    const profileName = currentUser?.profile?.name || currentUser?.user?.name || 'Verified Creator';
    const profileUsername = currentUser?.profile?.username || '';
    const profileHandle = profileUsername ? `@${profileUsername}` : '';
    const emailDisplay = currentUser?.user?.email || email || 'Verified Account';
    const existingContact = currentUser?.profile?.contactDetails || {};

    const handleTogglePrivacy = async (field, nextVal) => {
      if (field === 'showPhone') setShowPhonePublic(nextVal);
      if (field === 'showEmail') setShowEmailPublic(nextVal);
      if (onUpdateProfile) {
        const ok = await onUpdateProfile({
          contactDetails: {
            ...existingContact,
            [field]: nextVal,
          },
        });
        if (!ok) {
          if (field === 'showPhone') setShowPhonePublic(!nextVal);
          if (field === 'showEmail') setShowEmailPublic(!nextVal);
        }
      }
    };

    const handleShareProfile = async () => {
      const shareUrl = profileUsername
        ? `https://myprofile-official-web.vercel.app/p/${profileUsername}`
        : 'https://myprofile-official-web.vercel.app';
      try {
        await Share.share({
          message: `Check out ${profileName}'s profile on ProfileGO: ${shareUrl}`,
          url: shareUrl,
        });
      } catch (e) {
        toast('Could not open share sheet', 'error');
      }
    };

    const handleConfirmDeleteAccount = async () => {
      if (!onDeleteAccount || deletingAccount) return;
      setDeletingAccount(true);
      try {
        await onDeleteAccount();
      } finally {
        setDeletingAccount(false);
        setShowDeactivateConfirm(false);
        setDeactivateUnderstood(false);
      }
    };

    const switchSettingsTab = (nextTab) => {
      setSettingsTab(nextTab);
      if (nextTab !== 'account') {
        setShowDeactivateConfirm(false);
        setDeactivateUnderstood(false);
      }
    };

    return (
      <ScrollView
        style={[styles.container, isLight && { backgroundColor: colors.background }]}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Settings Header */}
        <View style={styles.settingsHeader}>
          <Text style={[styles.settingsTitle, isLight && { color: colors.text }]}>⚙️ Settings</Text>
          <Text style={[styles.settingsSubtitle, isLight && { color: colors.textSecondary }]}>
            Customize theme appearance, coins, privacy &amp; account security
          </Text>
        </View>

        {/* Clean 3-Tab Settings Navigation */}
        <View
          style={[
            styles.settingsSubTabBar,
            isLight && { backgroundColor: '#e2e8f0', borderColor: 'rgba(15, 23, 42, 0.08)' },
          ]}
        >
          {[
            { id: 'general', label: '🎨 Preferences' },
            { id: 'privacy', label: '🔒 Privacy' },
            { id: 'account', label: '🛡️ Account' },
          ].map((tab) => {
            const active = settingsTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[
                  styles.settingsSubTabBtn,
                  active && styles.settingsSubTabBtnActive,
                  active && isLight && { backgroundColor: '#ffffff', shadowColor: '#0f172a', shadowOpacity: 0.08 },
                ]}
                onPress={() => switchSettingsTab(tab.id)}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.settingsSubTabText,
                    isLight && { color: '#475569' },
                    active && styles.settingsSubTabTextActive,
                    active && isLight && { color: '#0f172a' },
                  ]}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {settingsTab === 'general' && (
          <>
            {/* Prominent Theme Selector Card RIGHT AT THE TOP */}
            <View style={styles.settingsSection}>
              <Text style={styles.settingsSectionLabel}>APP APPEARANCE &amp; THEME</Text>
              <View style={[styles.settingsCard, isLight && { backgroundColor: colors.surfaceSolid, borderColor: colors.surfaceBorder }]}>
                <View style={styles.themeHeaderRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.settingsRowTitle, isLight && { color: colors.text }]}>
                      Display Mode
                    </Text>
                    <Text style={[styles.settingsRowSub, isLight && { color: colors.textSecondary }]}>
                      Choose your preferred Dark or Light interface
                    </Text>
                  </View>
                  <View style={[styles.themeActiveBadge, isLight && { backgroundColor: '#fef3c7', borderColor: '#fcd34d' }]}>
                    <Text style={[styles.themeActiveBadgeText, isLight && { color: '#b45309' }]}>
                      {isLight ? '☀️ Light Active' : '🌙 Dark Active'}
                    </Text>
                  </View>
                </View>

                <View style={styles.themeSelectorRow}>
                  <TouchableOpacity
                    style={[
                      styles.themeOptionCard,
                      !isLight && styles.themeOptionCardActiveDark,
                      isLight && { backgroundColor: '#f8fafc', borderColor: 'rgba(15, 23, 42, 0.12)' },
                    ]}
                    onPress={() => setThemeMode('dark')}
                    activeOpacity={0.85}
                    accessibilityRole="button"
                    accessibilityLabel="Switch to Dark Theme"
                  >
                    <Text style={styles.themeOptionEmoji}>🌙</Text>
                    <Text style={[styles.themeOptionTitle, isLight && { color: '#0f172a' }]}>Dark Mode</Text>
                    <Text style={[styles.themeOptionStatus, !isLight && { color: '#34d399', fontWeight: '800' }]}>
                      {!isLight ? '✓ Selected' : 'Tap to apply'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.themeOptionCard,
                      isLight && styles.themeOptionCardActiveLight,
                      !isLight && { backgroundColor: 'rgba(2, 6, 23, 0.55)', borderColor: 'rgba(255, 255, 255, 0.08)' },
                    ]}
                    onPress={() => setThemeMode('light')}
                    activeOpacity={0.85}
                    accessibilityRole="button"
                    accessibilityLabel="Switch to Light Theme"
                  >
                    <Text style={styles.themeOptionEmoji}>☀️</Text>
                    <Text style={[styles.themeOptionTitle, isLight && { color: '#0f172a' }]}>Light Mode</Text>
                    <Text style={[styles.themeOptionStatus, isLight && { color: '#d97706', fontWeight: '800' }]}>
                      {isLight ? '✓ Selected' : 'Tap to apply'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Account Summary Card */}
            <View style={styles.settingsSection}>
              <Text style={styles.settingsSectionLabel}>PROFILE IDENTITY</Text>
              <View style={[styles.settingsCard, isLight && { backgroundColor: colors.surfaceSolid, borderColor: colors.surfaceBorder }]}>
                <View style={styles.settingsProfileRow}>
                  <View style={styles.settingsAvatar}>
                    <Text style={styles.settingsAvatarText}>
                      {(profileName || 'U').charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[styles.settingsProfileName, isLight && { color: colors.text }]} numberOfLines={1}>
                      {profileName}
                    </Text>
                    <Text style={[styles.settingsProfileMeta, isLight && { color: colors.textSecondary }]} numberOfLines={1}>
                      {profileHandle ? `${profileHandle} • ` : ''}{emailDisplay}
                    </Text>
                    <View style={styles.settingsBadgeRow}>
                      <Text style={styles.sessionStatusText}>● ACTIVE SESSION</Text>
                      {isAdmin && (
                        <Text style={[styles.sessionStatusText, { color: '#facc15', marginLeft: 8 }]}>
                          👑 ADMIN
                        </Text>
                      )}
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.primaryActionBtn}
                  onPress={onNavigateToProfile}
                  activeOpacity={0.8}
                >
                  <Text style={styles.primaryActionText}>View My Profile →</Text>
                </TouchableOpacity>

                {isAdmin && (
                  <TouchableOpacity
                    style={[styles.primaryActionBtn, styles.adminDashboardBtn, { marginTop: 10 }]}
                    onPress={onNavigateToAdmin}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.adminDashboardBtnText}>👑 Open Super Admin Console →</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Coins Wallet & Refer & Earn Section */}
            <View style={styles.settingsSection}>
              <Text style={styles.settingsSectionLabel}>COINS WALLET &amp; REFER &amp; EARN</Text>
              <View style={[styles.settingsCard, styles.walletSettingsCard, isLight && { backgroundColor: '#fffbeb', borderColor: '#fde68a' }]}>
                <View style={styles.walletSummaryRow}>
                  <View>
                    <Text style={[styles.walletBalanceLabel, isLight && { color: '#b45309' }]}>YOUR COIN BALANCE</Text>
                    <Text style={[styles.walletBalanceValue, isLight && { color: colors.text }]}>🪙 {userCoins} Coins</Text>
                  </View>
                  <View style={styles.walletStatsPill}>
                    <Text style={[styles.walletStatsText, isLight && { color: '#047857' }]}>{referralCount} Referrals</Text>
                  </View>
                </View>
                <Text style={[styles.walletHelperText, isLight && { color: colors.textSecondary }]}>
                  Boost any post or reel for 25 coins. Invite friends using your code and earn +25 coins per signup!
                </Text>
                {Boolean(userReferralCode) && (
                  <View style={[styles.referralCodeDisplay, isLight && { backgroundColor: '#ffffff', borderColor: '#fde68a' }]}>
                    <Text style={styles.referralCodeLabel}>CODE: </Text>
                    <Text style={[styles.referralCodeValue, isLight && { color: '#d97706' }]} selectable>{userReferralCode}</Text>
                  </View>
                )}
                <View style={styles.walletActionRow}>
                  <TouchableOpacity
                    style={styles.walletShareBtn}
                    onPress={async () => {
                      const link = referralLink || (userReferralCode
                        ? `https://myprofile-official-web.vercel.app/login?ref=${encodeURIComponent(userReferralCode)}`
                        : 'https://myprofile-official-web.vercel.app/login');
                      try {
                        await Share.share({
                          message: `Join ProfileGO & get 25 free coins! Use my referral code ${userReferralCode} when signing up: ${link}`,
                          url: link,
                        });
                      } catch (e) {}
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.walletShareBtnText}>📤 Share Link (+25 🪙)</Text>
                  </TouchableOpacity>
                  {Boolean(onOpenWallet) && (
                    <TouchableOpacity
                      style={styles.walletHistoryBtn}
                      onPress={onOpenWallet}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.walletHistoryBtnText}>Wallet →</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>

            {/* Saved Items Section */}
            <View style={styles.settingsSection}>
              <Text style={styles.settingsSectionLabel}>SAVED ITEMS</Text>
              <View style={[styles.settingsCard, isLight && { backgroundColor: colors.surfaceSolid, borderColor: colors.surfaceBorder }]}>
                <TouchableOpacity
                  style={styles.settingsRowBtn}
                  onPress={() => setShowSavedInline((prev) => !prev)}
                  activeOpacity={0.8}
                >
                  <View style={styles.settingsRowLeft}>
                    <Text style={styles.settingsRowIcon}>🔖</Text>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.settingsRowTitle, isLight && { color: colors.text }]} numberOfLines={1}>Saved Reels &amp; Vault</Text>
                      <Text style={[styles.settingsRowSub, isLight && { color: colors.textSecondary }]}>
                        {loadingSaved
                          ? 'Loading saved items...'
                          : `${savedReels.length} saved ${savedReels.length === 1 ? 'item' : 'items'}`}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.settingsChevron}>{showSavedInline ? '▾' : '▸'}</Text>
                </TouchableOpacity>

                {showSavedInline && (
                  <View style={[styles.savedPreviewBox, isLight && { borderTopColor: colors.surfaceBorder }]}>
                    {loadingSaved ? (
                      <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: 10 }} />
                    ) : savedReels.length === 0 ? (
                      <Text style={[styles.savedEmptyText, isLight && { color: colors.textSecondary }]}>
                        No saved reels yet. Tap the bookmark icon on any reel to save it here.
                      </Text>
                    ) : (
                      savedReels.slice(0, 4).map((reel, idx) => {
                        const thumb = reel.thumbnailUrl || reel.coverUrl || '';
                        const creatorObj = (reel.profileId && typeof reel.profileId === 'object' ? reel.profileId : reel.profile) || {};
                        const creatorUsername = creatorObj.username || '';
                        const creatorName =
                          creatorObj.name ||
                          creatorUsername ||
                          reel.creatorName ||
                          'Creator';
                        return (
                          <TouchableOpacity
                            key={reel._id || reel.id || idx}
                            style={[styles.savedItemRow, isLight && { backgroundColor: '#f8fafc', borderColor: colors.surfaceBorder }]}
                            onPress={() => onOpenSavedVault && onOpenSavedVault()}
                            activeOpacity={0.75}
                          >
                            {thumb ? (
                              <Image source={{ uri: thumb }} style={styles.savedThumb} />
                            ) : (
                              <View style={[styles.savedThumb, styles.savedThumbPlaceholder]}>
                                <Text style={{ fontSize: 16 }}>🎬</Text>
                              </View>
                            )}
                            <View style={{ flex: 1, minWidth: 0 }}>
                              <Text style={[styles.savedItemTitle, isLight && { color: colors.text }]} numberOfLines={1}>
                                {reel.caption || reel.title || 'Saved Reel'}
                              </Text>
                              <Text style={[styles.savedItemMeta, isLight && { color: colors.textSecondary }]} numberOfLines={1}>
                                {creatorUsername ? `@${creatorUsername}` : creatorName}
                              </Text>
                            </View>
                            <Text style={styles.settingsChevron}>→</Text>
                          </TouchableOpacity>
                        );
                      })
                    )}

                    {Boolean(onOpenSavedVault) && (
                      <TouchableOpacity
                        style={styles.openSavedVaultBtn}
                        onPress={onOpenSavedVault}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.openSavedVaultText, isLight && { color: '#047857' }]}>
                          Open Saved Reels Vault →
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            </View>

            {/* Share & Sign Out Card (STRICTLY Sign Out only — no delete button nearby) */}
            <View style={styles.settingsSection}>
              <Text style={styles.settingsSectionLabel}>QUICK SHARE &amp; SESSION</Text>
              <View style={[styles.settingsCard, isLight && { backgroundColor: colors.surfaceSolid, borderColor: colors.surfaceBorder }]}>
                <TouchableOpacity
                  style={styles.settingsRowBtn}
                  onPress={handleShareProfile}
                  activeOpacity={0.8}
                >
                  <View style={styles.settingsRowLeft}>
                    <Text style={styles.settingsRowIcon}>🔗</Text>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.settingsRowTitle, isLight && { color: colors.text }]} numberOfLines={1}>Share ProfileGO Link</Text>
                      <Text style={[styles.settingsRowSub, isLight && { color: colors.textSecondary }]} numberOfLines={1}>Send your digital profile URL</Text>
                    </View>
                  </View>
                  <Text style={styles.settingsChevron}>→</Text>
                </TouchableOpacity>

                <View style={[styles.sessionDivider, isLight && { backgroundColor: colors.surfaceBorder }]} />

                <TouchableOpacity
                  style={styles.settingsLogoutBtn}
                  onPress={onLogout}
                  activeOpacity={0.8}
                >
                  <Text style={styles.logoutText}>Sign Out of Session</Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        )}

        {settingsTab === 'privacy' && (
          <>
            {/* Privacy & Visibility Section */}
            <View style={styles.settingsSection}>
              <Text style={styles.settingsSectionLabel}>PRIVACY &amp; VISIBILITY</Text>
              <View style={[styles.settingsCard, isLight && { backgroundColor: colors.surfaceSolid, borderColor: colors.surfaceBorder }]}>
                <View style={styles.settingsToggleRow}>
                  <View style={{ flex: 1, minWidth: 0, paddingRight: 12 }}>
                    <Text style={[styles.settingsRowTitle, isLight && { color: colors.text }]}>Show Phone on Public Profile</Text>
                    <Text style={[styles.settingsRowSub, isLight && { color: colors.textSecondary }]}>
                      Allow visitors to see your contact number
                    </Text>
                  </View>
                  <Switch
                    value={showPhonePublic}
                    onValueChange={(val) => handleTogglePrivacy('showPhone', val)}
                    trackColor={{ false: '#334155', true: 'rgba(16, 185, 129, 0.5)' }}
                    thumbColor={showPhonePublic ? '#10b981' : '#94a3b8'}
                  />
                </View>

                <View style={[styles.sessionDivider, isLight && { backgroundColor: colors.surfaceBorder }]} />

                <View style={styles.settingsToggleRow}>
                  <View style={{ flex: 1, minWidth: 0, paddingRight: 12 }}>
                    <Text style={[styles.settingsRowTitle, isLight && { color: colors.text }]}>Show Email on Public Profile</Text>
                    <Text style={[styles.settingsRowSub, isLight && { color: colors.textSecondary }]}>
                      Display your email on your public profile card
                    </Text>
                  </View>
                  <Switch
                    value={showEmailPublic}
                    onValueChange={(val) => handleTogglePrivacy('showEmail', val)}
                    trackColor={{ false: '#334155', true: 'rgba(16, 185, 129, 0.5)' }}
                    thumbColor={showEmailPublic ? '#10b981' : '#94a3b8'}
                  />
                </View>
              </View>
            </View>

            {/* Legal & Security Links */}
            <View style={styles.settingsSection}>
              <Text style={styles.settingsSectionLabel}>SAFETY &amp; DATA POLICY</Text>
              <View style={[styles.settingsCard, isLight && { backgroundColor: colors.surfaceSolid, borderColor: colors.surfaceBorder }]}>
                <TouchableOpacity
                  style={styles.settingsRowBtn}
                  onPress={() => Linking.openURL('https://myprofile-official-web.vercel.app/privacy')}
                  activeOpacity={0.8}
                >
                  <View style={styles.settingsRowLeft}>
                    <Text style={styles.settingsRowIcon}>🛡️</Text>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.settingsRowTitle, isLight && { color: colors.text }]} numberOfLines={1}>Privacy Policy &amp; Data Safety</Text>
                      <Text style={[styles.settingsRowSub, isLight && { color: colors.textSecondary }]} numberOfLines={1}>HMAC-SHA256 Phone Guard &amp; terms</Text>
                    </View>
                  </View>
                  <Text style={styles.settingsChevron}>↗</Text>
                </TouchableOpacity>

                {Boolean(onDeleteAccount) && (
                  <>
                    <View style={[styles.sessionDivider, isLight && { backgroundColor: colors.surfaceBorder }]} />
                    <TouchableOpacity
                      style={styles.settingsRowBtn}
                      onPress={() => switchSettingsTab('account')}
                      activeOpacity={0.8}
                    >
                      <View style={styles.settingsRowLeft}>
                        <Text style={styles.settingsRowIcon}>⚙️</Text>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text style={[styles.settingsRowTitle, isLight && { color: colors.text }]} numberOfLines={1}>
                            Account Ownership &amp; Deactivation
                          </Text>
                          <Text style={[styles.settingsRowSub, isLight && { color: colors.textSecondary }]} numberOfLines={1}>
                            Open dedicated account deactivation tab
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.settingsChevron}>→</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          </>
        )}

        {settingsTab === 'account' && (
          <>
            {/* Safe Alternative Card */}
            <View style={styles.settingsSection}>
              <Text style={styles.settingsSectionLabel}>SESSION CONTROL</Text>
              <View style={[styles.settingsCard, isLight && { backgroundColor: colors.surfaceSolid, borderColor: colors.surfaceBorder }]}>
                <Text style={[styles.settingsRowTitle, isLight && { color: colors.text }]}>Need a temporary break?</Text>
                <Text style={[styles.settingsRowSub, isLight && { color: colors.textSecondary }, { marginBottom: 12 }]}>
                  Signing out keeps your profile, coins, and reels intact so you can log back in anytime.
                </Text>
                <TouchableOpacity
                  style={[styles.secondaryOutlineBtn, isLight && { backgroundColor: '#f8fafc', borderColor: colors.surfaceBorder }]}
                  onPress={onLogout}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.secondaryOutlineBtnText, isLight && { color: colors.text }]}>Sign Out Safely</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Dedicated Account Deactivation Card */}
            {Boolean(onDeleteAccount) && (
              <View style={styles.settingsSection}>
                <Text style={styles.settingsSectionLabel}>ACCOUNT DEACTIVATION</Text>
                <View
                  style={[
                    styles.settingsCard,
                    styles.deactivateCard,
                    isLight && { backgroundColor: '#fff1f2', borderColor: '#fecdd3' },
                  ]}
                >
                  <Text style={[styles.deactivateHeading, isLight && { color: '#9f1239' }]}>
                    Do you want to deactivate your account?
                  </Text>
                  <Text style={[styles.deactivateBody, isLight && { color: '#475569' }]}>
                    Deactivating your account permanently unpublishes your ProfileGO identity and removes your modular sections, reels, and wallet balance. This action cannot be undone.
                  </Text>

                  <View
                    style={[
                      styles.deactivateAckRow,
                      isLight && { backgroundColor: '#ffffff', borderColor: '#fecdd3' },
                    ]}
                  >
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <Text style={[styles.deactivateAckText, isLight && { color: '#0f172a' }]}>
                        I understand my profile, sections &amp; reels will be permanently removed
                      </Text>
                    </View>
                    <Switch
                      value={deactivateUnderstood}
                      onValueChange={(val) => {
                        setDeactivateUnderstood(val);
                        if (!val) setShowDeactivateConfirm(false);
                      }}
                      trackColor={{ false: '#334155', true: 'rgba(239, 68, 68, 0.5)' }}
                      thumbColor={deactivateUnderstood ? '#ef4444' : '#94a3b8'}
                    />
                  </View>

                  {!showDeactivateConfirm ? (
                    <TouchableOpacity
                      style={[
                        styles.deactivateTriggerBtn,
                        !deactivateUnderstood && styles.deactivateTriggerBtnDisabled,
                      ]}
                      onPress={() => setShowDeactivateConfirm(true)}
                      disabled={!deactivateUnderstood || deletingAccount}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.deactivateTriggerText}>
                        Deactivate Account…
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <View
                      style={[
                        styles.finalConfirmBox,
                        isLight && { backgroundColor: '#ffffff', borderColor: '#fda4af' },
                      ]}
                    >
                      <Text style={[styles.finalConfirmTitle, isLight && { color: '#be123c' }]}>
                        Final Confirmation: Deactivate @{currentUser?.profile?.username || 'account'}?
                      </Text>
                      <View style={styles.finalConfirmActions}>
                        <TouchableOpacity
                          style={[
                            styles.finalCancelBtn,
                            isLight && { backgroundColor: '#f1f5f9', borderColor: '#cbd5e1' },
                          ]}
                          onPress={() => setShowDeactivateConfirm(false)}
                          disabled={deletingAccount}
                          activeOpacity={0.8}
                        >
                          <Text style={[styles.finalCancelText, isLight && { color: '#0f172a' }]}>Keep Account</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.finalConfirmBtn}
                          onPress={handleConfirmDeleteAccount}
                          disabled={deletingAccount}
                          activeOpacity={0.85}
                        >
                          {deletingAccount ? (
                            <ActivityIndicator size="small" color="#ffffff" />
                          ) : (
                            <Text style={styles.finalConfirmBtnText}>Yes, Deactivate</Text>
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
    );
  }

  // ==========================================
  // AUTHENTICATION INTERFACE
  // ==========================================
  return (
    <ScrollView
      style={[styles.container, isLight && { backgroundColor: colors.background }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Brand Hero Header */}
      <View style={styles.heroSection}>
        <Image
          source={require('../../assets/logo-mark.png')}
          style={{ width: 56, height: 56, borderRadius: 16, marginBottom: 8, borderWidth: 1.5, borderColor: 'rgba(245, 158, 11, 0.5)' }}
          resizeMode="cover"
        />
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeIcon}>✦</Text>
          <Text style={styles.heroBadgeText}>PROFILEGO PLATFORM</Text>
        </View>

        <Text style={[styles.heroTitle, isLight && { color: colors.text }]}>
          {authMode === 'signin' && 'Welcome Back'}
          {authMode === 'signup' && (
            step === 1 ? 'Create Your Profile' :
            step === 2 ? 'Verify Email Code (OTP)' :
            step === 3 ? 'Set Your Password' :
            'Compulsory Mobile & Profile'
          )}
          {authMode === 'forgot' && (
            step === 1 ? 'Reset Your Password' :
            step === 2 ? 'Verify Recovery Code' :
            'Set New Password'
          )}
        </Text>
        <Text style={[styles.heroSubtitle, isLight && { color: colors.textSecondary }]}>
          {authMode === 'signin' && 'Sign in with your email and password to access your dashboard.'}
          {authMode === 'signup' && (
            step === 1 ? 'Enter your details to receive an email verification code.' :
            step === 2 ? `Enter the 6-digit code sent to ${email}` :
            step === 3 ? 'Set a strong password for your account.' :
            'Enter your compulsory mobile number and profile details.'
          )}
          {authMode === 'forgot' && (
            step === 1 ? 'Enter your registered email to receive a password recovery code.' :
            step === 2 ? `Enter the 6-digit recovery code sent to ${email}` :
            'Create a strong new password to protect your account.'
          )}
        </Text>
      </View>

      {/* Main Authentication Card */}
      <View style={[styles.authCard, isLight && { backgroundColor: colors.surfaceSolid, borderColor: colors.surfaceBorder }]}>
        {/* Mode Switcher Tabs (Only when on Step 1 of Sign In or Sign Up) */}
        {authMode !== 'forgot' && step === 1 && (
          <View style={[styles.modeToggleRow, isLight && { backgroundColor: '#e2e8f0', borderColor: 'rgba(15, 23, 42, 0.08)' }]}>
            <TouchableOpacity
              style={[styles.modeToggleBtn, authMode === 'signin' && styles.modeToggleBtnActive]}
              onPress={() => switchMode('signin')}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.modeToggleText,
                  authMode === 'signin' && styles.modeToggleTextActive,
                ]}
              >
                🔐 Sign In
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modeToggleBtn, authMode === 'signup' && styles.modeToggleBtnActive]}
              onPress={() => switchMode('signup')}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.modeToggleText,
                  authMode === 'signup' && styles.modeToggleTextActive,
                ]}
              >
                ✨ Create Profile
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Multi-Step Indicator for Signup / Forgot */}
        {authMode === 'signup' && (
          <View style={styles.stepsRow}>
            {[
              { num: 1, label: 'Account' },
              { num: 2, label: 'OTP' },
              { num: 3, label: 'Password' },
              { num: 4, label: 'Details' },
            ].map((s, idx) => (
              <React.Fragment key={s.num}>
                <View style={[styles.stepItem, step === s.num && styles.stepItemActive]}>
                  <View style={[styles.stepBadge, step === s.num && styles.stepBadgeActive, step > s.num && { backgroundColor: '#10b981', borderColor: '#10b981' }]}>
                    <Text style={[styles.stepBadgeText, step === s.num && styles.stepBadgeTextActive, step > s.num && { color: '#020617' }]}>
                      {step > s.num ? '✓' : s.num}
                    </Text>
                  </View>
                  <Text style={[styles.stepLabel, step === s.num && styles.stepLabelActive]}>
                    {s.label}
                  </Text>
                </View>
                {idx < 3 && (
                  <View style={[styles.stepLine, step > idx + 1 && styles.stepLineActive]} />
                )}
              </React.Fragment>
            ))}
          </View>
        )}

        {authMode === 'forgot' && (
          <View style={styles.stepsRow}>
            {[
              { num: 1, label: 'Email' },
              { num: 2, label: 'Verify Code' },
              { num: 3, label: 'New Password' },
            ].map((s, idx) => (
              <React.Fragment key={s.num}>
                <View style={[styles.stepItem, step === s.num && styles.stepItemActive]}>
                  <View style={[styles.stepBadge, step === s.num && styles.stepBadgeActive, step > s.num && { backgroundColor: '#10b981', borderColor: '#10b981' }]}>
                    <Text style={[styles.stepBadgeText, step === s.num && styles.stepBadgeTextActive, step > s.num && { color: '#020617' }]}>
                      {step > s.num ? '✓' : s.num}
                    </Text>
                  </View>
                  <Text style={[styles.stepLabel, step === s.num && styles.stepLabelActive]}>
                    {s.label}
                  </Text>
                </View>
                {idx < 2 && (
                  <View style={[styles.stepLine, step > idx + 1 && styles.stepLineActive]} />
                )}
              </React.Fragment>
            ))}
          </View>
        )}

        {/* Feedback Banners */}
        {errorMsg ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerIcon}>⚠️</Text>
            <Text style={styles.errorBannerText}>{errorMsg}</Text>
          </View>
        ) : null}

        {successMsg ? (
          <View style={styles.successBanner}>
            <Text style={styles.successBannerIcon}>✓</Text>
            <Text style={styles.successBannerText}>{successMsg}</Text>
          </View>
        ) : null}

        {/* ==================================================== */}
        {/* 1. SIGN IN FORM                                      */}
        {/* ==================================================== */}
        {authMode === 'signin' && (
          <View style={styles.formContainer}>
            {/* Password / Login with OTP Switcher */}
            <View style={[styles.signinMethodRow, isLight && { backgroundColor: '#f1f5f9', borderColor: 'rgba(15, 23, 42, 0.08)' }]}>
              <TouchableOpacity
                style={[
                  styles.signinMethodBtn,
                  signinMethod === 'password' && styles.signinMethodBtnActive,
                ]}
                onPress={() => switchSigninMethod('password')}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.signinMethodText,
                    signinMethod === 'password' && styles.signinMethodTextActive,
                  ]}
                >
                  🔒 Password
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.signinMethodBtn,
                  signinMethod === 'otp' && styles.signinMethodBtnActive,
                ]}
                onPress={() => switchSigninMethod('otp')}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.signinMethodText,
                    signinMethod === 'otp' && styles.signinMethodTextActive,
                  ]}
                >
                  🔑 Login with OTP
                </Text>
              </TouchableOpacity>
            </View>

            {signinMethod === 'password' && (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>EMAIL ADDRESS</Text>
                  <View style={[styles.standardInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                    <TextInput
                      style={[styles.standardInput, isLight && { color: colors.text }]}
                      placeholder="name@example.com"
                      placeholderTextColor="#64748b"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <View style={styles.labelRow}>
                    <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>PASSWORD</Text>
                    <TouchableOpacity
                      onPress={() => switchMode('forgot')}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.forgotPasswordLink}>Forgot Password?</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={[styles.passwordInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                    <TextInput
                      style={[styles.passwordInput, isLight && { color: colors.text }]}
                      placeholder="••••••••"
                      placeholderTextColor="#64748b"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      style={styles.eyeBtn}
                      onPress={() => setShowPassword(!showPassword)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.eyeIcon}>{showPassword ? '🔒' : '👁️'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
                  onPress={handleSignIn}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#020617" />
                  ) : (
                    <Text style={styles.submitBtnText}>Sign In →</Text>
                  )}
                </TouchableOpacity>
              </>
            )}

            {signinMethod === 'otp' && step === 1 && (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>REGISTERED EMAIL ADDRESS</Text>
                  <View style={[styles.standardInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                    <TextInput
                      style={[styles.standardInput, isLight && { color: colors.text }]}
                      placeholder="name@example.com"
                      placeholderTextColor="#64748b"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
                  onPress={handleSignInRequestOtp}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#020617" />
                  ) : (
                    <Text style={styles.submitBtnText}>Send Login OTP →</Text>
                  )}
                </TouchableOpacity>
              </>
            )}

            {signinMethod === 'otp' && step === 2 && (
              <>
                <View style={styles.fieldGroup}>
                  <View style={styles.labelRow}>
                    <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>6-DIGIT LOGIN CODE</Text>
                    <TouchableOpacity onPress={handleSignInRequestOtp} disabled={loading}>
                      <Text style={styles.forgotPasswordLink}>↻ Resend Code</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={[styles.otpInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#10b981' }]}>
                    <TextInput
                      style={[styles.otpInput, isLight && { color: '#059669' }]}
                      placeholder="000000"
                      placeholderTextColor="#475569"
                      value={otp}
                      onChangeText={(text) => setOtp(text.replace(/[^0-9]/g, ''))}
                      keyboardType="number-pad"
                      maxLength={6}
                    />
                  </View>
                  <Text style={styles.helperText}>
                    Sent to {email.trim()}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.submitBtn,
                    (!otp.trim() || loading) && styles.submitBtnDisabled,
                  ]}
                  onPress={handleSignInVerifyOtp}
                  disabled={loading || !otp.trim()}
                  activeOpacity={0.8}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#020617" />
                  ) : (
                    <Text style={styles.submitBtnText}>Verify & Sign In →</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.backBtn}
                  onPress={() => {
                    resetFeedback();
                    setStep(1);
                    setOtp('');
                  }}
                >
                  <Text style={styles.backBtnText}>← Change Email</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              style={styles.switchModeRow}
              onPress={() => switchMode('signup')}
            >
              <Text style={styles.switchModeText}>
                Don't have a profile yet?{' '}
                <Text style={styles.switchModeHighlight}>Create Profile</Text>
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ==================================================== */}
        {/* 2. SIGN UP: STEP 1 (Details & Request OTP)           */}
        {/* ==================================================== */}
        {authMode === 'signup' && step === 1 && (
          <View style={styles.formContainer}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>
                FULL NAME / CREATOR NAME <Text style={{ color: '#ef4444' }}>*</Text>
              </Text>
              <View style={[styles.standardInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <TextInput
                  style={[styles.standardInput, isLight && { color: colors.text }]}
                  placeholder="e.g. Sourabh Dhangar"
                  placeholderTextColor="#64748b"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>
                EMAIL ADDRESS <Text style={{ color: '#ef4444' }}>*</Text>
              </Text>
              <View style={[styles.standardInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <TextInput
                  style={[styles.standardInput, isLight && { color: colors.text }]}
                  placeholder="name@example.com"
                  placeholderTextColor="#64748b"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            <CategoryDropdown
              label="PROFILE ROLE / CATEGORY"
              value={category}
              options={CATEGORIES}
              placeholder="Select your role or category..."
              onSelect={(val) => setCategory(val)}
              allowCustom
              customTriggerValue="Custom"
              customValue={customCategory}
              onChangeCustomValue={setCustomCategory}
              customLabel="ENTER OTHER CATEGORY"
              customPlaceholder="e.g. Property Dealer, Photographer, Chef..."
            />

            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>BIO / ABOUT YOU</Text>
              <View style={[styles.standardInputWrapper, styles.bioInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <TextInput
                  style={[styles.standardInput, styles.bioInput, isLight && { color: colors.text }]}
                  placeholder="Brief summary of your work, skills, or portfolio..."
                  placeholderTextColor="#64748b"
                  value={bio}
                  onChangeText={setBio}
                  multiline={true}
                  numberOfLines={2}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>REFERRAL CODE (OPTIONAL)</Text>
                <Text style={styles.welcomeCoinsTag}>🎁 +25 Free Welcome Coins</Text>
              </View>
              <View style={[styles.standardInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <TextInput
                  style={[styles.standardInput, { letterSpacing: 1.2 }, isLight && { color: colors.text }]}
                  placeholder="Enter friend's code (e.g. MYP123AB)"
                  placeholderTextColor="#64748b"
                  value={referralInput}
                  onChangeText={(txt) => {
                    const clean = txt.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
                    setReferralInput(clean);
                    setReferralPreview(null);
                    if (clean.length >= 5) {
                      setCheckingReferral(true);
                      validateReferralCodeApi(clean)
                        .then((r) => {
                          if (r?.success) setReferralPreview(r.data);
                        })
                        .catch(() => {})
                        .finally(() => setCheckingReferral(false));
                    }
                  }}
                  autoCapitalize="characters"
                  autoCorrect={false}
                />
              </View>
              {checkingReferral ? (
                <Text style={styles.helperText}>Checking referral code...</Text>
              ) : referralPreview?.valid ? (
                <Text style={styles.referralValidText}>
                  ✓ Referral applied: {referralPreview.referrerName} earns +25 coins when you join!
                </Text>
              ) : referralInput.trim().length >= 5 && referralPreview && !referralPreview.valid ? (
                <Text style={styles.referralInvalidText}>
                  Referral code not found (you still get 25 default coins!)
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setAgeConfirmed(!ageConfirmed)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkboxBox, ageConfirmed && styles.checkboxBoxChecked]}>
                {ageConfirmed && <Text style={styles.checkboxCheck}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>
                I confirm I am 18+ or have guardian consent to create a profile.
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!fullName.trim() || !email.trim() || !ageConfirmed || loading) && styles.submitBtnDisabled,
              ]}
              onPress={handleRegisterSendOtp}
              disabled={loading || !fullName.trim() || !email.trim() || !ageConfirmed}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#020617" />
              ) : (
                <Text style={styles.submitBtnText}>Send Verification Code →</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchModeRow}
              onPress={() => switchMode('signin')}
            >
              <Text style={styles.switchModeText}>
                Already have an account?{' '}
                <Text style={styles.switchModeHighlight}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ==================================================== */}
        {/* 2. SIGN UP: STEP 2 (Verify OTP & Set Password)       */}
        {/* ==================================================== */}
        {authMode === 'signup' && step === 2 && (
          <View style={styles.formContainer}>
            <View style={[styles.emailPillRow, isLight && { backgroundColor: '#f8fafc', borderColor: colors.surfaceBorder }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.confirmSubText}>VERIFICATION CODE SENT TO</Text>
                <Text style={[styles.confirmEmailText, isLight && { color: colors.text }]}>{email}</Text>
              </View>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => setStep(1)}
                activeOpacity={0.7}
              >
                <Text style={styles.editBtnText}>Change</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>ENTER 6-DIGIT VERIFICATION CODE</Text>
              <View style={[styles.otpInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#10b981' }]}>
                <TextInput
                  style={[styles.otpInput, isLight && { color: '#059669' }]}
                  placeholder="••••••"
                  placeholderTextColor="#475569"
                  value={otp}
                  onChangeText={(text) => setOtp(text.replace(/[^0-9]/g, ''))}
                  keyboardType="number-pad"
                  maxLength={6}
                  autoFocus={true}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!otp.trim() || loading) && styles.submitBtnDisabled,
              ]}
              onPress={handleVerifyOtpOnly}
              disabled={loading || !otp.trim()}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#020617" />
              ) : (
                <Text style={styles.submitBtnText}>Verify OTP →</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => setStep(1)}
              activeOpacity={0.7}
            >
              <Text style={styles.backBtnText}>← Change Details</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ==================================================== */}
        {/* 2. SIGN UP: STEP 3 (Set Password)                    */}
        {/* ==================================================== */}
        {authMode === 'signup' && step === 3 && (
          <View style={styles.formContainer}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>SET PASSWORD (MIN. 6 CHARACTERS)</Text>
              <View style={[styles.passwordInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <TextInput
                  style={[styles.passwordInput, isLight && { color: colors.text }]}
                  placeholder="Create strong password"
                  placeholderTextColor="#64748b"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoFocus={true}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowPassword(!showPassword)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.eyeIcon}>{showPassword ? '🔒' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>CONFIRM PASSWORD</Text>
              <View style={[styles.passwordInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <TextInput
                  style={[styles.passwordInput, isLight && { color: colors.text }]}
                  placeholder="Re-enter password"
                  placeholderTextColor="#64748b"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.eyeIcon}>{showConfirmPassword ? '🔒' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!password || !confirmPassword || loading) && styles.submitBtnDisabled,
              ]}
              onPress={handleSetPasswordStep}
              disabled={loading || !password || !confirmPassword}
              activeOpacity={0.8}
            >
              <Text style={styles.submitBtnText}>Continue to Profile Details →</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => setStep(2)}
              activeOpacity={0.7}
            >
              <Text style={styles.backBtnText}>← Back to OTP</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ==================================================== */}
        {/* 2. SIGN UP: STEP 4 (Compulsory Mobile & Details)     */}
        {/* ==================================================== */}
        {authMode === 'signup' && step === 4 && (
          <View style={styles.formContainer}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>
                MOBILE NUMBER <Text style={{ color: '#ef4444' }}>*</Text>
              </Text>
              <View style={[styles.passwordInputWrapper, { paddingHorizontal: 0 }, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <View style={[{ backgroundColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 12, paddingVertical: 12, borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }, isLight && { backgroundColor: '#f1f5f9', borderColor: '#cbd5e1' }]}>
                  <Text style={{ color: '#10b981', fontWeight: '700', fontSize: 13 }}>+91</Text>
                </View>
                <TextInput
                  style={[styles.passwordInput, { letterSpacing: 1 }, isLight && { color: colors.text }]}
                  placeholder="10-digit mobile number"
                  placeholderTextColor="#64748b"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={mobile}
                  onChangeText={(t) => setMobile(t.replace(/\D/g, '').slice(0, 10))}
                  autoFocus={true}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>CITY / LOCATION</Text>
              <View style={[styles.standardInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <TextInput
                  style={[styles.standardInput, isLight && { color: colors.text }]}
                  placeholder="e.g. Mumbai, Delhi, Bengaluru"
                  placeholderTextColor="#64748b"
                  value={city}
                  onChangeText={setCity}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>BIO / SHORT HEADLINE</Text>
              <View style={[styles.standardInputWrapper, styles.bioInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <TextInput
                  style={[styles.standardInput, styles.bioInput, isLight && { color: colors.text }]}
                  placeholder="Briefly describe what you do or offer"
                  placeholderTextColor="#64748b"
                  multiline
                  numberOfLines={2}
                  value={bio}
                  onChangeText={setBio}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.submitBtn,
                (mobile.replace(/\D/g, '').length !== 10 || loading) && styles.submitBtnDisabled,
              ]}
              onPress={handleCompleteRegistration}
              disabled={loading || mobile.replace(/\D/g, '').length !== 10}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#020617" />
              ) : (
                <Text style={styles.submitBtnText}>Create Account & Publish →</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => setStep(3)}
              activeOpacity={0.7}
            >
              <Text style={styles.backBtnText}>← Back to Password</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ==================================================== */}
        {/* 3. FORGOT PASSWORD: STEP 1 (Request Reset OTP)       */}
        {/* ==================================================== */}
        {authMode === 'forgot' && step === 1 && (
          <View style={styles.formContainer}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>REGISTERED EMAIL ADDRESS</Text>
              <View style={[styles.standardInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <TextInput
                  style={[styles.standardInput, isLight && { color: colors.text }]}
                  placeholder="name@example.com"
                  placeholderTextColor="#64748b"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, (!email.trim() || loading) && styles.submitBtnDisabled]}
              onPress={handleForgotSendOtp}
              disabled={loading || !email.trim()}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#020617" />
              ) : (
                <Text style={styles.submitBtnText}>Send Recovery OTP →</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => switchMode('signin')}
              activeOpacity={0.7}
            >
              <Text style={styles.backBtnText}>← Back to Sign In</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ==================================================== */}
        {/* 3. FORGOT PASSWORD: STEP 2 (Verify Recovery Code)    */}
        {/* ==================================================== */}
        {authMode === 'forgot' && step === 2 && (
          <View style={styles.formContainer}>
            <View style={[styles.emailPillRow, isLight && { backgroundColor: '#f8fafc', borderColor: colors.surfaceBorder }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.confirmSubText}>RECOVERY CODE SENT TO</Text>
                <Text style={[styles.confirmEmailText, isLight && { color: colors.text }]}>{email}</Text>
              </View>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => setStep(1)}
                activeOpacity={0.7}
              >
                <Text style={styles.editBtnText}>Change</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>ENTER 6-DIGIT RECOVERY CODE</Text>
              <View style={[styles.otpInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#10b981' }]}>
                <TextInput
                  style={[styles.otpInput, isLight && { color: '#059669' }]}
                  placeholder="••••••"
                  placeholderTextColor="#475569"
                  value={otp}
                  onChangeText={(text) => setOtp(text.replace(/[^0-9]/g, ''))}
                  keyboardType="number-pad"
                  maxLength={6}
                  autoFocus={true}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!otp.trim() || loading) && styles.submitBtnDisabled,
              ]}
              onPress={handleForgotVerifyOtp}
              disabled={loading || !otp.trim()}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#020617" />
              ) : (
                <Text style={styles.submitBtnText}>Verify Recovery Code →</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => setStep(1)}
              activeOpacity={0.7}
            >
              <Text style={styles.backBtnText}>← Change Email</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ==================================================== */}
        {/* 3. FORGOT PASSWORD: STEP 3 (Set New Password)        */}
        {/* ==================================================== */}
        {authMode === 'forgot' && step === 3 && (
          <View style={styles.formContainer}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>NEW PASSWORD (MIN. 6 CHARACTERS)</Text>
              <View style={[styles.passwordInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <TextInput
                  style={[styles.passwordInput, isLight && { color: colors.text }]}
                  placeholder="Enter new password"
                  placeholderTextColor="#64748b"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoFocus={true}
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowPassword(!showPassword)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.eyeIcon}>{showPassword ? '🔒' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.inputLabel, isLight && { color: colors.textSecondary }]}>CONFIRM NEW PASSWORD</Text>
              <View style={[styles.passwordInputWrapper, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
                <TextInput
                  style={[styles.passwordInput, isLight && { color: colors.text }]}
                  placeholder="Re-enter new password"
                  placeholderTextColor="#64748b"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.eyeIcon}>{showConfirmPassword ? '🔒' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!password || !confirmPassword || loading) && styles.submitBtnDisabled,
              ]}
              onPress={handleResetPassword}
              disabled={loading || !password || !confirmPassword}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#020617" />
              ) : (
                <Text style={styles.submitBtnText}>Confirm & Reset Password →</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => setStep(2)}
              activeOpacity={0.7}
            >
              <Text style={styles.backBtnText}>← Back to Recovery Code</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Google Play Compliant Privacy Policy Link */}
      <View style={styles.privacyFooter}>
        <Text style={styles.privacyFooterText}>
          By continuing, you agree to ProfileGO&apos;s{' '}
          <Text
            style={styles.privacyLink}
            onPress={() => Linking.openURL('https://myprofile-official-web.vercel.app/privacy')}
          >
            Privacy Policy & Data Safety
          </Text>
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  contentContainer: {
    padding: 20,
    paddingTop: 16,
    paddingBottom: 100,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    marginBottom: 10,
    gap: 6,
  },
  heroBadgeIcon: {
    color: '#10b981',
    fontSize: 12,
  },
  heroBadgeText: {
    color: '#10b981',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#ffffff',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    paddingHorizontal: 12,
  },
  authCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  modeToggleRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(2, 6, 23, 0.8)',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  modeToggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  modeToggleBtnActive: {
    backgroundColor: COLORS.primary,
  },
  modeToggleText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#94a3b8',
  },
  modeToggleTextActive: {
    color: '#020617',
  },
  signinMethodRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(2, 6, 23, 0.7)',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 4,
  },
  signinMethodBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signinMethodBtnActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  signinMethodText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94a3b8',
  },
  signinMethodTextActive: {
    color: '#34d399',
  },
  helperText: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 4,
  },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    paddingHorizontal: 0,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  stepItemActive: {},
  stepBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeActive: {
    backgroundColor: COLORS.primary,
  },
  stepBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
  },
  stepBadgeTextActive: {
    color: '#020617',
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748b',
  },
  stepLabelActive: {
    color: '#ffffff',
  },
  stepLine: {
    flex: 1,
    minWidth: 6,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginHorizontal: 4,
  },
  stepLineActive: {
    backgroundColor: COLORS.primary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
    gap: 8,
  },
  errorBannerIcon: {
    fontSize: 14,
  },
  errorBannerText: {
    color: '#f87171',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    lineHeight: 16,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
    gap: 8,
  },
  successBannerIcon: {
    color: '#34d399',
    fontSize: 14,
    fontWeight: '900',
  },
  successBannerText: {
    color: '#34d399',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    lineHeight: 16,
  },
  formContainer: {
    gap: 14,
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 0.8,
  },
  forgotPasswordLink: {
    fontSize: 11,
    fontWeight: '700',
    color: '#34d399',
  },
  standardInputWrapper: {
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  standardInput: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  passwordInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  eyeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  eyeIcon: {
    fontSize: 14,
  },
  bioInputWrapper: {
    borderRadius: 14,
  },
  bioInput: {
    minHeight: 56,
    textAlignVertical: 'top',
  },
  categoryChipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  categoryChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  categoryChipSelected: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: '#34d399',
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94a3b8',
  },
  categoryChipTextSelected: {
    color: '#34d399',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  checkboxBox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  checkboxBoxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkboxCheck: {
    color: '#020617',
    fontSize: 11,
    fontWeight: '900',
  },
  checkboxLabel: {
    fontSize: 11,
    color: '#94a3b8',
    flex: 1,
    lineHeight: 15,
  },
  emailPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  confirmSubText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 0.5,
  },
  confirmEmailText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
    marginTop: 2,
  },
  editBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  editBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#34d399',
  },
  otpInputWrapper: {
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#10b981',
    alignItems: 'center',
    paddingVertical: 6,
  },
  otpInput: {
    fontSize: 24,
    letterSpacing: 8,
    color: '#34d399',
    fontWeight: '900',
    textAlign: 'center',
    width: '100%',
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
  },
  submitBtnDisabled: {
    opacity: 0.4,
  },
  submitBtnText: {
    color: '#020617',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: -0.2,
  },
  switchModeRow: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  switchModeText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  switchModeHighlight: {
    color: '#34d399',
    fontWeight: '800',
  },
  backBtn: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  backBtnText: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '700',
  },
  // Signed-in Active Card
  signedInCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  signedInAvatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 2,
    borderColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  signedInCheckIcon: {
    fontSize: 28,
    color: '#10b981',
    fontWeight: '900',
  },
  signedInTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 4,
  },
  signedInSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 20,
  },
  sessionDetailsBox: {
    width: '100%',
    backgroundColor: 'rgba(2, 6, 23, 0.7)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 20,
    gap: 10,
  },
  sessionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 0.8,
  },
  sessionValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  sessionDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  sessionStatusText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#34d399',
    letterSpacing: 0.5,
  },
  primaryActionBtn: {
    width: '100%',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryActionText: {
    color: '#020617',
    fontWeight: '900',
    fontSize: 14,
  },
  adminDashboardBtn: {
    backgroundColor: 'rgba(250, 204, 21, 0.15)',
    borderWidth: 1.5,
    borderColor: '#facc15',
  },
  adminDashboardBtnText: {
    color: '#facc15',
    fontWeight: '900',
    fontSize: 14,
  },
  logoutBtn: {
    paddingVertical: 10,
  },
  logoutText: {
    color: '#f87171',
    fontSize: 13,
    fontWeight: '700',
  },
  privacyFooter: {
    marginTop: 20,
    marginBottom: 10,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  privacyFooterText: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 16,
  },
  privacyLink: {
    color: '#10b981',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  settingsHeader: {
    marginBottom: 16,
  },
  settingsTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.5,
  },
  settingsSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 4,
  },
  settingsSection: {
    marginTop: 18,
  },
  settingsSectionLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
  },
  settingsCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  settingsProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  settingsAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsAvatarText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#34d399',
  },
  settingsProfileName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
  },
  settingsProfileMeta: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
  },
  settingsBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  settingsRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  settingsRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingsRowIcon: {
    fontSize: 18,
  },
  settingsRowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#f1f5f9',
  },
  settingsRowSub: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  settingsChevron: {
    fontSize: 15,
    fontWeight: '800',
    color: '#34d399',
    marginLeft: 8,
  },
  settingsToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  savedPreviewBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    gap: 10,
  },
  savedEmptyText: {
    fontSize: 12,
    color: '#94a3b8',
    lineHeight: 17,
  },
  savedItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(2, 6, 23, 0.65)',
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  savedThumb: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#0f172a',
  },
  savedThumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedItemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#f8fafc',
  },
  savedItemMeta: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  openSavedVaultBtn: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 4,
  },
  openSavedVaultText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#34d399',
  },
  settingsLogoutBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  settingsSubTabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 4,
    gap: 4,
  },
  settingsSubTabBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsSubTabBtnActive: {
    backgroundColor: '#1e293b',
  },
  settingsSubTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94a3b8',
  },
  settingsSubTabTextActive: {
    color: '#ffffff',
    fontWeight: '900',
  },
  themeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  themeActiveBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  themeActiveBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#34d399',
  },
  themeSelectorRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeOptionCard: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(2, 6, 23, 0.6)',
  },
  themeOptionCardActiveDark: {
    borderColor: '#10b981',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  themeOptionCardActiveLight: {
    borderColor: '#f59e0b',
    backgroundColor: '#fffbeb',
  },
  themeOptionEmoji: {
    fontSize: 22,
    marginBottom: 6,
  },
  themeOptionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  themeOptionStatus: {
    fontSize: 10.5,
    color: '#94a3b8',
    marginTop: 3,
  },
  secondaryOutlineBtn: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
  },
  secondaryOutlineBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#e2e8f0',
  },
  deactivateCard: {
    borderColor: 'rgba(239, 68, 68, 0.35)',
    backgroundColor: 'rgba(127, 29, 29, 0.14)',
  },
  deactivateHeading: {
    fontSize: 15,
    fontWeight: '900',
    color: '#fca5a5',
    marginBottom: 6,
  },
  deactivateBody: {
    fontSize: 12,
    lineHeight: 18,
    color: '#cbd5e1',
    marginBottom: 14,
  },
  deactivateAckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(2, 6, 23, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  deactivateAckText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#e2e8f0',
    lineHeight: 16,
  },
  deactivateTriggerBtn: {
    backgroundColor: '#dc2626',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  deactivateTriggerBtnDisabled: {
    opacity: 0.4,
  },
  deactivateTriggerText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  finalConfirmBox: {
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    borderRadius: 14,
    padding: 12,
  },
  finalConfirmTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#fca5a5',
    marginBottom: 10,
    textAlign: 'center',
  },
  finalConfirmActions: {
    flexDirection: 'row',
    gap: 8,
  },
  finalCancelBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  finalCancelText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#e2e8f0',
  },
  finalConfirmBtn: {
    flex: 1,
    backgroundColor: '#dc2626',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  finalConfirmBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#ffffff',
  },
  walletSettingsCard: {
    borderColor: 'rgba(245, 158, 11, 0.35)',
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
  },
  walletSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  walletBalanceLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#fbbf24',
    letterSpacing: 0.9,
  },
  walletBalanceValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#ffffff',
    marginTop: 2,
  },
  walletStatsPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  walletStatsText: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '800',
  },
  walletHelperText: {
    fontSize: 11.5,
    color: '#94a3b8',
    lineHeight: 16,
    marginBottom: 10,
  },
  referralCodeDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(2, 6, 23, 0.65)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  referralCodeLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
  },
  referralCodeValue: {
    fontSize: 14,
    fontWeight: '900',
    color: '#fbbf24',
    letterSpacing: 1.4,
  },
  walletActionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  walletShareBtn: {
    flex: 1,
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletShareBtnText: {
    color: '#020617',
    fontSize: 12,
    fontWeight: '900',
  },
  walletHistoryBtn: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletHistoryBtnText: {
    color: '#fbbf24',
    fontSize: 12,
    fontWeight: '900',
  },
  welcomeCoinsTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#fbbf24',
  },
  referralValidText: {
    fontSize: 11,
    color: '#34d399',
    fontWeight: '700',
    marginTop: 4,
  },
  referralInvalidText: {
    fontSize: 11,
    color: '#fbbf24',
    fontWeight: '600',
    marginTop: 4,
  },
});
