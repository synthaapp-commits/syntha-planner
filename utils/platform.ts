import { Platform } from 'react-native';

export const isWeb = Platform.OS === 'web';

/**
 * Generate a UUID that works on both native and web
 */
export function generateId(): string {
  if (isWeb) {
    // Web: use native crypto
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    // Fallback
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  // Native: use expo-crypto
  try {
    const Crypto = require('expo-crypto');
    return Crypto.randomUUID();
  } catch {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
}

/**
 * Haptic feedback - no-op on web
 */
export async function hapticImpact(): Promise<void> {
  if (isWeb) return;
  try {
    const Haptics = require('expo-haptics');
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Silently ignore
  }
}
