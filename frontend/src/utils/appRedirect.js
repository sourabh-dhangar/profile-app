import { PLAY_STORE_URL } from '../config/appLinks';

export const ANDROID_PACKAGE = 'com.sourabh.myprofile';
export const APP_SCHEME = 'myprofile';

export function isAndroidBrowser() {
  return typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');
}

export function isIOSBrowser() {
  return typeof navigator !== 'undefined' && /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
}

export function isMobileBrowser() {
  return isAndroidBrowser() || isIOSBrowser();
}

export function isInAppBrowser() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /WhatsApp|Instagram|FBAN|FBAV|FB_IAB|Line\/|LinkedInApp|Snapchat|Twitter|Telegram|; wv\b/i.test(ua);
}

export function buildPlayStoreUrl(referrerParams = {}) {
  const params = new URLSearchParams();
  Object.entries(referrerParams || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      params.set(key, String(value).trim());
    }
  });
  const refString = params.toString();
  if (!refString) return PLAY_STORE_URL;
  const separator = PLAY_STORE_URL.includes('?') ? '&' : '?';
  return `${PLAY_STORE_URL}${separator}referrer=${encodeURIComponent(refString)}`;
}

export function buildCustomSchemeUrl(appPath) {
  const cleanPath = String(appPath || '').replace(/^\/+/, '');
  return `${APP_SCHEME}://${cleanPath}`;
}

export function buildAndroidIntentUrl(appPath, fallbackUrl = PLAY_STORE_URL) {
  const cleanPath = String(appPath || '').replace(/^\/+/, '');
  return `intent://${cleanPath}#Intent;scheme=${APP_SCHEME};package=${ANDROID_PACKAGE};S.browser_fallback_url=${encodeURIComponent(fallbackUrl)};end`;
}

export function hasInstallFallbackParam() {
  if (typeof window === 'undefined') return false;
  try {
    const url = new URL(window.location.href);
    return url.searchParams.get('install') === '1';
  } catch (err) {
    return false;
  }
}

export function clearInstallFallbackParam() {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('install') && !url.searchParams.has('inapp')) return;
    url.searchParams.delete('install');
    url.searchParams.delete('inapp');
    const cleaned =
      url.pathname +
      (url.searchParams.toString() ? `?${url.searchParams.toString()}` : '') +
      url.hash;
    window.history.replaceState({}, '', cleaned);
  } catch (err) {
    // non-fatal
  }
}

/**
 * Attempts to open the ProfileGO Android app via intent:// URL.
 *
 * Options:
 * - fallbackMode: 'playstore' (default) redirects straight to Google Play when app isn't installed;
 *                 'web' returns to the current web URL with ?inapp=0&install=1 so the UI shows an install prompt.
 * - referrerParams: optional key/value pairs passed to Play Store via &referrer=...
 * - force: bypass sessionStorage dedupe (useful for explicit user taps).
 */
export function attemptAndroidAppRedirect(appPath, dedupeKey, options = {}) {
  if (typeof window === 'undefined' || !isAndroidBrowser()) return false;

  const {
    fallbackMode = 'playstore',
    referrerParams = {},
    force = false,
  } = options || {};

  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get('web') === '1') {
      return false;
    }

    if (url.searchParams.get('inapp') === '0') {
      url.searchParams.delete('inapp');
      const cleaned =
        url.pathname +
        (url.searchParams.toString() ? `?${url.searchParams.toString()}` : '') +
        url.hash;
      window.history.replaceState({}, '', cleaned);
      return false;
    }

    if (!force && dedupeKey) {
      const storageKey = `profilego_app_redirect_${dedupeKey}`;
      if (window.sessionStorage?.getItem(storageKey)) {
        return false;
      }
      window.sessionStorage?.setItem(storageKey, '1');
    }

    let fallbackUrl;
    if (fallbackMode === 'web') {
      const fallbackUrlObj = new URL(window.location.href);
      fallbackUrlObj.searchParams.set('inapp', '0');
      fallbackUrlObj.searchParams.set('install', '1');
      fallbackUrl = fallbackUrlObj.toString();
    } else {
      fallbackUrl = buildPlayStoreUrl(referrerParams);
    }

    const intentUrl = buildAndroidIntentUrl(appPath, fallbackUrl);
    window.location.replace(intentUrl);
    return true;
  } catch (err) {
    return false;
  }
}
