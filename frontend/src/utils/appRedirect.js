import { PLAY_STORE_URL } from '../config/appLinks';

const ANDROID_PACKAGE = 'com.sourabh.myprofile';
const APP_SCHEME = 'myprofile';

export function isAndroidBrowser() {
  return typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');
}

export function buildAndroidIntentUrl(appPath, fallbackUrl = PLAY_STORE_URL) {
  const cleanPath = String(appPath || '').replace(/^\/+/, '');
  return `intent://${cleanPath}#Intent;scheme=${APP_SCHEME};package=${ANDROID_PACKAGE};S.browser_fallback_url=${encodeURIComponent(fallbackUrl)};end`;
}

export function attemptAndroidAppRedirect(appPath, dedupeKey) {
  if (typeof window === 'undefined' || !isAndroidBrowser()) return false;

  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get('inapp') === '0') {
      url.searchParams.delete('inapp');
      const cleaned =
        url.pathname +
        (url.searchParams.toString() ? `?${url.searchParams.toString()}` : '') +
        url.hash;
      window.history.replaceState({}, '', cleaned);
      return false;
    }

    const storageKey = `profilego_app_redirect_${dedupeKey}`;
    if (window.sessionStorage?.getItem(storageKey)) {
      return false;
    }
    window.sessionStorage?.setItem(storageKey, '1');

    const fallbackUrlObj = new URL(window.location.href);
    fallbackUrlObj.searchParams.set('inapp', '0');
    const intentUrl = buildAndroidIntentUrl(appPath, fallbackUrlObj.toString());
    window.location.replace(intentUrl);
    return true;
  } catch (err) {
    return false;
  }
}
