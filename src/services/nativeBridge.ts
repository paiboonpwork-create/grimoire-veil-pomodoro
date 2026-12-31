import { App as CapApp } from '@capacitor/app';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';

const TIMER_NOTIFICATION_ID = 42001;

interface KeepAwakeNativePlugin {
  keepAwake: () => Promise<{ keptAwake: boolean }>;
  allowSleep: () => Promise<{ keptAwake: boolean }>;
}

const KeepAwakeNative = registerPlugin<KeepAwakeNativePlugin>('KeepAwake');

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

let wakeLockSentinel: WakeLockSentinelLike | null = null;
let nativeKeepAwakeActive = false;

export function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export async function applyNativeTheme(mode: 'light' | 'dark'): Promise<void> {
  const color = mode === 'dark' ? '#0b0d12' : '#fbf7ee';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', color);

  if (!isNativePlatform()) return;
  try {
    await StatusBar.setStyle({ style: mode === 'dark' ? Style.Dark : Style.Light });
    await StatusBar.setBackgroundColor({ color });
  } catch {
    // StatusBar plugin may not be active on web
  }
}

export async function initNativeShell(mode: 'light' | 'dark' = 'light'): Promise<void> {
  await applyNativeTheme(mode);
}

export async function setNativeFullscreen(enabled: boolean): Promise<void> {
  try {
    if (isNativePlatform()) {
      if (enabled) {
        await StatusBar.hide();
      } else {
        await StatusBar.show();
      }
    } else if (typeof document !== 'undefined') {
      if (enabled && !document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else if (!enabled && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    }
  } catch {
    // Fullscreen API or StatusBar hide may be unavailable; CSS fixed overlay still works
  }
  try {
    const orient = typeof screen !== 'undefined' ? (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void>; unlock?: () => void }) : null;
    if (orient) {
      if (enabled && typeof orient.lock === 'function') {
        await orient.lock('landscape');
      } else if (!enabled && typeof orient.unlock === 'function') {
        orient.unlock();
      }
    }
  } catch {
    // Orientation lock may be blocked by OS portrait lock; PixelBattleCanvas rotates 90deg in CSS automatically!
  }
}

export async function triggerHaptic(kind: 'light' | 'medium' | 'heavy' | 'success' | 'warning'): Promise<void> {
  try {
    if (isNativePlatform()) {
      if (kind === 'success') {
        await Haptics.notification({ type: NotificationType.Success });
      } else if (kind === 'warning') {
        await Haptics.notification({ type: NotificationType.Warning });
      } else if (kind === 'heavy') {
        await Haptics.impact({ style: ImpactStyle.Heavy });
      } else if (kind === 'medium') {
        await Haptics.impact({ style: ImpactStyle.Medium });
      } else {
        await Haptics.impact({ style: ImpactStyle.Light });
      }
      return;
    }

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      const pattern = kind === 'success' ? [30, 50, 40] : kind === 'heavy' ? 40 : kind === 'medium' ? 22 : 12;
      navigator.vibrate(pattern);
    }
  } catch {
    // ignore unsupported device
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    if (isNativePlatform()) {
      const check = await LocalNotifications.checkPermissions();
      if (check.display === 'granted') return true;
      const req = await LocalNotifications.requestPermissions();
      return req.display === 'granted';
    }
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') return true;
      if (Notification.permission === 'denied') return false;
      const res = await Notification.requestPermission();
      return res === 'granted';
    }
  } catch {
    // ignore
  }
  return false;
}

export async function scheduleTimerEndNotification(title: string, body: string, fireAtTimestampMs: number): Promise<void> {
  try {
    if (isNativePlatform()) {
      const granted = await requestNotificationPermission();
      if (!granted) return;
      await LocalNotifications.cancel({ notifications: [{ id: TIMER_NOTIFICATION_ID }] });
      await LocalNotifications.schedule({
        notifications: [
          {
            id: TIMER_NOTIFICATION_ID,
            title,
            body,
            schedule: { at: new Date(fireAtTimestampMs), allowWhileIdle: true },
            sound: undefined,
            smallIcon: 'ic_stat_hourglass',
          },
        ],
      });
    }
  } catch {
    // ignore scheduling error on unsupported host
  }
}

export async function cancelScheduledTimerNotification(): Promise<void> {
  try {
    if (isNativePlatform()) {
      await LocalNotifications.cancel({ notifications: [{ id: TIMER_NOTIFICATION_ID }] });
    }
  } catch {
    // ignore
  }
}

export function fireImmediateWebNotification(title: string, body: string): void {
  if (isNativePlatform()) return;
  try {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/icons/icon-192.png',
      });
    }
  } catch {
    // ignore
  }
}

export async function acquireWakeLock(): Promise<boolean> {
  let acquired = false;

  // 1. Native Android FLAG_KEEP_SCREEN_ON + WebView.setKeepScreenOn(true)
  if (isNativePlatform()) {
    try {
      await KeepAwakeNative.keepAwake();
      nativeKeepAwakeActive = true;
      acquired = true;
    } catch {
      // fallback to web wakeLock below
    }
  }

  // 2. Web Screen Wake Lock API (for PWA / mobile & desktop browsers)
  try {
    const nav = navigator as unknown as {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
    };
    if (nav.wakeLock) {
      if (wakeLockSentinel && !wakeLockSentinel.released) {
        return true;
      }
      wakeLockSentinel = await nav.wakeLock.request('screen');
      acquired = true;
    }
  } catch {
    // ignore when document is hidden or unsupported
  }

  return acquired;
}

export async function releaseWakeLock(): Promise<void> {
  if (isNativePlatform() && nativeKeepAwakeActive) {
    try {
      await KeepAwakeNative.allowSleep();
    } catch {
      // ignore
    }
    nativeKeepAwakeActive = false;
  }

  try {
    if (wakeLockSentinel && !wakeLockSentinel.released) {
      await wakeLockSentinel.release();
    }
    wakeLockSentinel = null;
  } catch {
    wakeLockSentinel = null;
  }
}

export function registerBackButtonHandler(onBack: () => void): () => void {
  let removed = false;
  let listenerHandle: { remove: () => Promise<void> } | null = null;

  if (isNativePlatform()) {
    void CapApp.addListener('backButton', () => {
      if (!removed) onBack();
    }).then((h) => {
      if (removed) {
        void h.remove();
      } else {
        listenerHandle = h;
      }
    });
  }

  return () => {
    removed = true;
    if (listenerHandle) {
      void listenerHandle.remove();
      listenerHandle = null;
    }
  };
}

export async function exitNativeApp(): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await CapApp.exitApp();
  } catch {
    // ignore
  }
}
