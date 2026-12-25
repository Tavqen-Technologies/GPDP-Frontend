import { Badge, Box, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuCircleCheck, LuExternalLink, LuInfo, LuShare2 } from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { ReadAloudButton } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { SchemesBenefitsIllustration } from '@/components/common/ModuleIllustrations';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { AppAlert } from '@/components/feedback/alert';
import { ErrorState } from '@/components/feedback/error-state';
import { PageLoader } from '@/components/feedback/page-loader';
import { CheckboxField } from '@/components/forms/checkbox-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { SCHEME_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { shareOrCopyLink } from '@/features/citizen-shared';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { CITIZEN_PASTEL_BADGES, ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { formatDate } from '@/utils/format-date';
import { isSafeExternalUrl } from '@/utils/routes';
import { schemeService } from '../services/scheme.service';

export function SchemeDetailView({ schemeId }: { schemeId: string }) {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tSchemes = useTranslations('schemes');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [isResident, setIsResident] = useState(true);
  const [hasCategoryDoc, setHasCategoryDoc] = useState(false);
  const [checkedResult, setCheckedResult] = useState<'ELIGIBLE' | 'CHECK_DESK' | null>(null);

  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.public.schemeDetail(schemeId),
    queryFn: () => schemeService.getDetail(schemeId),
    enabled: mocksReady && Boolean(schemeId),
  });

  if (detailQuery.isLoading || !mocksReady) {
    return <PageLoader minHeight="50vh" label={tCommon('loading')} />;
  }

  if (detailQuery.isError || !detailQuery.data?.data) {
    return (
      <ResponsiveContainer>
        <ErrorState
          title={tErrors('genericTitle')}
          description={tErrors('api.notFound')}
          retryLabel={tCommon('retry')}
          onRetry={() => void detailQuery.refetch()}
        />
      </ResponsiveContainer>
    );
  }

  const scheme = detailQuery.data.data;
  const safeUrl = isSafeExternalUrl(scheme.officialUrl) ? scheme.officialUrl : null;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          compact
          title={scheme.title[locale]}
          subtitle={scheme.summary[locale]}
          iconKey="schemes"
          gradient="linear-gradient(120deg, #DDF3FF, #E0E7FF, #EDF6FF)"
          illustration={<SchemesBenefitsIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tSchemes('title'), href: ROUTES.CITIZEN.SCHEMES },
            { label: scheme.title[locale] },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.SCHEMES }}
          actions={
            <HStack gap="2" flexWrap="wrap">
              <ReadAloudButton targetId="scheme-readable-content" locale={locale} size="sm" />
              <AppButton
                size="sm"
                variant="outline"
                startIcon={<LuShare2 size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
                onClick={() =>
                  void shareOrCopyLink({
                    title: scheme.title[locale],
                    copiedMessage: tCommon('linkCopied'),
                  })
                }
              >
                {tCommon('share')}
              </AppButton>
            </HStack>
          }
        />

        {/* Hero Summary White Card with 3 Soft Green Tiles (PDF Pages 08 & 21) */}
        <BaseCard>
          <Stack gap="4" id="scheme-readable-content">
            <HStack gap="2" flexWrap="wrap">
              <Badge
                bg={CITIZEN_PASTEL_BADGES.green.bg}
                color={CITIZEN_PASTEL_BADGES.green.color}
                size="sm"
                borderRadius="full"
                px="2.5"
              >
                {SCHEME_CATEGORY_LABELS[scheme.category][locale]}
              </Badge>
              <Badge
                bg={CITIZEN_PASTEL_BADGES.blue.bg}
                color={CITIZEN_PASTEL_BADGES.blue.color}
                size="sm"
                borderRadius="full"
                px="2.5"
              >
                {scheme.department[locale]}
              </Badge>
              {scheme.schemeLevel ? (
                <Badge bg="#EDE9FE" color="#6D28D9" size="sm" borderRadius="full" px="2.5">
                  {scheme.schemeLevel === 'CENTRAL'
                    ? locale === 'hi'
                      ? 'केंद्र सरकार'
                      : 'Central Govt'
                    : locale === 'hi'
                      ? 'राज्य सरकार'
                      : 'State Govt'}
                </Badge>
              ) : null}
              {scheme.lastVerifiedAt ? (
                <Badge bg="#F1F5F9" color="#475569" size="sm" borderRadius="full" px="2.5">
                  {locale === 'hi' ? 'सत्यापित:' : 'Last verified:'}{' '}
                  {formatDate(scheme.lastVerifiedAt, { locale })}
                </Badge>
              ) : null}
            </HStack>

            <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
              <Box layerStyle="citizenGreenTile" textAlign="center">
                <Text fontSize={{ base: 'md', md: 'lg' }} fontWeight="bold" color="action.primary">
                  {scheme.benefitSummary[locale]}
                </Text>
                <Text textStyle="caption" color="fg.muted" mt="1">
                  {tSchemes('benefitsTitle')}
                </Text>
              </Box>

              <Box layerStyle="citizenGreenTile" textAlign="center">
                <Text fontSize={{ base: 'md', md: 'lg' }} fontWeight="bold" color="action.primary">
                  {scheme.deadline
                    ? formatDate(scheme.deadline, { locale })
                    : locale === 'hi'
                      ? 'ऑनलाइन / पंचायत'
                      : 'Online / Desk'}
                </Text>
                <Text textStyle="caption" color="fg.muted" mt="1">
                  {tSchemes('deadlineLabel')}
                </Text>
              </Box>

              <Box layerStyle="citizenGreenTile" textAlign="center">
                <Text fontSize={{ base: 'md', md: 'lg' }} fontWeight="bold" color="action.primary">
                  {locale === 'hi' ? 'आधिकारिक स्रोत' : 'Official Source'}
                </Text>
                <Text textStyle="caption" color="fg.muted" mt="1">
                  {scheme.sourceLabel[locale]}
                </Text>
              </Box>
            </SimpleGrid>

            {scheme.benefits.length > 0 ? (
              <Stack gap="1.5">
                {scheme.benefits.map((item, idx) => (
                  <HStack key={idx} gap="2" alignItems="flex-start">
                    <LuCircleCheck
                      size={16}
                      strokeWidth={ICON_STROKE_WIDTH}
                      color="var(--chakra-colors-action-primary)"
                      style={{ flexShrink: 0, marginTop: '2px' }}
                      aria-hidden="true"
                    />
                    <Text textStyle="bodySmall">{item[locale]}</Text>
                  </HStack>
                ))}
              </Stack>
            ) : null}
          </Stack>
        </BaseCard>

        {/* 2-Column Eligibility Checklist & Required Documents (PDF Pages 08 & 21) */}
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
          <BaseCard>
            <Stack gap="3">
              <Text as="h2" textStyle="heading4">
                {tSchemes('eligibilityTitle')}
              </Text>
              <Stack gap="2.5">
                {scheme.eligibilityConditions.map((item, idx) => (
                  <Box
                    key={idx}
                    p="3"
                    borderRadius="md"
                    borderWidth="1px"
                    borderColor="border.default"
                    bg="bg.surface"
                  >
                    <Text textStyle="bodySmall" fontWeight="medium">
                      {item[locale]}
                    </Text>
                  </Box>
                ))}
              </Stack>
            </Stack>
          </BaseCard>

          <BaseCard>
            <Stack gap="3">
              <Text as="h2" textStyle="heading4">
                {tSchemes('documentsTitle')}
              </Text>
              <Stack gap="2.5">
                {scheme.requiredDocuments.map((item, idx) => (
                  <Box
                    key={idx}
                    p="3"
                    borderRadius="md"
                    borderWidth="1px"
                    borderColor="border.default"
                    bg="bg.surface"
                  >
                    <Text textStyle="bodySmall" fontWeight="medium">
                      {item[locale]}
                    </Text>
                  </Box>
                ))}
              </Stack>
            </Stack>
          </BaseCard>
        </SimpleGrid>

        {/* 3-Column Application Steps (PDF Pages 08 & 21) */}
        <Stack gap="3">
          <Text as="h2" textStyle="heading4">
            {tSchemes('processTitle')}
          </Text>
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
            {scheme.applicationProcess.map((item, idx) => (
              <BaseCard key={idx}>
                <Stack gap="1.5">
                  <Text textStyle="label" fontWeight="bold" color="action.primary">
                    {idx + 1}.
                  </Text>
                  <Text textStyle="bodySmall">{item[locale]}</Text>
                </Stack>
              </BaseCard>
            ))}
          </SimpleGrid>
        </Stack>

        {safeUrl ? (
          <HStack gap="3" flexWrap="wrap">
            <AppLinkButton
              href={safeUrl}
              external
              variant="primary"
              startIcon={<LuExternalLink size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {tSchemes('officialPortalBtn')}
            </AppLinkButton>
          </HStack>
        ) : null}

        {/* Demo Eligibility Self-Check */}
        <BaseCard>
          <Stack gap="4">
            <Text as="h2" textStyle="heading4">
              {tSchemes('eligibilityCheckerTitle')}
            </Text>

            <CheckboxField
              name="demoResidentCheck"
              label={
                locale === 'hi'
                  ? 'ग्राम पंचायत क्षेत्र का स्थायी निवासी हूँ'
                  : 'Permanent resident of the Gram Panchayat'
              }
              checked={isResident}
              onCheckedChange={setIsResident}
            />
            <CheckboxField
              name="demoCategoryCheck"
              label={
                locale === 'hi'
                  ? 'उपरोक्त योजना श्रेणी शर्तों को पूर्ण करता हूँ'
                  : 'Meet the general category eligibility criteria listed above'
              }
              checked={hasCategoryDoc}
              onCheckedChange={setHasCategoryDoc}
            />

            <Box alignSelf="flex-start">
              <AppButton
                variant="outline"
                onClick={() =>
                  setCheckedResult(isResident && hasCategoryDoc ? 'ELIGIBLE' : 'CHECK_DESK')
                }
              >
                {tSchemes('eligibilityCheckerTitle')}
              </AppButton>
            </Box>

            {checkedResult === 'ELIGIBLE' ? (
              <AppAlert
                status="success"
                title={
                  locale === 'hi'
                    ? 'प्रारंभिक संकेत: संभावित पात्र'
                    : 'Preliminary Guidance: Potentially Eligible'
                }
                description={tSchemes('eligibilityDisclaimer')}
              />
            ) : null}

            {checkedResult === 'CHECK_DESK' ? (
              <AppAlert
                status="warning"
                title={locale === 'hi' ? 'अतिरिक्त सत्यापन आवश्यक' : 'Verification Suggested'}
                description={
                  locale === 'hi'
                    ? 'कृपया पंचायत सहायक सचिव या आधिकारिक पोर्टल से पूर्ण शर्तें जांचें।'
                    : 'Please verify detailed criteria with the Panchayat desk or official portal.'
                }
              />
            ) : null}
          </Stack>
        </BaseCard>

        <HStack
          bg="citizen.infoBg"
          color="citizen.infoFg"
          borderWidth="1px"
          borderColor="citizen.infoBorder"
          borderRadius="lg"
          px="4"
          py="3"
          gap="2.5"
        >
          <LuInfo size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          <Text fontSize="xs" fontWeight="medium">
            {tSchemes('demoWarning')}
          </Text>
        </HStack>
      </Stack>
    </ResponsiveContainer>
  );
}
