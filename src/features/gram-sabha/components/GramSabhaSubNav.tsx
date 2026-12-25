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
    <HStack as="nav" aria-label="Gram Sabha Sections" gap="3" flexWrap="wrap" pb="1">
      {items.map((item) => {
        const active = activeTab === item.id;
        return (
          <Box
            key={item.id}
            asChild
            px="3"
            py="1.5"
            borderRadius="md"
            fontSize="sm"
            fontWeight="semibold"
            textDecoration="none"
            bg={active ? 'citizen.surfaceGreen' : 'transparent'}
            color={active ? 'action.primary' : 'fg.muted'}
            borderWidth="1px"
            borderColor={active ? 'citizen.borderGreen' : 'transparent'}
            _hover={{ bg: 'citizen.surfaceGreen', color: 'action.primary' }}
            aria-current={active ? 'page' : undefined}
          >
            <Link to={item.href}>{item.label}</Link>
          </Box>
        );
      })}
    </HStack>
  );
}
