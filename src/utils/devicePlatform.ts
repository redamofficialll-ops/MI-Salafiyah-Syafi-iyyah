export type MobileOsPlatform = 'ios' | 'android' | 'mobile' | 'desktop';

export function detectMobilePlatform(): MobileOsPlatform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouchPoints = navigator.maxTouchPoints || 0;

  const isIos =
    /iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
  if (isIos) return 'ios';

  if (/Android/i.test(ua)) return 'android';

  if (typeof window !== 'undefined' && window.innerWidth < 1024) {
    return 'mobile';
  }

  return 'desktop';
}
