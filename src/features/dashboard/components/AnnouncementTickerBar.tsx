import { Box, Flex, HStack, Text } from '@chakra-ui/react';
import { LuChevronLeft, LuChevronRight, LuMegaphone, LuPause, LuPlay } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useTranslations } from '@/i18n/I18nContext';
import { useMemo, useState } from 'react';
import { ROUTES } from '@/config/routes.config';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale, Notice } from '@/types';
import { formatDate } from '@/utils/format-date';

export interface AnnouncementTickerBarProps {
  notices: readonly Notice[];
  importantAnnouncement: Notice | null;
  locale: AppLocale;
}

/**
 * Continuous sliding Important Announcement banner directly under the Citizen Hero.
 * Supports keyboard/hover pause, manual prev/pause/next controls, localized notices,
 * prefers-reduced-motion compliance, and click-through to notice details.
 */
export function AnnouncementTickerBar({
  notices,
  importantAnnouncement,
  locale,
}: AnnouncementTickerBarProps) {
  const tCitizen = useTranslations('citizen');
  const tCommon = useTranslations('common');

  const [manualPaused, setManualPaused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const items = useMemo(() => {
    const map = new Map<string, Notice>();
    if (importantAnnouncement) {
      map.set(importantAnnouncement.id, importantAnnouncement);
    }
    for (const notice of notices) {
      if (!map.has(notice.id)) {
        map.set(notice.id, notice);
      }
    }
    return Array.from(map.values()).slice(0, 5);
  }, [importantAnnouncement, notices]);

  if (items.length === 0) {
    return null;
  }

  const safeIndex = selectedIndex % items.length;
  const activeNotice = items[safeIndex]!;
  const orderedItems = [...items.slice(safeIndex), ...items.slice(0, safeIndex)];

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev + 1) % items.length);
  };

  return (
    <Box
      as="section"
      aria-label={tCitizen('importantAnnouncement')}
      className="gpdp-ticker-wrapper"
      bg="#FFF3E5"
      borderWidth="1px"
      borderColor="#F5D0AD"
      borderRadius="12px"
      px={{ base: '3', md: '4' }}
      py={{ base: '2.5', md: '2.5' }}
      boxShadow="0 1px 4px rgba(232, 121, 25, 0.08)"
      role="region"
    >
      <Flex
        alignItems={{ base: 'stretch', md: 'center' }}
        justifyContent="space-between"
        direction={{ base: 'column', md: 'row' }}
        gap={{ base: '2.5', md: '3' }}
      >
        {/* Left: Warm Saffron Label Badge */}
        <HStack justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="2" minW="0" flexShrink={0}>
          <HStack
            gap="1.5"
            bg="#E87919"
            color="#FFFFFF"
            px={{ base: '2.5', md: '3' }}
            py="1.5"
            borderRadius="full"
            fontSize={{ base: '0.75rem', md: '0.8125rem' }}
            fontWeight="700"
            whiteSpace="nowrap"
            flexShrink={0}
          >
            <LuMegaphone size={16} strokeWidth={ICON_STROKE_WIDTH} color="#FFFFFF" aria-hidden="true" />
            <span>{tCitizen('importantAnnouncement')}</span>
          </HStack>

          {/* Mobile compact controls row */}
          <HStack display={{ base: 'flex', md: 'none' }} gap="1">
            <TickerControlButton
              label={tCitizen('announcementPrev')}
              onClick={handlePrev}
              icon={<LuChevronLeft size={16} strokeWidth={ICON_STROKE_WIDTH} />}
            />
            <TickerControlButton
              label={manualPaused ? tCitizen('announcementPlay') : tCitizen('announcementPause')}
              onClick={() => setManualPaused((prev) => !prev)}
              icon={
                manualPaused ? (
                  <LuPlay size={15} strokeWidth={ICON_STROKE_WIDTH} />
                ) : (
                  <LuPause size={15} strokeWidth={ICON_STROKE_WIDTH} />
                )
              }
            />
            <TickerControlButton
              label={tCitizen('announcementNext')}
              onClick={handleNext}
              icon={<LuChevronRight size={16} strokeWidth={ICON_STROKE_WIDTH} />}
            />
          </HStack>
        </HStack>

        {/* Center: Mobile Full Readable Announcement + Desktop Smooth RTL Ticker */}
        <Box flex="1" minW="0">
          {/* Mobile comfortable full text view */}
          <Box display={{ base: 'block', md: 'none' }}>
            <Box
              asChild
              display="block"
              color="#7C3A06"
              fontWeight="600"
              fontSize="0.875rem"
              lineHeight="1.55"
              textDecoration="none"
              _hover={{ textDecoration: 'underline' }}
            >
              <Link to={ROUTES.CITIZEN.NOTICE_DETAIL(activeNotice.id)}>
                {activeNotice.title[locale]} ({formatDate(activeNotice.publishedAt, { locale })})
              </Link>
            </Box>
          </Box>

          {/* Desktop/Tablet continuous CSS keyframe horizontal sliding bar */}
          <Box
            display={{ base: 'none', md: 'block' }}
            overflow="hidden"
            position="relative"
            w="full"
          >
            <Box
              key={`${locale}-${safeIndex}`}
              className="gpdp-ticker-track"
              data-paused={manualPaused ? 'true' : 'false'}
            >
              {orderedItems.map((notice) => (
                <TickerNoticeItem key={`primary-${notice.id}`} notice={notice} locale={locale} />
              ))}
              {/* Duplicate track is strictly decorative for seamless continuous loop */}
              <Box display="inline-flex" alignItems="center" aria-hidden="true">
                {orderedItems.map((notice) => (
                  <TickerNoticeItem
                    key={`dup-${notice.id}`}
                    notice={notice}
                    locale={locale}
                    decorative
                  />
                ))}
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Right: Desktop Previous, Pause/Play, Next & View All */}
        <HStack gap="1.5" flexShrink={0} display={{ base: 'none', md: 'flex' }}>
          <TickerControlButton
            label={tCitizen('announcementPrev')}
            onClick={handlePrev}
            icon={<LuChevronLeft size={16} strokeWidth={ICON_STROKE_WIDTH} />}
          />
          <TickerControlButton
            label={manualPaused ? tCitizen('announcementPlay') : tCitizen('announcementPause')}
            onClick={() => setManualPaused((prev) => !prev)}
            icon={
              manualPaused ? (
                <LuPlay size={15} strokeWidth={ICON_STROKE_WIDTH} />
              ) : (
                <LuPause size={15} strokeWidth={ICON_STROKE_WIDTH} />
              )
            }
          />
          <TickerControlButton
            label={tCitizen('announcementNext')}
            onClick={handleNext}
            icon={<LuChevronRight size={16} strokeWidth={ICON_STROKE_WIDTH} />}
          />
          <Box
            asChild
            ms="1"
            px="2.5"
            py="1"
            borderRadius="full"
            bg="#FFFFFF"
            borderWidth="1px"
            borderColor="#F5D0AD"
            color="#9A4205"
            fontSize="0.75rem"
            fontWeight="700"
            whiteSpace="nowrap"
            textDecoration="none"
            _hover={{ bg: '#FDE8D0', borderColor: '#E87919' }}
            _focusVisible={{ outline: '3px solid #12365B', outlineOffset: '3px' }}
          >
            <Link to={ROUTES.CITIZEN.NOTICES}>{tCommon('viewAll')}</Link>
          </Box>
        </HStack>
      </Flex>
    </Box>
  );
}

function TickerNoticeItem({
  notice,
  locale,
  decorative = false,
}: {
  notice: Notice;
  locale: AppLocale;
  decorative?: boolean;
}) {
  return (
    <HStack gap="3" pe="8" whiteSpace="nowrap" flexShrink={0}>
      <Box
        asChild
        color="#7C3A06"
        fontWeight="600"
        fontSize="0.9375rem"
        textDecoration="none"
        _hover={{ textDecoration: 'underline' }}
        _focusVisible={{ outline: '3px solid #12365B', outlineOffset: '3px' }}
      >
        <Link
          to={ROUTES.CITIZEN.NOTICE_DETAIL(notice.id)}
          tabIndex={decorative ? -1 : undefined}
        >
          {notice.title[locale]}
        </Link>
      </Box>
      <Text fontSize="0.8125rem" color="#9A4205" opacity={0.85}>
        ({formatDate(notice.publishedAt, { locale })})
      </Text>
      <Text color="#E87919" opacity={0.65} aria-hidden="true">
        •
      </Text>
    </HStack>
  );
}

function TickerControlButton({
  label,
  onClick,
  icon,
}: {
  label: string;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  return (
    <Box
      asChild
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      w="32px"
      h="32px"
      borderRadius="full"
      bg="#FFFFFF"
      borderWidth="1px"
      borderColor="#F5D0AD"
      color="#9A4205"
      cursor="pointer"
      transition="background-color 150ms ease, border-color 150ms ease"
      _hover={{ bg: '#FDE8D0', borderColor: '#E87919' }}
      _focusVisible={{ outline: '3px solid #12365B', outlineOffset: '3px' }}
    >
      <button type="button" aria-label={label} onClick={onClick}>
        {icon}
      </button>
    </Box>
  );
}
