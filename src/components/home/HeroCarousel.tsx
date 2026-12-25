import { Box, chakra, HStack, Stack, Text } from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';
import { LuPause, LuPlay } from 'react-icons/lu';
import { usePreferenceStore } from '@/store';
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
}

export function HeroCarousel({ locale, autoPlayIntervalMs = 5000 }: HeroCarouselProps) {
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

  return (
    <Box
      as="section"
      aria-roledescription="carousel"
      aria-label={
        locale === 'hi'
          ? 'उमरवाड़ा ग्राम पंचायत मुख्य बैनर कैरोसेल'
          : 'Umarwada Gram Panchayat Banner Carousel'
      }
      w="full"
      bg="#FDFBF7"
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
      <Stack gap="2" w="full">
        {/* Image-Only Viewport (zero overlays, zero cropping, natural 3:2 aspect ratio) */}
        <Box
          position="relative"
          w="full"
          overflow="hidden"
          bg="#FDFBF7"
          borderBottomWidth="1px"
          borderColor="#DCE5EE"
          tabIndex={0}
          _focusVisible={{ outline: '3px solid #0F3D6E', outlineOffset: '-3px' }}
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
              transition: reduceMotion ? 'none' : 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {CAROUSEL_IMAGES.map((slide, index) => (
              <Box key={slide.id} minW="100%" w="100%" flexShrink={0}>
                <chakra.img
                  src={slide.src}
                  alt={slide.alt}
                  w="100%"
                  h="auto"
                  maxH={{ lg: '680px', xl: '740px', '2xl': '820px' }}
                  mx="auto"
                  display="block"
                  objectFit="contain"
                  loading="eager"
                  decoding={index === 0 ? 'sync' : 'async'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  draggable={false}
                />
              </Box>
            ))}
          </Box>
        </Box>

        {/* Minimal Indicators & Accessible Pause/Play Control Outside the Image */}
        <HStack justifyContent="center" alignItems="center" gap="3" py="1" px="4">
          <HStack
            gap="2"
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
                  h="8px"
                  w={active ? '24px' : '8px'}
                  borderRadius="full"
                  bg={active ? '#E65100' : '#0F3D6E'}
                  opacity={active ? 1 : 0.28}
                  cursor="pointer"
                  transition="width 240ms ease, opacity 200ms ease, background-color 200ms ease"
                  _hover={{ opacity: active ? 1 : 0.6 }}
                  _focusVisible={{ outline: '2px solid #0F3D6E', outlineOffset: '2px' }}
                />
              );
            })}
          </HStack>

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
            borderColor="#DCE5EE"
            bg={isPaused ? '#FFF2E6' : '#FFFFFF'}
            color={isPaused ? '#E65100' : '#0F3D6E'}
            cursor="pointer"
            _hover={{ bg: '#FFF2E6', color: '#E65100', borderColor: '#E65100' }}
            _focusVisible={{ outline: '2px solid #0F3D6E', outlineOffset: '2px' }}
          >
            {isPaused ? <LuPlay size={13} aria-hidden="true" /> : <LuPause size={13} aria-hidden="true" />}
          </chakra.button>
        </HStack>
      </Stack>

      <Text srOnly aria-live={effectivelyPaused ? 'polite' : 'off'}>
        {CAROUSEL_IMAGES[safeIndex]?.alt}
      </Text>
    </Box>
  );
}
