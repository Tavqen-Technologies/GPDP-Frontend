import { Box, chakra, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { LuChevronLeft, LuChevronRight, LuPause, LuPlay } from 'react-icons/lu';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import {
  CITIZEN_HERO_IMAGE_CONFIG,
  CITIZEN_HERO_SPACING_CONFIG,
} from '@/config/hero.config';
import { usePreferenceStore } from '@/store';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';

export interface BannerSlide {
  id: number;
  src: string;
  alt: string;
}

const CAROUSEL_IMAGES: readonly BannerSlide[] = [
  {
    id: 1,
    src: '/images/carousel/banner-1.jpeg',
    alt: 'Digital Gram Panchayat Umarwada — Gram Panchayat Development Plan (GPDP) participatory Gram Sabha meeting and community development pillars banner',
  },
  {
    id: 2,
    src: '/images/carousel/banner-2.jpeg',
    alt: 'GPDP Umarwada Gram Panchayat — Holistic and sustainable village development goals including clean water, roads, education, health, and livelihoods banner',
  },
  {
    id: 3,
    src: '/images/carousel/banner-3.jpeg',
    alt: 'Gram Panchayat Development Plan Umarwada — Village Panchayat Bhawan infrastructure, paved roads, solar streetlights, and civic priorities banner',
  },
  {
    id: 4,
    src: '/images/carousel/banner-4.jpeg',
    alt: 'GPDP Umarwada Balaghat — Inclusive participation of villagers, women, youth, and farmers in village development planning banner',
  },
  {
    id: 5,
    src: '/images/carousel/banner-5.jpeg',
    alt: 'Digital Gram Panchayat Umarwada — Collective community dialogue outside Panchayat Bhawan on infrastructure, agriculture, welfare, and public services banner',
  },
];

export interface HeroCarouselProps {
  locale: AppLocale;
  autoPlayIntervalMs?: number;
  /** Optional left-column hero content (welcome heading, search bar, CTAs). */
  leftContent?: ReactNode;
}

export function HeroCarousel({
  locale,
  autoPlayIntervalMs = 5000,
  leftContent,
}: HeroCarouselProps) {
  const reducedMotionPref = usePreferenceStore((state) => state.reducedMotion);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const totalSlides = CAROUSEL_IMAGES.length;
  const safeIndex = activeIndex % totalSlides;
  const reduceMotion = reducedMotionPref || prefersReducedMotion;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => setIsTabHidden(document.hidden);
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const effectivelyPaused = isPaused || isHovered || isFocused || isTabHidden || reduceMotion;

  useEffect(() => {
    if (effectivelyPaused || totalSlides <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, autoPlayIntervalMs);
    return () => window.clearInterval(timer);
  }, [autoPlayIntervalMs, effectivelyPaused, totalSlides]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  };

  const carouselControls = (
    <HStack justifyContent="center" alignItems="center" gap="2.5" py="2">
      <chakra.button
        type="button"
        aria-label={locale === 'hi' ? 'पिछली स्लाइड' : 'Previous slide'}
        onClick={goPrev}
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        w="28px"
        h="28px"
        borderRadius="full"
        borderWidth="1px"
        borderColor="#E2E8F0"
        bg="#FFFFFF"
        color="#12365B"
        cursor="pointer"
        transition="all 150ms ease"
        _hover={{ bg: '#FFF3E5', color: '#E87919', borderColor: '#E87919' }}
        _focusVisible={{ outline: '2px solid #12365B', outlineOffset: '2px' }}
      >
        <LuChevronLeft size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
      </chakra.button>

      <HStack
        gap="1.5"
        role="tablist"
        aria-label={locale === 'hi' ? 'बैनर स्लाइड संकेतक' : 'Banner slide indicators'}
      >
        {CAROUSEL_IMAGES.map((slide, idx) => {
          const active = idx === safeIndex;
          return (
            <chakra.button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`${locale === 'hi' ? 'बैनर' : 'Banner'} ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              h="7px"
              w={active ? '22px' : '7px'}
              borderRadius="full"
              bg={active ? '#E87919' : '#12365B'}
              opacity={active ? 1 : 0.25}
              cursor="pointer"
              transition="width 240ms ease, opacity 200ms ease, background-color 200ms ease"
              _hover={{ opacity: active ? 1 : 0.55 }}
              _focusVisible={{ outline: '2px solid #12365B', outlineOffset: '2px' }}
            />
          );
        })}
      </HStack>

      <chakra.button
        type="button"
        aria-label={locale === 'hi' ? 'अगली स्लाइड' : 'Next slide'}
        onClick={goNext}
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        w="28px"
        h="28px"
        borderRadius="full"
        borderWidth="1px"
        borderColor="#E2E8F0"
        bg="#FFFFFF"
        color="#12365B"
        cursor="pointer"
        transition="all 150ms ease"
        _hover={{ bg: '#FFF3E5', color: '#E87919', borderColor: '#E87919' }}
        _focusVisible={{ outline: '2px solid #12365B', outlineOffset: '2px' }}
      >
        <LuChevronRight size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
      </chakra.button>

      <chakra.button
        type="button"
        aria-pressed={isPaused}
        aria-label={
          isPaused
            ? locale === 'hi'
              ? 'स्लाइडशो चलाएं'
              : 'Play slideshow'
            : locale === 'hi'
              ? 'स्लाइडशो रोकें'
              : 'Pause slideshow'
        }
        onClick={() => setIsPaused((prev) => !prev)}
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        w="28px"
        h="28px"
        borderRadius="full"
        borderWidth="1px"
        borderColor="#E2E8F0"
        bg={isPaused ? '#FFF3E5' : '#FFFFFF'}
        color={isPaused ? '#E87919' : '#12365B'}
        cursor="pointer"
        transition="all 150ms ease"
        _hover={{ bg: '#FFF3E5', color: '#E87919', borderColor: '#E87919' }}
        _focusVisible={{ outline: '2px solid #12365B', outlineOffset: '2px' }}
      >
        {isPaused ? <LuPlay size={13} aria-hidden="true" /> : <LuPause size={13} aria-hidden="true" />}
      </chakra.button>
    </HStack>
  );

  const carouselViewport = (
    <Box
      aria-roledescription="carousel"
      aria-label={
        locale === 'hi'
          ? 'उमरवाड़ा ग्राम पंचायत मुख्य बैनर कैरोसेल'
          : 'Umarwada Gram Panchayat Banner Carousel'
      }
      w="full"
      h="full"
      display="flex"
      flexDirection="column"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          goPrev();
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          goNext();
        } else if (event.key === 'Home') {
          event.preventDefault();
          setActiveIndex(0);
        } else if (event.key === 'End') {
          event.preventDefault();
          setActiveIndex(totalSlides - 1);
        }
      }}
    >
      {/* Unified Full-Width Poster Viewport: 0px radius, no border, no shadow, no white side space */}
      <Box
        position="relative"
        w="full"
        overflow="hidden"
        bg="transparent"
        borderRadius="0px"
        borderWidth="0"
        boxShadow="none"
        tabIndex={0}
        _focusVisible={{ outline: '3px solid #12365B', outlineOffset: '-3px' }}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
          touchStartY.current = event.touches[0]?.clientY ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchStartX.current === null || touchStartY.current === null) return;
          const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
          const endY = event.changedTouches[0]?.clientY ?? touchStartY.current;
          const dx = touchStartX.current - endX;
          const dy = Math.abs(touchStartY.current - endY);
          touchStartX.current = null;
          touchStartY.current = null;
          if (Math.abs(dx) >= 36 && Math.abs(dx) > dy) {
            if (dx > 0) goNext();
            else goPrev();
          }
        }}
      >
        <Box
          display="flex"
          w="full"
          style={{
            transform: `translate3d(-${safeIndex * 100}%, 0, 0)`,
            transition: reduceMotion ? 'none' : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {CAROUSEL_IMAGES.map((slide, index) => (
            <Box
              key={slide.id}
              minW="100%"
              w="100%"
              flexShrink={0}
              bg="transparent"
              aspectRatio="3 / 2"
            >
              <chakra.img
                src={slide.src}
                alt={slide.alt}
                w="100%"
                h="auto"
                display="block"
                objectFit="contain"
                objectPosition="center"
                borderRadius="0px"
                opacity={1}
                loading="eager"
                decoding={index === 0 ? 'sync' : 'async'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                draggable={false}
              />
            </Box>
          ))}
        </Box>
      </Box>

      {/* Accessible Carousel Controls cleanly placed below image */}
      <Box position="relative" zIndex={1}>
        {carouselControls}
      </Box>

      <Text srOnly aria-live={effectivelyPaused ? 'polite' : 'off'}>
        {CAROUSEL_IMAGES[safeIndex]?.alt}
      </Text>
    </Box>
  );

  if (!leftContent) {
    return (
      <Box as="section" w="full" py={{ base: 3, md: 5 }}>
        <ResponsiveContainer py={0}>
          <Stack gap="0">{carouselViewport}</Stack>
        </ResponsiveContainer>
      </Box>
    );
  }

  return (
    <Box
      as="section"
      w="full"
      position="relative"
      overflow="hidden"
      zIndex={1}
      bg="transparent"
      style={{
        background:
          'linear-gradient(180deg, rgba(255, 243, 229, 0.42) 0%, rgba(253, 251, 247, 0) 100%)',
      }}
    >
      <ResponsiveContainer py={0}>
        <Box
          pt={CITIZEN_HERO_SPACING_CONFIG.paddingTop}
          pb={CITIZEN_HERO_SPACING_CONFIG.paddingBottom}
        >
          <Grid
            templateColumns={CITIZEN_HERO_IMAGE_CONFIG.gridTemplateColumns}
            gap={CITIZEN_HERO_SPACING_CONFIG.columnGap}
            alignItems="center"
          >
            {/* Left Column: Sharp Content */}
            <Flex
              direction="column"
              justifyContent="center"
              position="relative"
              zIndex={1}
              minW="0"
              className="gpdp-hero-enter"
            >
              {leftContent}
            </Flex>

            {/* Right Column: Sharp Full-Width Banner Carousel */}
            <Box
              minW="0"
              w="full"
              position="relative"
              pt={CITIZEN_HERO_IMAGE_CONFIG.imageOffsetY}
              borderRadius="0px"
              borderWidth="0"
              boxShadow="none"
            >
              {carouselViewport}
            </Box>
          </Grid>
        </Box>
      </ResponsiveContainer>
    </Box>
  );
}
