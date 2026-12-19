// Configurable API URL: Supports EXPO_PUBLIC_API_URL or defaults to localhost/live Vercel API
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://myprofile-official-api.vercel.app/api/v1';

const fetchWithTimeout = async (url, options = {}, timeoutMs = 15000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const text = await res.text();
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return { ...parsed, status: res.status };
      }
      return parsed;
    } catch {
      return {
        success: false,
        status: res.status,
        message: res.ok
          ? 'Unexpected server response. Please try again.'
          : `Server error (${res.status}). Please try again.`,
      };
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your internet and try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
};

export const prewarmApi = () => {
  const healthUrl = `${API_BASE_URL.replace(/\/api\/v1\/?$/, '')}/health`;
  fetch(healthUrl).catch(() => {});
};

export const fetchPublicProfile = async (username) => {
  const res = await fetch(`${API_BASE_URL}/profiles/${username}`);
  return res.json();
};

export const fetchMyProfile = async (token) => {
  return fetchWithTimeout(`${API_BASE_URL}/profiles/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const updateMyProfile = async (token, profileData) => {
  const res = await fetch(`${API_BASE_URL}/profiles/me`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });
  return res.json();
};

export const fetchReels = async (page = 1, limit = 20, tag = '', search = '') => {
  let url = `${API_BASE_URL}/reels/feed?page=${page}&limit=${limit}`;
  if (tag && tag.toLowerCase() !== 'all') {
    url += `&tag=${encodeURIComponent(tag)}`;
  }
  if (search && search.trim()) {
    url += `&search=${encodeURIComponent(search.trim())}`;
  }
  const res = await fetch(url);
  return res.json();
};

export const browseProfilesApi = async (category = '', search = '', city = '', page = 1, limit = 20) => {
  let url = `${API_BASE_URL}/discovery/browse?page=${page}&limit=${limit}`;
  if (category && category !== 'All') {
    url += `&category=${encodeURIComponent(category)}`;
  }
  if (search && search.trim()) {
    url += `&search=${encodeURIComponent(search.trim())}`;
  }
  if (city && city.trim()) {
    url += `&city=${encodeURIComponent(city.trim())}`;
  }
  const res = await fetch(url);
  return res.json();
};

export const searchByPhone = async (phone, countryCode = '+91') => {
  const res = await fetch(`${API_BASE_URL}/discovery/search-by-phone`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, countryCode }),
  });
  return res.json();
};

// ==========================================
// Email & Password Authentication APIs
// ==========================================

export const loginWithEmailApi = async (email, password) => {
  return fetchWithTimeout(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });
};

export const loginRequestOtpApi = async (email) => {
  return fetchWithTimeout(`${API_BASE_URL}/auth/login/request-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
    }),
  }, 20000);
};

export const loginVerifyOtpApi = async (email, otp) => {
  return fetchWithTimeout(`${API_BASE_URL}/auth/login/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      otp: otp?.trim() || '',
    }),
  }, 15000);
};

export const registerRequestOtpApi = async (email, name) => {
  return fetchWithTimeout(`${API_BASE_URL}/auth/register/request-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      name: name?.trim() || '',
    }),
  }, 20000);
};

export const registerValidateOtpApi = async (email, otp) => {
  const payload = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      otp: otp?.trim() || '',
    }),
  };
  try {
    return await fetchWithTimeout(`${API_BASE_URL}/auth/register/validate-otp`, payload, 12000);
  } catch {
    // Retry once automatically in case of transient cold-start or packet drop
    return fetchWithTimeout(`${API_BASE_URL}/auth/register/validate-otp`, payload, 15000);
  }
};

export const registerVerifyApi = async (payload) => {
  return fetchWithTimeout(`${API_BASE_URL}/auth/register/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      email: payload.email?.trim().toLowerCase(),
    }),
  }, 20000);
};

export const fetchStarterPreviewApi = async (payload) => {
  return fetchWithTimeout(`${API_BASE_URL}/ai/starter-preview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload || {}),
  }, 15000);
};

export const forgotPasswordRequestOtpApi = async (email) => {
  return fetchWithTimeout(`${API_BASE_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
    }),
  }, 20000);
};

export const validateResetOtpApi = async (email, otp) => {
  const payload = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      otp: otp?.trim() || '',
    }),
  };
  try {
    return await fetchWithTimeout(`${API_BASE_URL}/auth/forgot-password/validate-otp`, payload, 12000);
  } catch {
    return fetchWithTimeout(`${API_BASE_URL}/auth/forgot-password/validate-otp`, payload, 15000);
  }
};

export const resetPasswordWithOtpApi = async (email, otp, newPassword) => {
  return fetchWithTimeout(`${API_BASE_URL}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      otp: otp.trim(),
      newPassword,
    }),
  }, 15000);
};

export const requestOtp = async (mobile, countryCode = '+91', mode = null) => {
  const payload = { mobile, countryCode };
  if (mode) payload.mode = mode;
  const res = await fetch(`${API_BASE_URL}/auth/request-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
};

export const verifyOtp = async (mobile, otp, countryCode = '+91', profileDetails = {}) => {
  const res = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mobile, otp, countryCode, ...(profileDetails || {}) }),
  });
  return res.json();
};

export const getVCardUrl = (username) => `${API_BASE_URL}/profiles/${username}/vcard`;

export const getQRCodeUrl = (username) => `${API_BASE_URL}/profiles/${username}/qr`;

export const fetchProfileQR = async (username) => {
  const res = await fetch(`${API_BASE_URL}/profiles/${username}/qr`);
  return res.json();
};

export const createSection = async (token, sectionData) => {
  const res = await fetch(`${API_BASE_URL}/sections`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(sectionData),
  });
  return res.json();
};

export const updateSection = async (token, sectionId, sectionData) => {
  const res = await fetch(`${API_BASE_URL}/sections/${sectionId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(sectionData),
  });
  return res.json();
};

export const deleteSection = async (token, sectionId) => {
  const res = await fetch(`${API_BASE_URL}/sections/${sectionId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const reorderSections = async (token, sectionOrders) => {
  const res = await fetch(`${API_BASE_URL}/sections/reorder`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ sectionOrders }),
  });
  return res.json();
};

export const trackProfileView = async (username) => {
  try {
    const res = await fetch(`${API_BASE_URL}/profiles/${username}/view`, { method: 'POST' });
    return res.json();
  } catch (e) {
    return { success: false };
  }
};

export const trackLinkClick = async (username, label, url) => {
  try {
    const res = await fetch(`${API_BASE_URL}/profiles/${username}/click`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label, url }),
    });
    return res.json();
  } catch (e) {
    return { success: false };
  }
};


export const createReel = async (token, reelData) => {
  const res = await fetch(`${API_BASE_URL}/reels`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(reelData),
  });
  return res.json();
};

export const likeReelApi = async (reelId, token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE_URL}/reels/${reelId}/like`, {
    method: 'POST',
    headers,
  });
  return res.json();
};

export const shareReelApi = async (reelId, token = null) => {
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch(`${API_BASE_URL}/reels/${reelId}/share`, {
      method: 'POST',
      headers,
    });
    return res.json();
  } catch (e) {
    return {
      success: true,
      data: {
        shareUrl: `https://myprofile-official-web.vercel.app/r/${reelId}`,
      },
    };
  }
};

export const recordReelView = async (reelId) => {
  try {
    const res = await fetch(`${API_BASE_URL}/reels/${reelId}/view`, {
      method: 'POST',
    });
    return res.json();
  } catch (e) {
    return { success: false };
  }
};

export const deleteReelApi = async (token, reelId) => {
  const res = await fetch(`${API_BASE_URL}/reels/${reelId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const updateReelApi = async (token, reelId, updates) => {
  const res = await fetch(`${API_BASE_URL}/reels/${reelId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });
  return res.json();
};

export const fetchProfileAnalytics = async (token) => {
  const res = await fetch(`${API_BASE_URL}/profiles/me/analytics`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const sendInquiry = async (username, inquiryData, token = null) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE_URL}/profiles/${username}/inquiries`, {
    method: 'POST',
    headers,
    body: JSON.stringify(inquiryData),
  });
  return res.json();
};

export const fetchMyInquiries = async (token, status = '') => {
  const query = status ? `?status=${status}` : '';
  const res = await fetch(`${API_BASE_URL}/profiles/me/inquiries${query}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const updateInquiryStatus = async (token, inquiryId, status) => {
  const res = await fetch(`${API_BASE_URL}/profiles/me/inquiries/${inquiryId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  return res.json();
};

// ==========================================
// Super Admin Platform APIs
// ==========================================
export const fetchAdminUsers = async (token, params = {}) => {
  const searchParams = new URLSearchParams();
  Object.keys(params).forEach((key) => {
    if (params[key] !== undefined && params[key] !== '') {
      searchParams.append(key, params[key]);
    }
  });
  const qs = searchParams.toString();
  const url = `${API_BASE_URL}/admin/users${qs ? `?${qs}` : ''}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const fetchAdminAnalytics = async (token) => {
  const res = await fetch(`${API_BASE_URL}/admin/analytics`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const updateAdminUserStatus = async (token, userId, updates) => {
  const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });
  return res.json();
};

export const fetchAdminReports = async (token) => {
  const res = await fetch(`${API_BASE_URL}/admin/reports`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const resolveAdminReport = async (token, reportId, data) => {
  const res = await fetch(`${API_BASE_URL}/admin/reports/${reportId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const fetchReelComments = async (reelId) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${API_BASE_URL}/reels/${reelId}/comments`, {
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return data || { success: false, message: `Request failed (${res.status})` };
    }
    return data || { success: false, message: 'Invalid server response' };
  } finally {
    clearTimeout(timeoutId);
  }
};

export const addReelComment = async (token, reelId, text) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${API_BASE_URL}/reels/${reelId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return data || { success: false, message: `Request failed (${res.status})` };
    }
    return data || { success: false, message: 'Invalid server response' };
  } finally {
    clearTimeout(timeoutId);
  }
};

export const deleteReelComment = async (token, reelId, commentId) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${API_BASE_URL}/reels/${reelId}/comments/${commentId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    return data || { success: res.ok };
  } finally {
    clearTimeout(timeoutId);
  }
};

export const fetchFollowingReels = async (token, page = 1, limit = 20) => {
  const res = await fetch(`${API_BASE_URL}/reels/feed/following?page=${page}&limit=${limit}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const toggleFollowCreator = async (token, username) => {
  const res = await fetch(`${API_BASE_URL}/profiles/${username}/follow`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const checkFollowStatus = async (token, username) => {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE_URL}/profiles/${username}/follow-status`, { headers });
  return res.json();
};

export const fetchFollowers = async (username) => {
  const res = await fetch(`${API_BASE_URL}/profiles/${username}/followers`);
  return res.json();
};

export const toggleBookmarkReel = async (token, reelId) => {
  const res = await fetch(`${API_BASE_URL}/reels/${reelId}/bookmark`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const fetchSavedReels = async (token, page = 1, limit = 20) => {
  const res = await fetch(`${API_BASE_URL}/reels/feed/saved?page=${page}&limit=${limit}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const replyToInquiry = async (token, inquiryId, message) => {
  const res = await fetch(`${API_BASE_URL}/profiles/me/inquiries/${inquiryId}/reply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message }),
  });
  return res.json();
};

// ==========================================
// Notifications & Expansion Hub APIs
// ==========================================
export const fetchNotifications = async (token, page = 1, limit = 20) => {
  return fetchWithTimeout(`${API_BASE_URL}/notifications?page=${page}&limit=${limit}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const markNotificationRead = async (token, notificationId) => {
  const res = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const markAllNotificationsRead = async (token) => {
  const res = await fetch(`${API_BASE_URL}/notifications/read-all`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const registerPushTokenApi = async (token, pushToken, platform = 'android') => {
  const res = await fetch(`${API_BASE_URL}/notifications/push-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ token: pushToken, platform }),
  });
  return res.json();
};

export const unregisterPushTokenApi = async (token, pushToken) => {
  const res = await fetch(`${API_BASE_URL}/notifications/push-token`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ token: pushToken }),
  });
  return res.json();
};

export const togglePinReel = async (token, reelId) => {
  const res = await fetch(`${API_BASE_URL}/reels/${reelId}/pin`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

export const vouchSkill = async (token, username, skillName) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE_URL}/profiles/${username}/skills/vouch`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ skillName }),
  });
  return res.json();
};




export const fetchReelByIdApi = async (reelId) => {
  const res = await fetch(`${API_BASE_URL}/reels/${reelId}`);
  return res.json();
};

// ==========================================
// Direct 1-on-1 Chat & Messaging APIs
// ==========================================

export const fetchConversationsApi = async (token) => {
  return fetchWithTimeout(`${API_BASE_URL}/chat/conversations`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const fetchConversationWithUserApi = async (token, username) => {
  const cleanUsername = String(username || '').trim().replace(/^@+/, '');
  return fetchWithTimeout(`${API_BASE_URL}/chat/conversations/${encodeURIComponent(cleanUsername)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const sendChatMessageApi = async (token, username, text) => {
  const cleanUsername = String(username || '').trim().replace(/^@+/, '');
  return fetchWithTimeout(`${API_BASE_URL}/chat/conversations/${encodeURIComponent(cleanUsername)}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ text }),
  });
};

export const fetchUnreadChatCountApi = async (token) => {
  return fetchWithTimeout(`${API_BASE_URL}/chat/unread-count`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const searchChatUsersApi = async (token, query = '') => {
  return fetchWithTimeout(
    `${API_BASE_URL}/chat/search-users?q=${encodeURIComponent(String(query || '').trim())}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};

export const deleteMyAccountApi = async (token) => {
  const res = await fetch(`${API_BASE_URL}/profiles/me/account`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.json();
};

// ==========================================
// Coins Wallet, Referrals & Boost APIs
// ==========================================

export const fetchAuthMeApi = async (token) => {
  return fetchWithTimeout(`${API_BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const fetchWalletApi = async (token) => {
  return fetchWithTimeout(`${API_BASE_URL}/coins/wallet`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const validateReferralCodeApi = async (code) => {
  const clean = String(code || '').trim().toUpperCase();
  return fetchWithTimeout(`${API_BASE_URL}/coins/referral/${encodeURIComponent(clean)}`);
};

export const boostReelApi = async (token, reelId) => {
  return fetchWithTimeout(`${API_BASE_URL}/reels/${encodeURIComponent(reelId)}/boost`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
};
