import { LuArrowLeft } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }

    if (href) {
      navigate(sanitizeRedirectPath(href, fallbackHref));
      return;
    }

    if (typeof window !== 'undefined' && window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate(sanitizeRedirectPath(fallbackHref, ROUTES.HOME));
  };

  return (
    <AppButton
      variant="ghost"
      size="sm"
      startIcon={<LuArrowLeft size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
      onClick={handleClick}
    >
      {label}
    </AppButton>
  );
}
