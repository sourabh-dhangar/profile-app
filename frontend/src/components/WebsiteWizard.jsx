import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Globe,
  Mail,
  Lock,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  Gift,
  Palette,
} from 'lucide-react';
import api from '../api/client';

const BUSINESS_GOALS = [
  { id: 'Salon & Beauty', label: 'Salon & Beauty', icon: '💇', profileType: 'SmallBusiness' },
  { id: 'Doctor & Clinic', label: 'Doctor & Clinic', icon: '🩺', profileType: 'Professional' },
  { id: 'Restaurant & Food', label: 'Cafe & Food', icon: '🍽️', profileType: 'SmallBusiness' },
  { id: 'Retail & Commerce', label: 'Shop & Store', icon: '🛍️', profileType: 'StoreOwner' },
  { id: 'Fitness & Health', label: 'Gym & Fitness', icon: '🏋️', profileType: 'ServiceProvider' },
  { id: 'IT & Software', label: 'Tech & Freelance', icon: '💻', profileType: 'Freelancer' },
  { id: 'Content Creator & Artist', label: 'Creator & Artist', icon: '🎨', profileType: 'Creator' },
  { id: 'Education & Coaching', label: 'Coaching & Tutor', icon: '🎓', profileType: 'Teacher' },
  { id: 'Real Estate', label: 'Real Estate', icon: '🏢', profileType: 'Businessman' },
  { id: 'Professional Services', label: 'Consultant / Pro', icon: '⚖️', profileType: 'Professional' },
];

const THEME_SWATCHES = [
  { id: 'default', label: 'Emerald Dark', dot: 'bg-emerald-500' },
  { id: 'clean-light', label: 'Clean Light', dot: 'bg-white border border-slate-300' },
  { id: 'minimalist-luxe', label: 'Gold Luxe', dot: 'bg-amber-400' },
  { id: 'cyberpunk-emerald', label: 'Ocean Cyan', dot: 'bg-cyan-400' },
  { id: 'sunset-gradient', label: 'Rose Studio', dot: 'bg-rose-500' },
  { id: 'dark-neon', label: 'Violet Neon', dot: 'bg-fuchsia-500' },
];

const WebsiteWizard = ({
  initialReferralCode = '',
  onSuccess,
  onSwitchToSignIn,
}) => {
  const [step, setStep] = useState(1); // 1: Type & Name, 2: Free Link & Verify Email, 3: Password & WhatsApp
  const [goal, setGoal] = useState(BUSINESS_GOALS[0]);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [preferredUsername, setPreferredUsername] = useState('');
  const [theme, setTheme] = useState('default');
  const [starterPreview, setStarterPreview] = useState(null);
  const [checkingSlug, setCheckingSlug] = useState(false);

  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mobile, setMobile] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [referralCode, setReferralCode] = useState(initialReferralCode || '');
  const [referralInfo, setReferralInfo] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (initialReferralCode) {
      setReferralCode(initialReferralCode);
    }
  }, [initialReferralCode]);

  useEffect(() => {
    const clean = String(referralCode || '').trim().toUpperCase();
    if (clean.length < 5) {
      setReferralInfo(null);
      return;
    }
    api
      .get(`/coins/referral/${encodeURIComponent(clean)}`)
      .then((res) => {
        if (res.data?.success && res.data.data?.valid) {
          setReferralInfo(res.data.data);
        } else {
          setReferralInfo(null);
        }
      })
      .catch(() => setReferralInfo(null));
  }, [referralCode]);

  const fetchStarterPreview = async (targetSlug = '') => {
    setCheckingSlug(true);
    try {
      const res = await api.post('/ai/starter-preview', {
        name: name.trim(),
        category: goal.id,
        profileType: goal.profileType,
        city: city.trim(),
        preferredUsername: targetSlug || preferredUsername || name.trim(),
      });
      if (res.data?.success && res.data.data) {
        setStarterPreview(res.data.data.starter);
        if (!targetSlug) {
          setPreferredUsername(res.data.data.suggestedUsername);
          if (res.data.data.starter?.theme) {
            setTheme(res.data.data.starter.theme);
          }
        } else {
          setPreferredUsername(res.data.data.suggestedUsername);
        }
      }
    } catch {
      // Fallback safely if preview endpoint is unreachable
    } finally {
      setCheckingSlug(false);
    }
  };

  // Step 1 -> Request OTP & build live website preview
  const handleStep1Next = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!name.trim()) {
      setError('Please enter your business or display name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const [otpRes] = await Promise.all([
        api.post('/auth/register/request-otp', {
          email: email.trim().toLowerCase(),
          name: name.trim(),
        }),
        fetchStarterPreview(),
      ]);

      if (otpRes.data?.success) {
        setStep(2);
        setSuccessMsg(`6-digit code sent to ${email.trim()}. Enter it below to unlock your free website!`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not start registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register/request-otp', {
        email: email.trim().toLowerCase(),
        name: name.trim(),
      });
      if (res.data?.success) {
        setSuccessMsg('Fresh verification code sent to your email.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not resend code.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2 -> Validate OTP
  const handleStep2Next = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!otp.trim() || otp.trim().length < 4) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register/validate-otp', {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });
      if (res.data?.success) {
        setStep(3);
        setSuccessMsg('Email verified! Set a password and phone number to launch your live site.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid verification code. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 3 -> Complete Registration with Starter Website Kit
  const handleStep3Submit = async (e) => {
    e.preventDefault();
    setError('');

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const digitsOnly = (mobile || '').replace(/\D/g, '');
    if (digitsOnly.length !== 10) {
      setError('Please enter your 10-digit WhatsApp / mobile number.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register/verify', {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        password,
        mobile: digitsOnly.slice(-10),
        countryCode: countryCode.trim() || '+91',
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

      if (res.data?.success && res.data?.data) {
        onSuccess?.(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not publish website. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const liveDomainHost = typeof window !== 'undefined' ? window.location.origin : 'https://profilego.app';

  return (
    <div className="space-y-5">
      {/* 3-Step Compact Progress Header */}
      <div className="flex items-center justify-between gap-2 px-1">
        {[
          { num: 1, label: '1. Business' },
          { num: 2, label: '2. Free Link' },
          { num: 3, label: '3. Go Live' },
        ].map((s, idx) => (
          <React.Fragment key={s.num}>
            <div className="flex items-center gap-1.5">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step > s.num
                    ? 'bg-emerald-500 text-slate-950'
                    : step === s.num
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500'
                    : 'bg-slate-800 text-slate-500 border border-slate-700'
                }`}
              >
                {step > s.num ? <CheckCircle2 className="w-3.5 h-3.5" /> : s.num}
              </div>
              <span className={`text-xs font-semibold ${step >= s.num ? 'text-emerald-300' : 'text-slate-500'}`}>
                {s.label}
              </span>
            </div>
            {idx < 2 && (
              <div className={`flex-1 h-[2px] ${step > idx + 1 ? 'bg-emerald-500' : 'bg-slate-800'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-start gap-2">
          <span className="font-bold">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* STEP 1: Pick Trade + Name + Email */}
      {step === 1 && (
        <form onSubmit={handleStep1Next} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-200">
              What are you building a website for?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {BUSINESS_GOALS.map((g) => {
                const selected = goal.id === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoal(g)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                      selected
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 shadow-sm'
                        : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-base">{g.icon}</span>
                    <span className="truncate">{g.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-200">
              Your Name or Business Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Velvet Hair Studio or Rahul Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-200">City</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="e.g. Bengaluru"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-200">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="email"
                  required
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Optional Referral Code */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-400 flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-amber-400" />
              <span>Referral Code (optional — get +25 bonus coins)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. RAHUL25"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900/70 border border-slate-800 text-amber-300 font-mono text-xs focus:outline-none focus:border-amber-500"
            />
            {referralInfo && (
              <p className="text-xs text-emerald-400 font-semibold">
                ✓ Referred by {referralInfo.referrerName}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-60 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Building Preview...' : 'Build My Free Website →'}</span>
          </button>

          <p className="text-center text-xs text-slate-400">
            Already have a website?{' '}
            <button
              type="button"
              onClick={onSwitchToSignIn}
              className="text-emerald-400 hover:underline font-bold"
            >
              Sign In
            </button>
          </p>
        </form>
      )}

      {/* STEP 2: Claim Free Link + Pick Theme + Verify Email OTP */}
      {step === 2 && (
        <form onSubmit={handleStep2Next} className="space-y-4">
          {/* Live Starter Card Preview */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/35 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>Your Free Website Preview</span>
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-bold">
                ₹0 Forever
              </span>
            </div>

            <div>
              <p className="text-sm font-black text-white">
                {starterPreview?.heroHeadline || `${name} — Official Website`}
              </p>
              <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                {starterPreview?.bio || `Free lifetime website for ${name}.`}
              </p>
            </div>

            {/* Editable Free Link */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Your Free Website Address
              </label>
              <div className="flex items-center gap-1.5">
                <div className="flex-1 flex items-center bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs">
                  <span className="text-slate-500 truncate max-w-[125px]">{liveDomainHost}/p/</span>
                  <input
                    type="text"
                    value={preferredUsername}
                    onChange={(e) => setPreferredUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ''))}
                    className="flex-1 bg-transparent text-emerald-300 font-mono font-bold focus:outline-none min-w-0"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => fetchStarterPreview(preferredUsername)}
                  disabled={checkingSlug}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 shrink-0"
                >
                  {checkingSlug ? '...' : 'Check'}
                </button>
              </div>
            </div>

            {/* Theme Swatches */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-emerald-400" />
                <span>Pick a Look</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {THEME_SWATCHES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                      theme === t.id
                        ? 'border-emerald-400 bg-emerald-500/15 text-white'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className={`w-3 h-3 rounded-full ${t.dot}`} />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 6-Digit Email OTP */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
                <span>Enter 6-Digit Email Code</span>
              </label>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={loading}
                className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Resend</span>
              </button>
            </div>
            <input
              type="text"
              required
              maxLength={6}
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-center font-mono text-lg tracking-[0.4em] focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep(1);
              }}
              className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <span>{loading ? 'Verifying...' : 'Verify & Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: Password + WhatsApp / Mobile -> Publish Free Website */}
      {step === 3 && (
        <form onSubmit={handleStep3Submit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-200">
              WhatsApp / Mobile Number (for direct client leads)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-16 px-2.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-center text-sm font-bold"
              />
              <div className="relative flex-1">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
            <p className="text-xs text-slate-400">
              Stays private unless you choose to show Call / WhatsApp buttons on your site.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-200">Create Password (min 6 chars)</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Choose a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-200">Confirm Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Publishing Website...' : 'Publish My Free Lifetime Website 🚀'}</span>
          </button>
        </form>
      )}
    </div>
  );
};

export default WebsiteWizard;
