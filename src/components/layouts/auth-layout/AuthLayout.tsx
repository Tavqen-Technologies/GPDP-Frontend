import { Box, Flex } from '@chakra-ui/react';
import { LuArrowLeft } from 'react-icons/lu';
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { LanguageSwitcher, SkipToContent } from '@/components/accessibility';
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

function RuralAuthBackdrop() {
  return (
    <Box
      position="fixed"
      inset="0"
      pointerEvents="none"
      overflow="hidden"
      zIndex={0}
      aria-hidden="true"
    >
      {/* Top-Right Misty Saffron Decorative Wave */}
      <svg
        viewBox="0 0 600 320"
        fill="none"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: 'min(50vw, 520px)',
          height: 'auto',
          opacity: 0.9,
        }}
      >
        <path
          d="M120 0H600V255C485 245 365 200 285 135C210 74 165 28 120 0Z"
          fill="#FFF5EB"
        />
        <path
          d="M95 0C165 55 240 132 355 186C445 228 525 248 600 255"
          stroke="#F5C496"
          strokeWidth="2"
          fill="none"
        />
      </svg>

      {/* Bottom Rural Village Silhouette & Rolling Saffron/Slate Waves */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: 'clamp(90px, 14dvh, 180px)',
          opacity: 0.9,
        }}
      >
        <path d="M0 95C190 130 340 175 560 198L0 220V95Z" fill="#FFF5EB" />
        <path d="M0 86C180 122 330 170 550 195" stroke="#F5C496" strokeWidth="2" />
        <path
          d="M0 165C220 125 460 148 720 170C990 192 1220 135 1440 155V220H0V165Z"
          fill="#EBF2F9"
        />
        <path
          d="M0 192C300 170 610 185 930 175C1160 168 1310 182 1440 174V220H0V192Z"
          fill="#DCE8F4"
        />
        <g fill="#BDD0E4">
          <circle cx="155" cy="148" r="16" />
          <circle cx="176" cy="154" r="12" />
          <rect x="163" y="160" width="4" height="14" />
          <circle cx="242" cy="156" r="13" />
          <rect x="240" y="166" width="4" height="10" />
          <path d="M295 162L320 145L345 162V182H295V162Z" />
          <path d="M362 154L395 134L428 154V182H362V154Z" />
          <rect x="387" y="163" width="16" height="19" fill="#EBF2F9" />
          <circle cx="1015" cy="162" r="14" />
          <rect x="1013" y="172" width="4" height="10" />
          <rect x="1152" y="156" width="22" height="12" rx="2" />
          <rect x="1172" y="148" width="14" height="20" rx="2" />
          <circle cx="1157" cy="171" r="6" />
          <circle cx="1178" cy="169" r="8" />
          <rect x="1268" y="118" width="3" height="52" />
          <path
            d="M1269 118L1254 102M1269 118L1286 105M1269 118L1270 138"
            stroke="#BDD0E4"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </Box>
  );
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
      bg="#FDFBF7"
      position="relative"
      boxSizing="border-box"
      px={{ base: '14px', sm: '20px', md: '24px' }}
      style={{
        paddingTop: 'clamp(12px, 2.2dvh, 24px)',
        paddingBottom: 'clamp(12px, 2.2dvh, 24px)',
      }}
      data-portal="citizen"
    >
      <RuralAuthBackdrop />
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
