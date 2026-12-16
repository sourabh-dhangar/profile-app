import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../theme';
import {
  registerRequestOtpApi,
  registerValidateOtpApi,
  registerVerifyApi,
  fetchStarterPreviewApi,
  validateReferralCodeApi,
} from '../services/api';

const GOALS = [
  { id: 'Salon & Beauty', label: 'Salon', icon: 'cut-outline', profileType: 'SmallBusiness' },
  { id: 'Doctor & Clinic', label: 'Clinic', icon: 'medkit-outline', profileType: 'Professional' },
  { id: 'Restaurant & Food', label: 'Cafe / Food', icon: 'restaurant-outline', profileType: 'SmallBusiness' },
  { id: 'Retail & Commerce', label: 'Shop / Store', icon: 'bag-handle-outline', profileType: 'StoreOwner' },
  { id: 'Fitness & Health', label: 'Fitness', icon: 'barbell-outline', profileType: 'ServiceProvider' },
  { id: 'IT & Software', label: 'Tech / Pro', icon: 'laptop-outline', profileType: 'Freelancer' },
  { id: 'Content Creator & Artist', label: 'Creator', icon: 'color-palette-outline', profileType: 'Creator' },
  { id: 'Education & Coaching', label: 'Coaching', icon: 'school-outline', profileType: 'Teacher' },
  { id: 'Real Estate', label: 'Real Estate', icon: 'business-outline', profileType: 'Businessman' },
  { id: 'Professional Services', label: 'Services', icon: 'briefcase-outline', profileType: 'Professional' },
];

const THEMES = [
  { id: 'default', label: 'Emerald', color: '#10b981' },
  { id: 'clean-light', label: 'Light', color: '#f8fafc' },
  { id: 'minimalist-luxe', label: 'Gold', color: '#f59e0b' },
  { id: 'cyberpunk-emerald', label: 'Cyan', color: '#06b6d4' },
  { id: 'sunset-gradient', label: 'Rose', color: '#f43f5e' },
  { id: 'dark-neon', label: 'Violet', color: '#d946ef' },
];

export function WebsiteLaunchWizard({
  initialReferralCode = '',
  onSuccess,
  onSwitchToSignIn,
  onShowToast,
}) {
  const { isLight, colors } = useAppTheme();
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState(GOALS[0]);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [preferredUsername, setPreferredUsername] = useState('');
  const [theme, setTheme] = useState('default');
  const [starterPreview, setStarterPreview] = useState(null);

  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mobile, setMobile] = useState('');
  const [referralCode, setReferralCode] = useState(initialReferralCode || '');
  const [referralPreview, setReferralPreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (initialReferralCode) setReferralCode(initialReferralCode);
  }, [initialReferralCode]);

  useEffect(() => {
    const clean = String(referralCode || '').trim().toUpperCase();
    if (clean.length < 5) {
      setReferralPreview(null);
      return;
    }
    validateReferralCodeApi(clean)
      .then((res) => {
        if (res?.success && res.data?.valid) {
          setReferralPreview(res.data);
        } else {
          setReferralPreview(null);
        }
      })
      .catch(() => setReferralPreview(null));
  }, [referralCode]);

  const refreshStarterPreview = async (customSlug = '') => {
    try {
      const res = await fetchStarterPreviewApi({
        name: name.trim(),
        category: goal.id,
        profileType: goal.profileType,
        city: city.trim(),
        preferredUsername: customSlug || preferredUsername || name.trim(),
      });
      if (res?.success && res.data) {
        setStarterPreview(res.data.starter);
        setPreferredUsername(res.data.suggestedUsername);
        if (!customSlug && res.data.starter?.theme) {
          setTheme(res.data.starter.theme);
        }
      }
    } catch {
      // Safe fallback
    }
  };

  const handleStep1 = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!name.trim()) {
      setErrorMsg('Please enter your name or business name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      const [otpRes] = await Promise.all([
        registerRequestOtpApi(email.trim().toLowerCase(), name.trim()),
        refreshStarterPreview(),
      ]);
      if (otpRes?.success) {
        setStep(2);
        setSuccessMsg(`6-digit code sent to ${email.trim()}.`);
      } else {
        setErrorMsg(otpRes?.message || 'Could not send verification code.');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStep2 = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!otp.trim() || otp.trim().length < 4) {
      setErrorMsg('Enter the 6-digit verification code sent to your email.');
      return;
    }
    setLoading(true);
    try {
      const res = await registerValidateOtpApi(email.trim().toLowerCase(), otp.trim());
      if (res?.success) {
        setStep(3);
        setSuccessMsg('Email verified! Add your phone & password to publish.');
      } else {
        setErrorMsg(res?.message || 'Invalid verification code.');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Could not verify code.');
    } finally {
      setLoading(false);
    }
  };

  const handleStep3 = async () => {
    setErrorMsg('');
    const digitsOnly = (mobile || '').replace(/\D/g, '');
    if (digitsOnly.length !== 10) {
      setErrorMsg('Enter a valid 10-digit mobile / WhatsApp number.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await registerVerifyApi({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        password,
        mobile: digitsOnly.slice(-10),
        countryCode: '+91',
        name: name.trim(),
        businessName: name.trim(),
        city: city.trim() || 'India',
        profileType: goal.profileType,
        category: goal.id,
        preferredUsername: preferredUsername.trim(),
        theme,
        heroHeadline: starterPreview?.heroHeadline || `${name.trim()} — Official Website`,
        tagline: starterPreview?.tagline || `${goal.label} • Free Lifetime Website`,
        bio: starterPreview?.bio || '',
        referralCode: referralCode.trim().toUpperCase(),
      });
      if (res?.success && res.data) {
        onShowToast?.('Your free lifetime website is live!', 'success');
        onSuccess?.(res.data);
      } else {
        setErrorMsg(res?.message || 'Could not publish website.');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Network error while publishing.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.wrap}>
      {/* Stepper */}
      <View style={styles.stepRow}>
        {[
          { num: 1, label: '1. Business' },
          { num: 2, label: '2. Free Link' },
          { num: 3, label: '3. Go Live' },
        ].map((s, idx) => (
          <React.Fragment key={s.num}>
            <View style={styles.stepChip}>
              <View style={[styles.stepDot, step >= s.num && styles.stepDotActive]}>
                <Text style={[styles.stepDotText, step >= s.num && { color: '#020617' }]}>
                  {step > s.num ? '✓' : s.num}
                </Text>
              </View>
              <Text style={[styles.stepText, step >= s.num && { color: '#10b981' }]}>
                {s.label}
              </Text>
            </View>
            {idx < 2 && <View style={[styles.stepLine, step > idx + 1 && { backgroundColor: '#10b981' }]} />}
          </React.Fragment>
        ))}
      </View>

      {Boolean(errorMsg) && (
        <View style={styles.errBox}>
          <Ionicons name="alert-circle" size={16} color="#fb7185" />
          <Text style={styles.errText}>{errorMsg}</Text>
        </View>
      )}
      {Boolean(successMsg) && (
        <View style={styles.okBox}>
          <Ionicons name="checkmark-circle" size={16} color="#34d399" />
          <Text style={styles.okText}>{successMsg}</Text>
        </View>
      )}

      {step === 1 && (
        <View style={styles.formBody}>
          <Text style={[styles.label, isLight && { color: colors.textSecondary }]}>WHAT ARE YOU BUILDING FOR?</Text>
          <View style={styles.goalGrid}>
            {GOALS.map((g) => {
              const active = goal.id === g.id;
              return (
                <TouchableOpacity
                  key={g.id}
                  style={[
                    styles.goalChip,
                    isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' },
                    active && styles.goalChipActive,
                  ]}
                  onPress={() => setGoal(g)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={g.icon}
                    size={15}
                    color={active ? '#10b981' : (isLight ? '#475569' : '#94a3b8')}
                  />
                  <Text style={[styles.goalText, isLight && { color: colors.text }, active && { color: '#10b981' }]}>
                    {g.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, isLight && { color: colors.textSecondary }]}>YOUR NAME OR BUSINESS NAME</Text>
          <TextInput
            style={[styles.input, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
            placeholder="e.g. Velvet Hair Studio or Rahul Sharma"
            placeholderTextColor="#64748b"
            value={name}
            onChangeText={setName}
          />

          <Text style={[styles.label, isLight && { color: colors.textSecondary }]}>CITY</Text>
          <TextInput
            style={[styles.input, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
            placeholder="e.g. Bengaluru"
            placeholderTextColor="#64748b"
            value={city}
            onChangeText={setCity}
          />

          <Text style={[styles.label, isLight && { color: colors.textSecondary }]}>EMAIL ADDRESS</Text>
          <TextInput
            style={[styles.input, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
            placeholder="you@email.com"
            placeholderTextColor="#64748b"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={[styles.label, isLight && { color: colors.textSecondary }]}>REFERRAL CODE (OPTIONAL • +25 COINS)</Text>
          <TextInput
            style={[styles.input, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
            placeholder="e.g. RAHUL25"
            placeholderTextColor="#64748b"
            value={referralCode}
            onChangeText={(t) => setReferralCode(t.toUpperCase())}
            autoCapitalize="characters"
          />
          {referralPreview && (
            <Text style={styles.refOk}>✓ Referred by {referralPreview.referrerName}</Text>
          )}

          <TouchableOpacity
            style={[styles.primaryBtn, loading && { opacity: 0.65 }]}
            onPress={handleStep1}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#020617" />
            ) : (
              <Text style={styles.primaryBtnText}>Build My Free Website →</Text>
            )}
          </TouchableOpacity>

          {onSwitchToSignIn && (
            <TouchableOpacity style={styles.linkRow} onPress={onSwitchToSignIn}>
              <Text style={[styles.linkText, isLight && { color: colors.textSecondary }]}>
                Already have a website? <Text style={{ color: '#10b981', fontWeight: '800' }}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {step === 2 && (
        <View style={styles.formBody}>
          <View style={[styles.previewCard, isLight && { backgroundColor: '#f8fafc', borderColor: '#a7f3d0' }]}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTag}>FREE LIFETIME WEBSITE PREVIEW</Text>
              <Text style={styles.freeBadge}>₹0 FOREVER</Text>
            </View>
            <Text style={[styles.previewTitle, isLight && { color: colors.text }]}>
              {starterPreview?.heroHeadline || `${name} — Official Website`}
            </Text>
            <Text style={[styles.previewBio, isLight && { color: colors.textSecondary }]} numberOfLines={2}>
              {starterPreview?.bio || `Ready-to-share website for ${name}.`}
            </Text>

            <Text style={[styles.label, { marginTop: 8 }]}>YOUR FREE WEBSITE HANDLE</Text>
            <View style={styles.slugRow}>
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }, isLight && { backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: colors.text }]}
                value={preferredUsername}
                onChangeText={(t) => setPreferredUsername(t.toLowerCase().replace(/[^a-z0-9._-]/g, ''))}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.checkBtn}
                onPress={() => refreshStarterPreview(preferredUsername)}
              >
                <Text style={styles.checkBtnText}>Check</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.label, { marginTop: 8 }]}>PICK A LOOK</Text>
            <View style={styles.themeDotsRow}>
              {THEMES.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.themeChip, theme === t.id && styles.themeChipActive]}
                  onPress={() => setTheme(t.id)}
                >
                  <View style={[styles.themeDot, { backgroundColor: t.color }]} />
                  <Text style={[styles.themeChipText, isLight && { color: colors.text }]}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Text style={[styles.label, isLight && { color: colors.textSecondary }]}>6-DIGIT EMAIL VERIFICATION CODE</Text>
          <TextInput
            style={[styles.otpInput, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
            placeholder="123456"
            placeholderTextColor="#64748b"
            keyboardType="number-pad"
            maxLength={6}
            value={otp}
            onChangeText={(t) => setOtp(t.replace(/\D/g, ''))}
          />

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep(1)}>
              <Text style={styles.backBtnText}>← Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.primaryBtn, { flex: 1 }, loading && { opacity: 0.65 }]}
              onPress={handleStep2}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#020617" />
              ) : (
                <Text style={styles.primaryBtnText}>Verify &amp; Continue →</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {step === 3 && (
        <View style={styles.formBody}>
          <Text style={[styles.label, isLight && { color: colors.textSecondary }]}>WHATSAPP / MOBILE NUMBER (10 DIGITS)</Text>
          <TextInput
            style={[styles.input, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
            placeholder="9876543210"
            placeholderTextColor="#64748b"
            keyboardType="phone-pad"
            maxLength={10}
            value={mobile}
            onChangeText={(t) => setMobile(t.replace(/\D/g, ''))}
          />

          <Text style={[styles.label, isLight && { color: colors.textSecondary }]}>CREATE PASSWORD (MIN 6 CHARS)</Text>
          <View style={styles.passRow}>
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0 }, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
              placeholder="Password"
              placeholderTextColor="#64748b"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword((s) => !s)}>
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color="#94a3b8" />
            </TouchableOpacity>
          </View>

          <Text style={[styles.label, { marginTop: 8 }, isLight && { color: colors.textSecondary }]}>CONFIRM PASSWORD</Text>
          <TextInput
            style={[styles.input, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
            placeholder="Re-enter password"
            placeholderTextColor="#64748b"
            secureTextEntry={!showPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep(2)}>
              <Text style={styles.backBtnText}>← Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.primaryBtn, { flex: 1 }, loading && { opacity: 0.65 }]}
              onPress={handleStep3}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#020617" />
              ) : (
                <Text style={styles.primaryBtnText}>Publish Free Website 🚀</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

export default function WebsiteLaunchWizardModal({
  visible,
  onClose,
  initialReferralCode = '',
  onSuccess,
  onShowToast,
}) {
  const { isLight, colors } = useAppTheme();
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalSheet, isLight && { backgroundColor: '#ffffff' }]}>
          <View style={styles.modalTop}>
            <Text style={[styles.modalTitle, isLight && { color: colors.text }]}>
              Launch Free Lifetime Website
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.modalClose}>
              <Ionicons name="close" size={20} color={isLight ? '#0f172a' : '#e2e8f0'} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <WebsiteLaunchWizard
              initialReferralCode={initialReferralCode}
              onSuccess={(data) => {
                onClose?.();
                onSuccess?.(data);
              }}
              onShowToast={onShowToast}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  stepRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  stepChip: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  stepDotText: { fontSize: 11, fontWeight: '800', color: '#94a3b8' },
  stepText: { fontSize: 12, fontWeight: '700', color: '#64748b' },
  stepLine: { flex: 1, height: 2, backgroundColor: '#1e293b', marginHorizontal: 6 },
  errBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(244, 63, 94, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.35)',
  },
  errText: { flex: 1, fontSize: 12, color: '#fda4af', fontWeight: '600' },
  okBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  okText: { flex: 1, fontSize: 12, color: '#6ee7b7', fontWeight: '600' },
  formBody: { gap: 8 },
  label: { fontSize: 11, fontWeight: '800', color: '#94a3b8', letterSpacing: 0.5 },
  goalGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  goalChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  goalChipActive: { borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.14)' },
  goalText: { fontSize: 12, fontWeight: '700', color: '#e2e8f0' },
  input: {
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    color: '#ffffff',
    fontSize: 14,
    marginBottom: 4,
  },
  otpInput: {
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingVertical: 12,
    color: '#10b981',
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 6,
  },
  refOk: { fontSize: 12, color: '#34d399', fontWeight: '700', marginBottom: 4 },
  primaryBtn: {
    backgroundColor: '#10b981',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryBtnText: { color: '#020617', fontSize: 14, fontWeight: '900' },
  linkRow: { alignItems: 'center', paddingVertical: 8 },
  linkText: { fontSize: 13, color: '#94a3b8' },
  previewCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    gap: 6,
  },
  previewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  previewTag: { fontSize: 11, fontWeight: '800', color: '#34d399' },
  freeBadge: {
    fontSize: 11,
    fontWeight: '900',
    color: '#020617',
    backgroundColor: '#10b981',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  previewTitle: { fontSize: 15, fontWeight: '800', color: '#ffffff' },
  previewBio: { fontSize: 12, color: '#cbd5e1', lineHeight: 17 },
  slugRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#1e293b',
  },
  checkBtnText: { fontSize: 12, fontWeight: '800', color: '#e2e8f0' },
  themeDotsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  themeChipActive: { borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.14)' },
  themeDot: { width: 10, height: 10, borderRadius: 5 },
  themeChipText: { fontSize: 12, fontWeight: '700', color: '#e2e8f0' },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  backBtn: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#1e293b',
  },
  backBtnText: { color: '#e2e8f0', fontSize: 13, fontWeight: '700' },
  passRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn: { padding: 10, borderRadius: 12, backgroundColor: '#1e293b' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.85)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#0f172a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    maxHeight: '90%',
  },
  modalTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  modalTitle: { fontSize: 17, fontWeight: '900', color: '#ffffff' },
  modalClose: { padding: 6 },
});
