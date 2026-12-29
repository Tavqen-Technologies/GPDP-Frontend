import { Box, Flex } from '@chakra-ui/react';
import { LuArrowLeft } from 'react-icons/lu';
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { LanguageSwitcher, SkipToContent } from '@/components/accessibility';
import { AppBackground } from '@/components/common/AppBackground';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { useLocale } from '@/i18n/I18nContext';
import { ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import type { ReactNode } from 'react';

export interface AuthLayoutProps {
  children?: ReactNode;
  title?: string;
  subtitle?: string;
}

function resolveContainerConfig(pathname: string, redirectQuery: string | null) {
  const withRedirect = (target: string) =>
    redirectQuery ? `${target}?redirect=${encodeURIComponent(redirectQuery)}` : target;

  if (pathname === ROUTES.AUTH.LANGUAGE) {
    return {
      isCanvas: true,
      maxW: '680px',
      showControls: false,
      backHref: null as string | null,
    };
  }

  if (pathname === ROUTES.AUTH.LOGIN) {
    return {
      isCanvas: true,
      maxW: '740px',
      showControls: true,
      backHref: withRedirect(ROUTES.AUTH.LANGUAGE),
    };
  }

  if (pathname === ROUTES.AUTH.REGISTER || pathname === ROUTES.AUTH.COMPLETE_PROFILE) {
    return {
      isCanvas: false,
      maxW: '560px',
      showControls: true,
      backHref:
        pathname === ROUTES.AUTH.REGISTER ? withRedirect(ROUTES.AUTH.CITIZEN_LOGIN) : null,
    };
  }

  if (pathname === ROUTES.AUTH.CITIZEN_LOGIN || pathname === ROUTES.AUTH.OFFICIAL_LOGIN) {
    return {
      isCanvas: false,
      maxW: '460px',
      showControls: true,
      backHref: withRedirect(ROUTES.AUTH.LOGIN),
    };
  }

  return {
    isCanvas: false,
    maxW: '460px',
    showControls: true,
    backHref: withRedirect(ROUTES.AUTH.LOGIN),
  };
}

/**
 * Focused Single-Screen Authentication Layout:
 * - Zero website navbar, header, footer, sidebar, or homepage carousel.
 * - Keeps content horizontally & vertically centered inside 100dvh while allowing
 *   natural scrolling when small devices, virtual keyboards, or zoom scales require it.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const locale = useLocale() as AppLocale;

  const config = resolveContainerConfig(pathname, searchParams.get('redirect'));

  return (
    <Flex
      minH="100dvh"
      w="full"
      direction="column"
      alignItems="center"
      justifyContent="center"
      className="gpdp-app-bg-host"
      boxSizing="border-box"
      px={{ base: '14px', sm: '20px', md: '24px' }}
      style={{
        paddingTop: 'clamp(12px, 2.2dvh, 24px)',
        paddingBottom: 'clamp(12px, 2.2dvh, 24px)',
      }}
      data-portal="citizen"
    >
      <AppBackground variant="compact" />
      <SkipToContent targetId="main-content" />

      <Box
        as="main"
        id="main-content"
        tabIndex={-1}
        w="full"
        maxW={config.maxW}
        position="relative"
        zIndex={1}
      >
        {config.showControls ? (
          <Flex
            w="full"
            alignItems="center"
            justifyContent={config.backHref ? 'space-between' : 'flex-end'}
            gap="2"
            mb={{ base: '2', md: '2.5' }}
          >
            {config.backHref ? (
              <AppButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigate(config.backHref!)}
                startIcon={<LuArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
              >
                {locale === 'hi' ? 'वापस' : 'Back'}
              </AppButton>
            ) : null}
            <LanguageSwitcher size="sm" showIcon={false} shortLabels />
          </Flex>
        ) : null}

        {config.isCanvas ? (
          <Box w="full">{children ?? <Outlet />}</Box>
        ) : (
          <Box
            w="full"
            bg="#FFFFFF"
            borderWidth="1px"
            borderColor="#E7EDF3"
            borderRadius="18px"
            boxShadow={JIVNARA_SHADOWS.cardAndKpi}
            px={{ base: '18px', sm: '22px', md: '26px', lg: '28px' }}
            py={{ base: '18px', sm: '20px', md: '24px', lg: '26px' }}
          >
            {children ?? <Outlet />}
          </Box>
        )}
      </Box>
    </Flex>
  );
}
