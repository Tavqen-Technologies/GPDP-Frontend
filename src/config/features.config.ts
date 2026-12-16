import type { FeatureFlagKey } from '@/types';

/**
 * Centralized UI module feature flags.
 * IMPORTANT: Feature flags control module rollout/UI visibility only and MUST NOT
 * be treated as authorization or security controls.
 */
export const FEATURE_FLAGS: Record<FeatureFlagKey, boolean> = {
  complaints: true,
  digitalNoticeBoard: true,
  gramSabha: true,
  governmentSchemes: true,
  developmentWorks: true,
  localServices: true,
  notifications: true,
  voiceInput: false,
  textToSpeech: false,
  businessRegistration: true,
};

export function isFeatureEnabled(flag: FeatureFlagKey): boolean {
  return FEATURE_FLAGS[flag] === true;
}
