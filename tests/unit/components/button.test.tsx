import { fireEvent, render, screen } from '@testing-library/react';
import { LuBell, LuCheck } from 'react-icons/lu';
import { describe, expect, it, vi } from 'vitest';
import { AppButton } from '@/components/ui/button';
import { AppIconButton } from '@/components/ui/icon-button';
import { AppProviders } from '@/providers/app-providers';

describe('AppButton & AppIconButton', () => {
  it('defaults to type="button" and handles click events', () => {
    const onClick = vi.fn();
    render(
      <AppProviders>
        <AppButton onClick={onClick} startIcon={<LuCheck size={16} />}>
          शिकायत दर्ज करें
        </AppButton>
      </AppProviders>,
    );

    const btn = screen.getByRole('button', { name: 'शिकायत दर्ज करें' });
    expect(btn).toHaveAttribute('type', 'button');
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('prevents duplicate clicks while loading and renders loadingText', () => {
    const onClick = vi.fn();
    render(
      <AppProviders>
        <AppButton loading loadingText="प्रतीक्षा करें..." onClick={onClick}>
          जमा करें
        </AppButton>
      </AppProviders>,
    );

    const btn = screen.getByRole('button', { name: 'प्रतीक्षा करें...' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('disables interaction when disabled prop is set', () => {
    const onClick = vi.fn();
    render(
      <AppProviders>
        <AppIconButton aria-label="सूचनाएं देखें" icon={<LuBell size={20} />} disabled onClick={onClick} />
      </AppProviders>,
    );

    const btn = screen.getByRole('button', { name: 'सूचनाएं देखें' });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });
});
