export type HapticStyle = 'light' | 'medium' | 'heavy';

/**
 * Wrapper seguro para recursos nativos Mobile (Capacitor + fallback Web).
 * Na Fase 8, conectaremos diretamente @capacitor/haptics, status-bar e screen-orientation.
 */
class MobileBridge {
  public readonly isTouchDevice: boolean;

  constructor() {
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }

  haptic(style: HapticStyle): void {
    try {
      const cap = (window as unknown as { Capacitor?: { Plugins?: { Haptics?: { impact: (o: { style: string }) => void } } } }).Capacitor;
      if (cap?.Plugins?.Haptics) {
        cap.Plugins.Haptics.impact({ style: style.toUpperCase() });
        return;
      }
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        const ms = style === 'light' ? 12 : style === 'medium' ? 24 : 42;
        navigator.vibrate(ms);
      }
    } catch {
      // Ignore on unsupported browsers
    }
  }

  isPortrait(): boolean {
    if (typeof window === 'undefined') return false;
    return window.innerHeight > window.innerWidth * 1.05;
  }
}

export const mobileBridge = new MobileBridge();

