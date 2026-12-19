'use client';

import type { GpdpIconKey, ServiceDomainKey } from '@/config/icon.config';
import { GradientIcon } from './GradientIcon';
import { KPIIcon } from './KPIIcon';

export interface ServiceIconProps {
  variant?: 'gradient' | 'tile';
  iconKey?: GpdpIconKey;
  domain?: ServiceDomainKey;
  label?: string;
  size?: number;
  iconSize?: number;
}

/**
 * Unified ServiceIcon entry point with compatibility for both legacy variants.
 */
export function ServiceIcon({
  variant = 'tile',
  iconKey = 'panchayat',
  domain,
  label,
  size,
  iconSize,
}: ServiceIconProps) {
  if (variant === 'gradient') {
    return (
      <GradientIcon
        iconKey={iconKey}
        domain={domain}
        label={label}
        size={size ?? 56}
        iconSize={iconSize ?? 26}
      />
    );
  }

  return <KPIIcon iconKey={iconKey} domain={domain} size={size ?? 48} iconSize={iconSize ?? 24} />;
}
