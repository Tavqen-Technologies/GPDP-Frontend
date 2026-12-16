'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import { sanitizeRedirectPath } from '@/utils/routes';

export interface BackButtonProps {
  href?: string;
  fallbackHref?: string;
  label?: string;
  onClick?: () => void;
}

export function BackButton({
  href,
  fallbackHref = ROUTES.HOME,
  label = 'Back',
  onClick,
}: BackButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }

    if (href) {
      router.push(sanitizeRedirectPath(href, fallbackHref));
      return;
    }

    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
      return;
    }

    router.push(sanitizeRedirectPath(fallbackHref, ROUTES.HOME));
  };

  return (
    <AppButton
      variant="ghost"
      size="sm"
      startIcon={<ArrowLeft size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
      onClick={handleClick}
    >
      {label}
    </AppButton>
  );
}
