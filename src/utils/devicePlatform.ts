export type MobileOsPlatform = 'ios' | 'android' | 'mobile' | 'desktop';
export type DeviceViewMode = 'auto' | 'desktop' | 'mobile';

const DEVICE_MODE_KEY = 'simm_device_view_mode_v1';

export function getSavedDeviceViewMode(): DeviceViewMode {
  if (typeof window === 'undefined') return 'auto';
  try {
    localStorage.removeItem(DEVICE_MODE_KEY);
  } catch {
    // Abaikan
  }
  return 'auto';
}

export function saveDeviceViewMode(_mode: DeviceViewMode): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(DEVICE_MODE_KEY);
  } catch {
    // Abaikan
  }
}

export function isDesktopDevice(): boolean {
  if (typeof window === 'undefined') return true;
  if (detectMobilePlatform() !== 'desktop') return false;
  return window.innerWidth >= 1024;
}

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

/**
 * Android, iOS, tablet, atau layar di bawah 1024px langsung dikategorikan sebagai mobile.
 * Laptop dan PC (layar >= 1024px) dikategorikan sebagai desktop.
 */
export function resolveIsDesktop(_mode: DeviceViewMode, windowWidth: number): boolean {
  if (typeof navigator !== 'undefined') {
    const ua = navigator.userAgent || '';
    const platform = navigator.platform || '';
    const maxTouchPoints = navigator.maxTouchPoints || 0;
    const isMobileDevice =
      /Android|iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
    if (isMobileDevice) return false;
  }

  // Layar di bawah 1024px wajib menggunakan layout mobile bergaris 3
  if (windowWidth < 1024) {
    return false;
  }

  return true;
}

