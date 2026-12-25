import { Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { LuClipboardList, LuFilePenLine, LuSearch } from 'react-icons/lu';
import { useTranslations } from '@/i18n/I18nContext';
import { VoiceInputButton } from '@/components/accessibility';
import { SearchBar } from '@/components/data-display/search-bar';
import { AppButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import type { CitizenSearchPayload } from '@/features/dashboard/services/dashboard.service';
import { ICON_SIZES, ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale } from '@/types';

export interface HomeSearchActionsProps {
  locale: AppLocale;
  searchInput: string;
  onSearchChange: (next: string) => void;
  debouncedQuery: string;
  isSearching: boolean;
  searchResults?: CitizenSearchPayload;
  onProtectedAction: (href: string, label: string) => void;
  variant?: 'default' | 'hero';
  SearchResultGroupComponent: React.ComponentType<{
    heading: string;
    items: Array<{ id: string; label: string; href: string }>;
  }>;
}

export function HomeSearchActions({
  locale,
  searchInput,
  onSearchChange,
  debouncedQuery,
  isSearching,
  searchResults,
  onProtectedAction,
  variant = 'default',
  SearchResultGroupComponent,
}: HomeSearchActionsProps) {
  const isHero = variant === 'hero';
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tCitizen = useTranslations('citizen');

  const hasAnySearchResults =
    searchResults &&
    (searchResults.notices.length > 0 ||
      searchResults.schemes.length > 0 ||
      searchResults.meetings.length > 0 ||
      searchResults.complaints.length > 0 ||
      searchResults.projects.length > 0 ||
      searchResults.services.length > 0);

  return (
    <Stack gap="3">
      <Flex
        direction={isHero ? 'column' : { base: 'column', lg: 'row' }}
        alignItems={isHero ? 'stretch' : { base: 'stretch', lg: 'center' }}
        gap={{ base: '3', lg: isHero ? '3' : '3.5' }}
        w="full"
      >
        {/* Full-Width / Flexible Search Bar (~56px height in hero, wraps cleanly below 350px) */}
        <Flex
          flex={isHero ? 'none' : '1'}
          w={isHero ? 'full' : undefined}
          minW="0"
          bg="#FFFFFF"
          color="#172B3A"
          borderRadius="12px"
          borderWidth="1px"
          borderColor="#E2E8F0"
          minH={{ base: '50px', md: isHero ? '54px' : '62px' }}
          px={{ base: '2', md: '2.5' }}
          py="1.5"
          alignItems="center"
          justifyContent="flex-end"
          flexWrap={{ base: 'wrap', sm: 'nowrap' }}
          gap="2"
          boxShadow="0 2px 8px rgba(18, 54, 91, 0.06)"
          _focusWithin={{ borderColor: '#12365B', boxShadow: '0 0 0 2px rgba(18, 54, 91, 0.12)' }}
        >
          <Box flex="1 1 135px" minW="0">
            <SearchBar
              embedded
              label={tCitizen('globalSearchLabel')}
              value={searchInput}
              onChange={onSearchChange}
              placeholder={tCitizen('globalSearchPlaceholder')}
              loading={isSearching}
            />
          </Box>
          <VoiceInputButton
            compact
            locale={locale}
            onTranscript={(transcript) => onSearchChange(transcript)}
          />
          <Box flexShrink={0}>
            <AppButton
              variant="primary"
              size="md"
              startIcon={<LuSearch size={18} strokeWidth={ICON_STROKE_WIDTH} />}
              onClick={() => onSearchChange(searchInput.trim())}
            >
              {tCommon('search')}
            </AppButton>
          </Box>
        </Flex>

        {/* Quick Action Buttons */}
        <SimpleGrid
          gridTemplateColumns={
            isHero
              ? { base: '1fr', sm: 'auto auto' }
              : { base: 'repeat(auto-fit, minmax(145px, 1fr))', lg: 'auto auto' }
          }
          justifyContent={isHero ? 'flex-start' : undefined}
          gap="2.5"
          flexShrink={0}
          w={isHero ? { base: 'full', sm: 'fit-content' } : { base: 'full', lg: 'auto' }}
        >
          <AppButton
            variant="primary"
            size="md"
            startIcon={<LuFilePenLine size={18} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => onProtectedAction(ROUTES.CITIZEN.COMPLAINT_NEW, tNav('registerComplaint'))}
            style={
              isHero
                ? {
                    backgroundColor: '#E87919',
                    borderColor: '#E87919',
                    color: '#FFFFFF',
                  }
                : undefined
            }
          >
            {tNav('registerComplaint')}
          </AppButton>
          <AppButton
            variant="outline"
            size="md"
            startIcon={<LuClipboardList size={18} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => onProtectedAction(ROUTES.CITIZEN.COMPLAINTS, tNav('myComplaints'))}
            style={
              isHero
                ? {
                    backgroundColor: '#FFFFFF',
                    borderColor: '#12365B',
                    color: '#12365B',
                  }
                : undefined
            }
          >
            {tNav('myComplaints')}
          </AppButton>
        </SimpleGrid>
      </Flex>

      {/* Search Results Panel */}
      {debouncedQuery.length >= 2 && searchResults ? (
        <Box
          bg="bg.surface"
          color="fg.default"
          borderRadius="14px"
          p="4"
          borderWidth="1px"
          borderColor="#DCE5EE"
          boxShadow={JIVNARA_SHADOWS.searchAndButton}
        >
          {!hasAnySearchResults ? (
            <HStack gap="2" color="fg.muted">
              <LuSearch size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              <Text textStyle="bodySmall">{tCitizen('globalSearchEmpty')}</Text>
            </HStack>
          ) : (
            <Stack gap="3">
              {searchResults.notices.length > 0 ? (
                <SearchResultGroupComponent
                  heading={tNav('notices')}
                  items={searchResults.notices.map((n) => ({
                    id: n.id,
                    label: n.title[locale],
                    href: ROUTES.CITIZEN.NOTICE_DETAIL(n.id),
                  }))}
                />
              ) : null}
              {searchResults.schemes.length > 0 ? (
                <SearchResultGroupComponent
                  heading={tNav('schemes')}
                  items={searchResults.schemes.map((s) => ({
                    id: s.id,
                    label: s.title[locale],
                    href: ROUTES.CITIZEN.SCHEME_DETAIL(s.id),
                  }))}
                />
              ) : null}
              {searchResults.meetings.length > 0 ? (
                <SearchResultGroupComponent
                  heading={tNav('gramSabha')}
                  items={searchResults.meetings.map((m) => ({
                    id: m.id,
                    label: m.title[locale],
                    href: ROUTES.CITIZEN.GRAM_SABHA_DETAIL(m.id),
                  }))}
                />
              ) : null}
              {searchResults.complaints.length > 0 ? (
                <SearchResultGroupComponent
                  heading={tNav('complaints')}
                  items={searchResults.complaints.map((c) => ({
                    id: c.id,
                    label: `${c.ticketNumber} — ${c.title}`,
                    href: ROUTES.CITIZEN.COMPLAINT_DETAIL(c.id),
                  }))}
                />
              ) : null}
              {searchResults.projects.length > 0 ? (
                <SearchResultGroupComponent
                  heading={tNav('projects')}
                  items={searchResults.projects.map((p) => ({
                    id: p.id,
                    label: p.title[locale],
                    href: ROUTES.CITIZEN.PROJECT_DETAIL(p.id),
                  }))}
                />
              ) : null}
              {searchResults.services.length > 0 ? (
                <SearchResultGroupComponent
                  heading={tNav('localServices')}
                  items={searchResults.services.map((srv) => ({
                    id: srv.id,
                    label: `${srv.businessName} (${srv.ownerName})`,
                    href: ROUTES.CITIZEN.LOCAL_SERVICE_DETAIL(srv.id),
                  }))}
                />
              ) : null}
            </Stack>
          )}
        </Box>
      ) : null}
    </Stack>
  );
}
