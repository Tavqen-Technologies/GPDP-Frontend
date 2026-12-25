import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { LuArrowRight, LuChevronLeft, LuChevronRight, LuPause, LuPlay } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { usePreferenceStore } from '@/store';
import { JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';
import type { HeroSlide } from '@/types/heroCarousel';

export interface HeroCarouselProps {
  slides: readonly HeroSlide[];
  locale: AppLocale;
  onProtectedAction: (href: string, label: string) => void;
  autoPlayIntervalMs?: number;
}

export function HeroCarousel({
  slides,
  locale,
  onProtectedAction,
  autoPlayIntervalMs = 5000,
}: HeroCarouselProps) {
  const reducedMotionPref = usePreferenceStore((state) => state.reducedMotion);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const totalSlides = slides.length;
  const safeIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;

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
    const handleVisibility = () => {
      setIsTabHidden(document.hidden);
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const effectivelyPaused =
    isPaused || isHovered || isFocused || isTabHidden || reducedMotionPref || prefersReducedMotion;

  useEffect(() => {
    if (effectivelyPaused || totalSlides <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, autoPlayIntervalMs);
    return () => window.clearInterval(timer);
  }, [autoPlayIntervalMs, effectivelyPaused, totalSlides]);

  if (totalSlides === 0) {
    return null;
  }

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  };

  const handleScrollToServices = (targetHref: string) => {
    if (typeof document === 'undefined') return;
    const id = targetHref.startsWith('#') ? targetHref.slice(1) : targetHref;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotionPref || prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const currentSlide = slides[safeIndex]!;

  return (
    <Box
      as="section"
      aria-roledescription="carousel"
      aria-label={locale === 'hi' ? 'ग्राम पंचायत मुख्य सेवा बैनर' : 'Gram Panchayat Featured Banners'}
      position="relative"
      w="full"
      h={{ base: '275px', sm: '300px', md: '330px', lg: '400px', xl: '416px' }}
      borderRadius={{ base: '12px', md: '14px', lg: '18px' }}
      overflow="hidden"
      bg="#071C38"
      boxShadow={JIVNARA_SHADOWS.cardAndKpi}
      tabIndex={0}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrev();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goNext();
        }
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const startX = touchStartX.current;
        const endX = e.changedTouches[0]?.clientX;
        touchStartX.current = null;
        if (startX == null || endX == null) return;
        const delta = endX - startX;
        if (Math.abs(delta) >= 45) {
          if (delta > 0) goPrev();
          else goNext();
        }
      }}
      _focusVisible={{
        outline: '3px solid #1263AC',
        outlineOffset: '3px',
      }}
    >
      {/* Background Photo Slides Layer */}
      {slides.map((slide, idx) => {
        const isActive = idx === safeIndex;
        return (
          <Box
            key={slide.id}
            position="absolute"
            inset="0"
            opacity={isActive ? 1 : 0}
            zIndex={isActive ? 1 : 0}
            pointerEvents={isActive ? 'auto' : 'none'}
            transition={reducedMotionPref || prefersReducedMotion ? 'none' : 'opacity 450ms ease'}
            aria-hidden={!isActive}
          >
            <img
              src={slide.image}
              alt={slide.alt[locale]}
              loading="eager"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center center',
              }}
            />

            {/* Left-to-Right Navy Gradient Overlay */}
            <Box
              position="absolute"
              inset="0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(7, 28, 56, 0.84) 0%, rgba(7, 28, 56, 0.62) 38%, rgba(7, 28, 56, 0.22) 72%, rgba(7, 28, 56, 0.06) 100%)',
              }}
            />

            {/* Left Content Overlay */}
            <Flex
              position="relative"
              zIndex={2}
              h="full"
              alignItems="center"
              pl={{ base: '52px', sm: '56px', md: '62px', lg: '68px' }}
              pr={{ base: '52px', sm: '56px', md: '62px', lg: '68px' }}
              py={{ base: '16px', md: '24px' }}
            >
              <Stack gap={{ base: '2', md: '3' }} maxW="560px" alignItems="flex-start">
                {slide.badgeLabel ? (
                  <Text
                    fontSize={{ base: '0.75rem', md: '0.8125rem' }}
                    fontWeight="600"
                    color="#E2E8F0"
                    letterSpacing="0.02em"
                    bg="rgba(255, 255, 255, 0.14)"
                    borderWidth="1px"
                    borderColor="rgba(255, 255, 255, 0.24)"
                    px="3"
                    py="0.5"
                    borderRadius="full"
                  >
                    {slide.badgeLabel[locale]}
                  </Text>
                ) : null}

                <Text
                  as={idx === 0 ? 'h1' : 'h2'}
                  fontSize={{ base: '1.375rem', sm: '1.625rem', md: '2rem', lg: '2.625rem', xl: '2.875rem' }}
                  fontWeight="700"
                  color="#FFFFFF"
                  lineHeight="1.16"
                >
                  {slide.title[locale]}
                </Text>

                <Text
                  fontSize={{ base: '0.8125rem', sm: '0.9375rem', md: '1rem', lg: '1.125rem' }}
                  color="#F1F5F9"
                  lineHeight="1.48"
                  maxW="520px"
                  lineClamp={{ base: 2, md: 3 }}
                >
                  {slide.description[locale]}
                </Text>

                <Box pt={{ base: '0.5', md: '1' }}>
                  {slide.actionType === 'scroll' ? (
                    <Flex
                      as="button"
                      // @ts-expect-error Chakra Flex supports native button type
                      type="button"
                      onClick={() => handleScrollToServices(slide.ctaLink)}
                      display="inline-flex"
                      alignItems="center"
                      gap="2"
                      bg="#1464C0"
                      color="#FFFFFF"
                      px={{ base: '4', md: '5' }}
                      h={{ base: '40px', md: '46px', lg: '48px' }}
                      borderRadius="10px"
                      fontSize={{ base: '0.875rem', md: '0.9375rem' }}
                      fontWeight="600"
                      cursor="pointer"
                      transition="background-color 150ms ease, transform 150ms ease"
                      _hover={{ bg: '#0E52A0', transform: 'translateY(-1px)' }}
                      _focusVisible={{ outline: '3px solid #FFFFFF', outlineOffset: '2px' }}
                    >
                      <span>{slide.ctaText[locale]}</span>
                      <LuArrowRight size={17} aria-hidden="true" />
                    </Flex>
                  ) : slide.actionType === 'authGuard' ? (
                    <Flex
                      as="button"
                      // @ts-expect-error Chakra Flex supports native button type
                      type="button"
                      onClick={() => onProtectedAction(slide.ctaLink, slide.ctaText[locale])}
                      display="inline-flex"
                      alignItems="center"
                      gap="2"
                      bg="#1464C0"
                      color="#FFFFFF"
                      px={{ base: '4', md: '5' }}
                      h={{ base: '40px', md: '46px', lg: '48px' }}
                      borderRadius="10px"
                      fontSize={{ base: '0.875rem', md: '0.9375rem' }}
                      fontWeight="600"
                      cursor="pointer"
                      transition="background-color 150ms ease, transform 150ms ease"
                      _hover={{ bg: '#0E52A0', transform: 'translateY(-1px)' }}
                      _focusVisible={{ outline: '3px solid #FFFFFF', outlineOffset: '2px' }}
                    >
                      <span>{slide.ctaText[locale]}</span>
                      <LuArrowRight size={17} aria-hidden="true" />
                    </Flex>
                  ) : (
                    <Flex
                      asChild
                      display="inline-flex"
                      alignItems="center"
                      gap="2"
                      bg="#1464C0"
                      color="#FFFFFF"
                      px={{ base: '4', md: '5' }}
                      h={{ base: '40px', md: '46px', lg: '48px' }}
                      borderRadius="10px"
                      fontSize={{ base: '0.875rem', md: '0.9375rem' }}
                      fontWeight="600"
                      textDecoration="none"
                      transition="background-color 150ms ease, transform 150ms ease"
                      _hover={{ bg: '#0E52A0', transform: 'translateY(-1px)' }}
                      _focusVisible={{ outline: '3px solid #FFFFFF', outlineOffset: '2px' }}
                    >
                      <Link to={slide.ctaLink}>
                        <span>{slide.ctaText[locale]}</span>
                        <LuArrowRight size={17} aria-hidden="true" />
                      </Link>
                    </Flex>
                  )}
                </Box>
              </Stack>
            </Flex>
          </Box>
        );
      })}

      {/* Pause / Play Control (Top Right) */}
      <Flex
        as="button"
        // @ts-expect-error Chakra Flex supports native button type
        type="button"
        onClick={() => setIsPaused((prev) => !prev)}
        aria-label={
          isPaused
            ? locale === 'hi'
              ? 'स्लाइडशो चलाएं'
              : 'Resume slideshow'
            : locale === 'hi'
              ? 'स्लाइडशो रोकें'
              : 'Pause slideshow'
        }
        aria-pressed={isPaused}
        position="absolute"
        top={{ base: '10px', md: '14px' }}
        right={{ base: '10px', md: '14px' }}
        zIndex={4}
        w="38px"
        h="38px"
        borderRadius="full"
        bg="rgba(7, 28, 56, 0.56)"
        color="#FFFFFF"
        borderWidth="1px"
        borderColor="rgba(255, 255, 255, 0.28)"
        alignItems="center"
        justifyContent="center"
        cursor="pointer"
        _hover={{ bg: 'rgba(7, 28, 56, 0.8)' }}
        _focusVisible={{ outline: '2px solid #FFFFFF', outlineOffset: '2px' }}
      >
        {isPaused ? (
          <LuPlay size={16} aria-hidden="true" />
        ) : (
          <LuPause size={16} aria-hidden="true" />
        )}
      </Flex>

      {/* Vertically Centered Left / Right Arrows (min 44x44px touch target) */}
      {totalSlides > 1 ? (
        <>
          <Flex
            as="button"
            // @ts-expect-error Chakra Flex supports native button type
            type="button"
            onClick={goPrev}
            aria-label={locale === 'hi' ? 'पिछली स्लाइड' : 'Previous slide'}
            position="absolute"
            left={{ base: '6px', md: '12px' }}
            top="50%"
            transform="translateY(-50%)"
            zIndex={4}
            minW="44px"
            minH="44px"
            w="44px"
            h="44px"
            borderRadius="full"
            bg="rgba(7, 28, 56, 0.56)"
            color="#FFFFFF"
            borderWidth="1px"
            borderColor="rgba(255, 255, 255, 0.28)"
            alignItems="center"
            justifyContent="center"
            cursor="pointer"
            _hover={{ bg: 'rgba(7, 28, 56, 0.82)' }}
            _focusVisible={{ outline: '2px solid #FFFFFF', outlineOffset: '2px' }}
          >
            <LuChevronLeft size={20} aria-hidden="true" />
          </Flex>

          <Flex
            as="button"
            // @ts-expect-error Chakra Flex supports native button type
            type="button"
            onClick={goNext}
            aria-label={locale === 'hi' ? 'अगली स्लाइड' : 'Next slide'}
            position="absolute"
            right={{ base: '6px', md: '12px' }}
            top="50%"
            transform="translateY(-50%)"
            zIndex={4}
            minW="44px"
            minH="44px"
            w="44px"
            h="44px"
            borderRadius="full"
            bg="rgba(7, 28, 56, 0.56)"
            color="#FFFFFF"
            borderWidth="1px"
            borderColor="rgba(255, 255, 255, 0.28)"
            alignItems="center"
            justifyContent="center"
            cursor="pointer"
            _hover={{ bg: 'rgba(7, 28, 56, 0.82)' }}
            _focusVisible={{ outline: '2px solid #FFFFFF', outlineOffset: '2px' }}
          >
            <LuChevronRight size={20} aria-hidden="true" />
          </Flex>
        </>
      ) : null}

      {/* Bottom-Center Pagination Dots & Active Pill Indicator */}
      {totalSlides > 1 ? (
        <HStack
          position="absolute"
          bottom={{ base: '12px', md: '16px' }}
          left="50%"
          transform="translateX(-50%)"
          zIndex={4}
          gap="2"
          bg="rgba(7, 28, 56, 0.42)"
          px="3"
          py="1.5"
          borderRadius="full"
          role="tablist"
          aria-label={locale === 'hi' ? 'स्लाइड संकेतक' : 'Slide indicators'}
        >
          {slides.map((slide, idx) => {
            const active = idx === safeIndex;
            return (
              <Box
                key={slide.id}
                as="button"
                // @ts-expect-error Chakra Box supports native button type
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`${locale === 'hi' ? 'स्लाइड' : 'Slide'} ${idx + 1}: ${slide.title[locale]}`}
                onClick={() => setActiveIndex(idx)}
                h="8px"
                w={active ? '26px' : '8px'}
                borderRadius="full"
                bg={active ? '#FFFFFF' : 'rgba(255, 255, 255, 0.52)'}
                cursor="pointer"
                transition="width 250ms ease, background-color 200ms ease"
                _hover={{ bg: active ? '#FFFFFF' : 'rgba(255, 255, 255, 0.82)' }}
                _focusVisible={{ outline: '2px solid #FFFFFF', outlineOffset: '2px' }}
              />
            );
          })}
        </HStack>
      ) : null}

      {/* Non-noisy polite live region when user interacts manually */}
      <Text srOnly aria-live={effectivelyPaused ? 'polite' : 'off'}>
        {currentSlide.title[locale]}
      </Text>
    </Box>
  );
}
