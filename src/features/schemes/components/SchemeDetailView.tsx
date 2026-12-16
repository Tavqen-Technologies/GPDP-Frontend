'use client';

import { Badge, Box, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, ExternalLink, Share2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { ReadAloudButton } from '@/components/accessibility';
import { BaseCard } from '@/components/cards/base-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { AppAlert } from '@/components/feedback/alert';
import { ErrorState } from '@/components/feedback/error-state';
import { PageLoader } from '@/components/feedback/page-loader';
import { CheckboxField } from '@/components/forms/checkbox-field';
import { AppButton } from '@/components/ui/button';
import { SCHEME_CATEGORY_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { shareOrCopyLink } from '@/features/citizen-shared';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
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
        <PageHeader
          title={scheme.title[locale]}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tSchemes('title'), href: ROUTES.CITIZEN.SCHEMES },
            { label: scheme.title[locale] },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.SCHEMES }}
        />

        <AppAlert
          status="warning"
          title={tCommon('demoBadge')}
          description={tSchemes('demoWarning')}
        />

        <BaseCard>
          <Stack gap="4" id="scheme-readable-content">
            <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
              <HStack gap="2" flexWrap="wrap">
                <Badge bg="action.primary.subtle" color="action.primary" variant="subtle">
                  {SCHEME_CATEGORY_LABELS[scheme.category][locale]}
                </Badge>
                <Badge variant="outline">{scheme.department[locale]}</Badge>
                {scheme.deadline ? (
                  <Badge bg="status.warning.subtle" color="status.warning.fg">
                    {tSchemes('deadlineLabel')}: {formatDate(scheme.deadline, { locale })}
                  </Badge>
                ) : null}
              </HStack>

              <HStack gap="2">
                <ReadAloudButton targetId="scheme-readable-content" locale={locale} size="sm" />
                <AppButton
                  size="sm"
                  variant="outline"
                  startIcon={<Share2 size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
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
            </HStack>

            <Text textStyle="bodyMedium">{scheme.summary[locale]}</Text>
            <Text textStyle="bodySmall" color="fg.muted">
              {scheme.sourceLabel[locale]}
            </Text>

            <Stack gap="2">
              <Text as="h2" textStyle="heading4">
                {tSchemes('benefitsTitle')}
              </Text>
              {scheme.benefits.map((item, idx) => (
                <HStack key={idx} gap="2" alignItems="flex-start">
                  <CheckCircle2
                    size={ICON_SIZES.sm}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <Text textStyle="bodySmall">{item[locale]}</Text>
                </HStack>
              ))}
            </Stack>

            <Stack gap="2">
              <Text as="h2" textStyle="heading4">
                {tSchemes('eligibilityTitle')}
              </Text>
              {scheme.eligibilityConditions.map((item, idx) => (
                <Text key={idx} textStyle="bodySmall">
                  • {item[locale]}
                </Text>
              ))}
            </Stack>

            <Stack gap="2">
              <Text as="h2" textStyle="heading4">
                {tSchemes('documentsTitle')}
              </Text>
              {scheme.requiredDocuments.map((item, idx) => (
                <Text key={idx} textStyle="bodySmall">
                  • {item[locale]}
                </Text>
              ))}
            </Stack>

            <Stack gap="2">
              <Text as="h2" textStyle="heading4">
                {tSchemes('processTitle')}
              </Text>
              {scheme.applicationProcess.map((item, idx) => (
                <Text key={idx} textStyle="bodySmall">
                  {idx + 1}. {item[locale]}
                </Text>
              ))}
            </Stack>

            {safeUrl ? (
              <Box pt="2">
                <a href={safeUrl} target="_blank" rel="noopener noreferrer">
                  <AppButton
                    variant="primary"
                    startIcon={
                      <ExternalLink size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
                    }
                  >
                    {tSchemes('officialPortalBtn')}
                  </AppButton>
                </a>
              </Box>
            ) : null}
          </Stack>
        </BaseCard>

        {/* Optional Mock Demonstration Eligibility Checker (No PII / No Aadhaar) */}
        <BaseCard>
          <Stack gap="4">
            <Text as="h2" textStyle="heading4">
              {tSchemes('eligibilityCheckerTitle')}
            </Text>
            <AppAlert
              status="info"
              title={tCommon('demoBadge')}
              description={tSchemes('eligibilityDisclaimer')}
            />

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
                variant="secondary"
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
                    ? 'प्रारंभिक डेमो संकेत: संभावित पात्र'
                    : 'Demo Guidance: Potentially Eligible'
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
      </Stack>
    </ResponsiveContainer>
  );
}
