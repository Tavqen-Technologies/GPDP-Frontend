import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DesignSystemPreview } from '@/components/common/design-system-preview';
import { AppProviders } from '@/providers/app-providers';
import { usePreferenceStore } from '@/store';
import {
  breakpoints,
  COMPLAINT_STATUS_STYLES,
  ICON_SIZES,
  PROJECT_STATUS_STYLES,
  system,
  VERIFICATION_STATUS_STYLES,
} from '@/theme';

describe('GPDP Design System & Theme', () => {
  afterEach(() => {
    usePreferenceStore.getState().resetPreferences();
  });

  it('registers core tokens, breakpoints, semantic tokens, and recipes on Chakra system', () => {
    expect(breakpoints).toEqual({
      base: '0px',
      sm: '480px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    });

    expect(system.token('colors.primary.600')).toBe('#9A5B25');
    expect(system.token('colors.primary.900')).toBe('#3B2A1D');
    expect(system.token('colors.surface.page')).toBe('#FFFFFF');
    expect(system.token('colors.surface.border')).toBe('#E5E7EB');
    expect(system.token('colors.neutral.900')).toBe('#202020');
    expect(system.token('colors.surface.navy')).toBe('#1E3A5F');
    expect(system.token('colors.status.info')).toBe('var(--chakra-colors-status-info)');
    expect(system.token('colors.status.success')).toBe('var(--chakra-colors-status-success)');
    expect(system.token('radii.lg')).toBe('12px');
    expect(system.token('sizes.touchTarget')).toBe('2.875rem');

    expect(ICON_SIZES.service).toBe(26);
    expect(Object.keys(COMPLAINT_STATUS_STYLES)).toHaveLength(8);
    expect(Object.keys(PROJECT_STATUS_STYLES)).toHaveLength(5);
    expect(Object.keys(VERIFICATION_STATUS_STYLES)).toHaveLength(4);
  });

  it('renders DesignSystemPreview with Hindi & English tokens and updates font scale preference', () => {
    render(
      <AppProviders>
        <DesignSystemPreview />
      </AppProviders>,
    );

    expect(
      screen.getByRole('heading', { name: /डिजिटल ग्राम पंचायत — डिज़ाइन सिस्टम/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /शिकायत दर्ज करें/i })).toBeInTheDocument();

    const xlButton = screen.getByRole('button', { name: /Extra Large/i });
    fireEvent.click(xlButton);

    expect(usePreferenceStore.getState().fontSize).toBe('xl');
    expect(document.documentElement.dataset.fontScale).toBe('xl');
  });
});
