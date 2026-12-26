import { Box, HStack } from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/i18n/I18nContext';
import { ROUTES } from '@/config/routes.config';
import type { AppLocale } from '@/types';

export interface GramSabhaSubNavProps {
  activeTab: 'upcoming' | 'suggestion' | 'decisions';
  meetingId?: string;
}

export function GramSabhaSubNav({ activeTab, meetingId = 'mtg-401' }: GramSabhaSubNavProps) {
  const locale = useLocale() as AppLocale;

  const items = [
    {
      id: 'upcoming' as const,
      href: ROUTES.CITIZEN.GRAM_SABHA,
      label: locale === 'hi' ? '1. आगामी बैठक व एजेंडा' : '1. Upcoming Meeting & Agenda',
    },
    {
      id: 'suggestion' as const,
      href: ROUTES.CITIZEN.GRAM_SABHA_SUGGESTION(meetingId),
      label: locale === 'hi' ? '2. सुझाव भेजें व स्थिति' : '2. Submit Suggestion & Status',
    },
    {
      id: 'decisions' as const,
      href: ROUTES.CITIZEN.GRAM_SABHA_DECISIONS,
      label: locale === 'hi' ? '3. पिछली बैठकें व निर्णय' : '3. Past Meetings & Decisions',
    },
  ];

  return (
    <HStack
      as="nav"
      aria-label="Gram Sabha Sections"
      gap="2.5"
      flexWrap="wrap"
      bg="#FFFFFF"
      borderWidth="1px"
      borderColor="#E2E8F0"
      borderRadius="12px"
      p="2"
      boxShadow="0 2px 6px rgba(18, 54, 91, 0.04)"
    >
      {items.map((item) => {
        const active = activeTab === item.id;
        return (
          <Box
            key={item.id}
            asChild
            px="3.5"
            py="2"
            borderRadius="8px"
            fontSize="0.875rem"
            fontWeight={active ? '700' : '600'}
            textDecoration="none"
            bg={active ? '#FFF3E5' : 'transparent'}
            color={active ? '#C9610D' : '#12365B'}
            borderWidth="1px"
            borderColor={active ? '#E87919' : 'transparent'}
            transition="background-color 150ms ease, color 150ms ease, border-color 150ms ease"
            _hover={{
              bg: active ? '#FDE8D0' : '#EAF2F8',
              color: active ? '#C9610D' : '#12365B',
            }}
            aria-current={active ? 'page' : undefined}
          >
            <Link to={item.href}>{item.label}</Link>
          </Box>
        );
      })}
    </HStack>
  );
}
