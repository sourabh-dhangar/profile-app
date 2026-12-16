import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  Sparkles,
  ArrowLeft,
  RefreshCw,
  Phone,
  MapPin,
  FileText,
  Gift,
} from 'lucide-react';

const PROFILE_TYPES = [
  'Creator',
  'Professional',
  'Freelancer',
  'Engineer',
  'Designer',
  'Student',
  'SmallBusiness',
  'ServiceProvider',
  'Businessman',
];

const LoginPage = () => {
  const { referralCode: paramReferralCode } = useParams();
  const [searchParams] = useSearchParams();
  const initialRef = (paramReferralCode || searchParams.get('ref') || '').trim().toUpperCase();

  // Mode: 'signin' | 'register' | 'forgot'
  const [mode, setMode] = useState(initialRef ? 'register' : 'signin');
  // Sign-in method: 'password' | 'otp'
  const [signinMethod, setSigninMethod] = useState('password');
  // Step for multi-step flows: 1 = email/details, 2 = OTP & password
  const [step, setStep] = useState(1);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('');
  const [name, setName] = useState('');
  const [profileType, setProfileType] = useState('Creator');
  const [otp, setOtp] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(true);
  const [referralCode, setReferralCode] = useState(initialRef);
  const [referralInfo, setReferralInfo] = useState(null);
  const [checkingReferral, setCheckingReferral] = useState(false);

  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const validateRefCode = async (code) => {
    const clean = String(code || '').trim().toUpperCase();
    if (clean.length < 5) {
      setReferralInfo(null);
      return;
    }
    setCheckingReferral(true);
    try {
      const res = await api.get(`/coins/referral/${encodeURIComponent(clean)}`);
      if (res.data?.success) {
        setReferralInfo(res.data.data);
      }
    } catch (e) {
      setReferralInfo(null);
    } finally {
      setCheckingReferral(false);
    }
  };

  useEffect(() => {
    if (initialRef) {
      setMode('register');
      setReferralCode(initialRef);
      validateRefCode(initialRef);
    }
  }, [initialRef]);

  const resetMessages = () => {
    setError('');
    setSuccessMsg('');
  };

  const switchMode = (newMode) => {
    resetMessages();
    setMode(newMode);
    setSigninMethod('password');
    setStep(1);
    setOtp('');
    setPassword('');
    setConfirmPassword('');
    setMobile('');
    setBio('');
    setCity('');
  };

  const switchSigninMethod = (method) => {
    resetMessages();
    setSigninMethod(method);
    setStep(1);
    setOtp('');
  };

  // 1. Direct Email + Password Sign In
  const handleSignIn = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!email || !password) {
      setError('Please provide both email address and password');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      });

      if (res.data.success) {
        const { token, user, profile } = res.data.data;
        login(token, user, profile);
        if (user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // 1.5. Sign In with OTP - Request Code
  const handleSignInRequestOtp = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/login/request-otp', {
        email: email.trim().toLowerCase(),
      });

      if (res.data.success) {
        setStep(2);
        setOtp('');
        setSuccessMsg(`Login code sent to ${email.trim()}. Please check your inbox.`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send login OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // 1.6. Sign In with OTP - Verify Code & Login
  const handleSignInVerifyOtp = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!otp.trim() || otp.trim().length < 4) {
      setError('Please enter the 6-digit login code');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/login/verify-otp', {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      if (res.data.success) {
        const { token, user, profile } = res.data.data;
        login(token, user, profile);
        if (user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP code.');
    } finally {
      setLoading(false);
    }
  };

  // 2. Request OTP for Registration
  const handleRegisterRequestOtp = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!name.trim()) {
      setError('Please enter your full name');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    if (!ageConfirmed) {
      setError('You must confirm age verification or guardian consent');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register/request-otp', {
        email: email.trim().toLowerCase(),
        name: name.trim(),
      });

      if (res.data.success) {
        setStep(2);
        setSuccessMsg(`Verification code sent to ${email.trim()}. Please enter the code below.`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // 2.5 Resend OTP code
  const handleResendOtp = async () => {
    resetMessages();
    setLoading(true);
    try {
      const res = await api.post('/auth/register/request-otp', {
        email: email.trim().toLowerCase(),
        name: name.trim(),
      });
      if (res.data.success) {
        setSuccessMsg('A new verification code has been sent to your email inbox.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // 3. Step 2: Verify OTP Only -> proceed to Set Password (Step 3)
  const handleVerifyOtpOnly = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!otp || otp.trim().length < 4) {
      setError('Please enter the 6-digit email verification code');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register/validate-otp', {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      if (res.data.success) {
        setStep(3);
        setSuccessMsg('Email OTP verified successfully! Now set your account password.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // 4. Step 3: Validate Password -> proceed to Compulsory Mobile & Profile Details (Step 4)
  const handleSetPasswordStep = (e) => {
    e.preventDefault();
    resetMessages();

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setStep(4);
    setSuccessMsg('Password confirmed! Now complete your contact number & profile details.');
  };

  // 5. Step 4: Validate Compulsory Mobile & Submit Complete Registration
  const handleCompleteRegistration = async (e) => {
    e.preventDefault();
    resetMessages();

    const cleanMobile = (mobile || '').replace(/\D/g, '');
    if (cleanMobile.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register/verify', {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        password,
        mobile: cleanMobile.slice(-10),
        countryCode: countryCode.trim() || '+91',
        name: name.trim(),
        profileType,
        bio: bio.trim(),
        city: city.trim(),
        referralCode: referralCode.trim().toUpperCase(),
      });

      if (res.data.success) {
        const { token, user, profile } = res.data.data;
        login(token, user, profile);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // 4. Request OTP for Forgot Password
  const handleForgotRequestOtp = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter your registered email address');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', {
        email: email.trim().toLowerCase(),
      });

      if (res.data.success) {
        setStep(2);
        setSuccessMsg(`Password reset code sent to ${email.trim()}. Please check your email inbox.`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request reset code. Please check the email.');
    } finally {
      setLoading(false);
    }
  };

  // 4b. Verify Recovery OTP Only for Forgot Password
  const handleForgotVerifyOtp = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!otp || otp.trim().length < 4) {
      setError('Please enter the 6-digit recovery code');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password/validate-otp', {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      if (res.data.success) {
        setStep(3);
        setSuccessMsg('Recovery code verified! You can now set your new password.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid recovery code. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  // 5. Reset Password with OTP (Step 3)
  const handleResetPassword = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!password || password.length < 6) {
      setError('New password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        newPassword: password,
      });

      if (res.data.success) {
        setMode('signin');
        setStep(1);
        setPassword('');
        setConfirmPassword('');
        setOtp('');
        setSuccessMsg('Password reset successfully! Please log in with your new password.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed. Invalid or expired code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md glass-panel p-8 sm:p-10 rounded-3xl shadow-2xl border border-slate-800">
        
        {/* Header Icon & Title */}
        <div className="text-center mb-6">
          <img
            src="/logo-full.png"
            alt="ProfileGO"
            className="w-16 h-16 rounded-2xl mx-auto mb-3 object-cover ring-2 ring-amber-400/50 shadow-xl shadow-amber-500/20"
          />

          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            {mode === 'signin' && 'Sign in to ProfileGO'}
            {mode === 'register' && (
              step === 1 ? 'Create Your Creator Profile' :
              step === 2 ? 'Verify Email Code (OTP)' :
              step === 3 ? 'Set Your Password' :
              'Compulsory Mobile & Profile'
            )}
            {mode === 'forgot' && (
              step === 1 ? 'Reset Your Password' :
              step === 2 ? 'Verify Recovery Code (OTP)' :
              'Set New Password'
            )}
          </h2>

          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {mode === 'signin' && 'Enter your email ID and password to access your dashboard'}
            {mode === 'register' && (
              step === 1 ? 'Get verified via email OTP and launch your digital identity' :
              step === 2 ? `Enter the 6-digit verification code sent to ${email}` :
              step === 3 ? 'Create a secure password to protect your account' :
              'Enter your compulsory mobile number and profile details'
            )}
            {mode === 'forgot' && (
              step === 1 ? 'Enter your registered email to receive a recovery code' :
              step === 2 ? `Enter the 6-digit recovery code sent to ${email}` :
              'Create a strong new password to protect your account'
            )}
          </p>
        </div>

        {/* 4-Step Registration Stepper */}
        {mode === 'register' && (
          <div className="flex items-center justify-between mb-6 px-1">
            {[
              { num: 1, label: 'Account' },
              { num: 2, label: 'OTP' },
              { num: 3, label: 'Password' },
              { num: 4, label: 'Details' },
            ].map((s, idx) => (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      step > s.num
                        ? 'bg-emerald-500 text-slate-950 font-black'
                        : step === s.num
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'bg-slate-800 text-slate-500 border border-slate-700'
                    }`}
                  >
                    {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                  </div>
                  <span
                    className={`text-[10px] mt-1 font-medium ${
                      step >= s.num ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < 3 && (
                  <div
                    className={`flex-1 h-[2px] mx-1.5 mb-3.5 transition-all ${
                      step > idx + 1 ? 'bg-emerald-500' : 'bg-slate-800'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* 3-Step Forgot Password Stepper */}
        {mode === 'forgot' && (
          <div className="flex items-center justify-between mb-6 px-4">
            {[
              { num: 1, label: 'Email' },
              { num: 2, label: 'Verify Code' },
              { num: 3, label: 'New Password' },
            ].map((s, idx) => (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      step > s.num
                        ? 'bg-emerald-500 text-slate-950 font-black'
                        : step === s.num
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'bg-slate-800 text-slate-500 border border-slate-700'
                    }`}
                  >
                    {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                  </div>
                  <span
                    className={`text-[10px] mt-1 font-medium ${
                      step >= s.num ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < 2 && (
                  <div
                    className={`flex-1 h-[2px] mx-2 mb-3.5 transition-all ${
                      step > idx + 1 ? 'bg-emerald-500' : 'bg-slate-800'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Mode Switcher Tabs (Only when on Step 1 of Signin or Register) */}
        {mode !== 'forgot' && step === 1 && (
          <div className="grid grid-cols-2 p-1 mb-6 bg-slate-900/80 rounded-xl border border-slate-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`py-2 rounded-lg transition-all ${
                mode === 'signin'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2 rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Register
            </button>
          </div>
        )}

        {/* Alerts: Error, Success, Dev OTP */}
        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs sm:text-sm flex items-start gap-2">
            <span className="shrink-0 font-bold">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs sm:text-sm flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* -------------------- 1. SIGN IN FORM -------------------- */}
        {mode === 'signin' && (
          <div className="space-y-4">
            {/* Password / Email OTP Toggle */}
            <div className="grid grid-cols-2 p-1 bg-slate-900/60 rounded-xl border border-slate-800/80 text-xs font-semibold">
              <button
                type="button"
                onClick={() => switchSigninMethod('password')}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  signinMethod === 'password'
                    ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Password</span>
              </button>
              <button
                type="button"
                onClick={() => switchSigninMethod('otp')}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  signinMethod === 'otp'
                    ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Login with OTP</span>
              </button>
            </div>

            {signinMethod === 'password' && (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors font-medium"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {loading ? (
                    <span>Signing In...</span>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {signinMethod === 'otp' && step === 1 && (
              <form onSubmit={handleSignInRequestOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Registered Email Address
                  </label>
                  <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {loading ? (
                    <span>Sending Login OTP...</span>
                  ) : (
                    <>
                      <span>Send Login OTP</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {signinMethod === 'otp' && step === 2 && (
              <form onSubmit={handleSignInVerifyOtp} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                      6-Digit Login Code
                    </label>
                    <button
                      type="button"
                      onClick={handleSignInRequestOtp}
                      disabled={loading}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 disabled:opacity-50"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Resend Code</span>
                    </button>
                  </div>
                  <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full pl-10 pr-4 py-3 bg-transparent text-white text-sm tracking-widest font-mono focus:outline-none placeholder-slate-500"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Sent to <span className="text-slate-200 font-medium">{email}</span>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || !otp.trim()}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {loading ? (
                    <span>Verifying...</span>
                  ) : (
                    <>
                      <span>Verify &amp; Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setStep(1);
                    setOtp('');
                  }}
                  className="w-full py-2 text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Email</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* -------------------- 2. REGISTER STEP 1 -------------------- */}
        {mode === 'register' && step === 1 && (
          <form onSubmit={handleRegisterRequestOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Full Name
              </label>
              <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="e.g. Maya Lin"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Email Address
              </label>
              <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  placeholder="maya@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Creator / Profile Role
              </label>
              <select
                value={profileType}
                onChange={(e) => setProfileType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-900 text-white text-sm focus:outline-none focus:border-emerald-500 transition-colors"
              >
                {PROFILE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Referral Code (Optional)
                </label>
                <span className="text-[11px] font-bold text-amber-400">
                  🎁 +25 Free Welcome Coins
                </span>
              </div>
              <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Gift className="w-4 h-4 text-amber-400" />
                </div>
                <input
                  type="text"
                  placeholder="Enter code (e.g. MYP123AB)"
                  value={referralCode}
                  onChange={(e) => {
                    const clean = e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
                    setReferralCode(clean);
                    validateRefCode(clean);
                  }}
                  className="w-full pl-10 pr-4 py-3 bg-transparent text-white text-sm font-mono tracking-wider placeholder:font-sans placeholder:normal-case placeholder:tracking-normal focus:outline-none placeholder-slate-500 uppercase"
                />
              </div>
              {checkingReferral ? (
                <p className="text-[11px] text-slate-400 mt-1">Checking referral code...</p>
              ) : referralInfo?.valid ? (
                <p className="text-[11px] text-emerald-400 font-semibold mt-1">
                  ✓ Referral applied: {referralInfo.referrerName} earns +25 coins when you join!
                </p>
              ) : referralCode.length >= 5 && referralInfo && !referralInfo.valid ? (
                <p className="text-[11px] text-amber-400 mt-1">
                  Referral code not found (you still get 25 default coins!)
                </p>
              ) : null}
            </div>

            <div className="flex items-start space-x-2 pt-1">
              <input
                id="age-consent"
                type="checkbox"
                checked={ageConfirmed}
                onChange={(e) => setAgeConfirmed(e.target.checked)}
                className="mt-1 rounded text-emerald-500 focus:ring-emerald-500/30"
              />
              <label htmlFor="age-consent" className="text-xs text-slate-400 leading-tight">
                I confirm I am 18+ or have guardian consent to create a profile.
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || !ageConfirmed}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span>Sending Code via Nodemailer...</span>
              ) : (
                <>
                  <span>Send Verification OTP</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* -------------------- 2. REGISTER STEP 2 (VERIFY OTP ONLY) -------------------- */}
        {mode === 'register' && step === 2 && (
          <form onSubmit={handleVerifyOtpOnly} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  6-Digit Email Verification Code
                </label>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 disabled:opacity-50"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Resend Code</span>
                </button>
              </div>
              <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                <input
                  type="text"
                  placeholder="123456"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-3.5 text-center tracking-widest text-xl font-mono bg-transparent text-emerald-400 focus:outline-none placeholder-slate-600 font-bold"
                  required
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5 text-center">
                Enter the verification code sent to <span className="text-slate-300 font-medium">{email}</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || otp.trim().length < 4}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <span>Checking Code...</span>
              ) : (
                <>
                  <span>Verify OTP</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                resetMessages();
                setStep(1);
              }}
              className="w-full text-xs text-slate-400 hover:text-white transition-colors text-center pt-1"
            >
              ← Change Email or Details
            </button>
          </form>
        )}

        {/* -------------------- 3. REGISTER STEP 3 (SET PASSWORD) -------------------- */}
        {mode === 'register' && step === 3 && (
          <form onSubmit={handleSetPasswordStep} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Set Password (min. 6 characters)
              </label>
              <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500"
                  required
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Confirm Password
              </label>
              <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || password.length < 6 || !confirmPassword}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>Save Password & Continue to Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                resetMessages();
                setStep(2);
              }}
              className="w-full text-xs text-slate-400 hover:text-white transition-colors text-center pt-1"
            >
              ← Back to OTP Verification
            </button>
          </form>
        )}

        {/* -------------------- 4. REGISTER STEP 4 (COMPULSORY MOBILE & DETAILS) -------------------- */}
        {mode === 'register' && step === 4 && (
          <form onSubmit={handleCompleteRegistration} className="space-y-4">
            {/* Compulsory Mobile Number */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Mobile Number <span className="text-emerald-400 font-bold">* (Compulsory)</span>
                </label>
                <span className="text-[10px] text-emerald-400/90 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30 font-medium">
                  Required
                </span>
              </div>
              <div className="flex rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors overflow-hidden">
                <div className="flex items-center px-3.5 bg-slate-800/80 border-r border-slate-700 text-slate-300 text-xs font-semibold select-none">
                  <Phone className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                  <span>+91</span>
                </div>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="9876543210"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="w-full px-3.5 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500 tracking-wide font-mono"
                  required
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">10-digit mobile number for profile contact & identity</p>
            </div>

            {/* Other Details: Bio and City */}
            <div className="pt-2 border-t border-slate-800/80 space-y-3">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                <span>Other Profile Details (Optional)</span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Bio / Headline
                </label>
                <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                  <div className="absolute top-3 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <FileText className="w-4 h-4" />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Short bio about you, your craft, or services..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500 resize-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  City / Location
                </label>
                <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Mumbai, Delhi, Bengaluru"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || mobile.replace(/\D/g, '').length < 10}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <span>Creating Account & Publishing Profile...</span>
              ) : (
                <>
                  <span>Create Account & Publish Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                resetMessages();
                setStep(3);
              }}
              className="w-full text-xs text-slate-400 hover:text-white transition-colors text-center pt-1"
            >
              ← Back to Password
            </button>
          </form>
        )}

        {/* -------------------- 3. FORGOT PASSWORD STEP 1 -------------------- */}
        {mode === 'forgot' && step === 1 && (
          <form onSubmit={handleForgotRequestOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Registered Email Address
              </label>
              <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <span>Sending Reset Code...</span>
              ) : (
                <>
                  <span>Send Recovery OTP</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors pt-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>
          </form>
        )}

        {/* -------------------- 3. FORGOT PASSWORD STEP 2 (VERIFY CODE ONLY) -------------------- */}
        {mode === 'forgot' && step === 2 && (
          <form onSubmit={handleForgotVerifyOtp} className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px] font-medium uppercase tracking-wider">Recovery code sent to</span>
                <span className="font-semibold text-emerald-400 truncate block max-w-[200px] sm:max-w-xs">{email}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setStep(1);
                }}
                className="text-cyan-400 hover:text-cyan-300 font-semibold px-2 py-1 rounded hover:bg-slate-800 transition-colors"
              >
                Change
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                6-Digit Recovery Code
              </label>
              <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                <input
                  type="text"
                  placeholder="123456"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-3 text-center tracking-widest text-lg font-mono bg-transparent text-cyan-400 focus:outline-none"
                  autoFocus
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !otp.trim()}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <span>Verifying Recovery Code...</span>
              ) : (
                <>
                  <span>Verify Recovery Code</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                resetMessages();
                setStep(1);
              }}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors pt-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back / Change Email</span>
            </button>
          </form>
        )}

        {/* -------------------- 3. FORGOT PASSWORD STEP 3 (SET NEW PASSWORD) -------------------- */}
        {mode === 'forgot' && step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                New Password (min. 6 characters)
              </label>
              <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500"
                  autoFocus
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Confirm New Password
              </label>
              <div className="relative rounded-xl border border-slate-700 bg-slate-900 focus-within:border-emerald-500 transition-colors">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 bg-transparent text-white text-sm focus:outline-none placeholder-slate-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !password || !confirmPassword}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? <span>Resetting Password...</span> : <span>Confirm & Reset Password</span>}
            </button>

            <button
              type="button"
              onClick={() => {
                resetMessages();
                setStep(2);
              }}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors pt-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Recovery Code</span>
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

export default LoginPage;
