import { Badge, Box, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuExternalLink, LuMapPin } from 'react-icons/lu';
import { LazyDocumentViewer } from '@/features/citizen-shared';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { StatCard } from '@/components/cards/stat-card';
import { PageHero } from '@/components/common/PageHero';
import { ProjectsConstructionIllustration } from '@/components/common/ModuleIllustrations';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { KeyValueList } from '@/components/data-display/key-value-list';
import { ProgressBar } from '@/components/data-display/progress-bar';
import { StatusBadge } from '@/components/data-display/status-badge';
import { Timeline } from '@/components/data-display/timeline';
import { AppAlert } from '@/components/feedback/alert';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { PageLoader } from '@/components/feedback/page-loader';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { PROJECT_STATUS_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import type { AppLocale } from '@/types';
import { formatCurrency } from '@/utils/format-currency';
import { formatDate } from '@/utils/format-date';
import { projectService } from '../services/project.service';

type MediaPhaseFilter = 'ALL' | 'BEFORE' | 'DURING' | 'AFTER';

export function ProjectDetailView({ projectId }: { projectId: string }) {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tProjects = useTranslations('projects');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const [mediaPhase, setMediaPhase] = useState<MediaPhaseFilter>('ALL');
  const [previewMedia, setPreviewMedia] = useState<{ url: string; caption: string } | null>(null);

  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.public.projectDetail(projectId),
    queryFn: () => projectService.getDetail(projectId),
    enabled: mocksReady && Boolean(projectId),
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

  const project = detailQuery.data.data;
  const statusInfo = PROJECT_STATUS_LABELS[project.status];
  const remainingBudget = Math.max(0, project.budgetInr - project.spentInr);
  const publishedMedia = (project.media ?? []).filter((m) => m.isPublished !== false);
  const visibleMedia =
    mediaPhase === 'ALL' ? publishedMedia : publishedMedia.filter((m) => m.phase === mediaPhase);

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          compact
          title={project.title[locale]}
          subtitle={`${project.workCode ? `${project.workCode} • ` : ''}${tCommon('ward')} ${project.wardNumber} • ${formatCurrency(project.budgetInr)}`}
          iconKey="projects"
          gradient="linear-gradient(120deg, #FFF1DB, #FFE4D5, #FFF8EC)"
          illustration={<ProjectsConstructionIllustration />}
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tProjects('title'), href: ROUTES.CITIZEN.PROJECTS },
            { label: project.title[locale] },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.PROJECTS }}
          actions={
            <StatusBadge variant={statusInfo.semantic} label={statusInfo.label[locale]} showDot />
          }
        />

        <AppAlert
          status="info"
          title={locale === 'hi' ? 'वित्तीय जानकारी सूचना' : 'System Financial Record'}
          description={tProjects('demoFinancialNote')}
        />

        <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} gap="4">
          {project.estimatedBudgetInr ? (
            <StatCard
              title={locale === 'hi' ? 'अनुमानित लागत' : 'Estimated Budget'}
              value={formatCurrency(project.estimatedBudgetInr)}
            />
          ) : null}
          <StatCard title={tProjects('approvedBudget')} value={formatCurrency(project.budgetInr)} />
          <StatCard
            title={tProjects('recordedExpenditure')}
            value={formatCurrency(project.spentInr)}
          />
          <StatCard title={tProjects('remainingBudget')} value={formatCurrency(remainingBudget)} />
        </SimpleGrid>

        <BaseCard>
          <Stack gap="4">
            {project.description ? (
              <Text textStyle="bodyMedium">{project.description[locale]}</Text>
            ) : null}

            <ProgressBar
              value={project.progressPercent}
              label={tProjects('progress')}
              showPercentage
              size="lg"
              status={project.status === 'COMPLETED' || project.status === 'ARCHIVED' ? 'success' : 'info'}
            />

            <KeyValueList
              items={[
                ...(project.workCode
                  ? [{ label: locale === 'hi' ? 'कार्य कोड' : 'Work Code', value: project.workCode }]
                  : []),
                ...(project.financialYear
                  ? [{ label: locale === 'hi' ? 'वित्तीय वर्ष' : 'Financial Year', value: project.financialYear }]
                  : []),
                {
                  label: locale === 'hi' ? 'ग्राम व वार्ड' : 'Village & Ward',
                  value: `${project.villageName?.[locale] ?? 'Umarwada'} • ${tCommon('ward')} ${project.wardNumber}`,
                },
                { label: locale === 'hi' ? 'स्थान' : 'Location', value: project.location[locale] },
                { label: locale === 'hi' ? 'विभाग' : 'Department', value: project.department[locale] },
                { label: locale === 'hi' ? 'प्रारंभ तिथि' : 'Start Date', value: formatDate(project.startDate, { locale }) },
                {
                  label: locale === 'hi' ? 'लक्षित पूर्णता तिथि' : 'Target Completion',
                  value: formatDate(project.expectedCompletionDate, { locale }),
                },
                ...(project.actualCompletionDate
                  ? [
                      {
                        label: locale === 'hi' ? 'वास्तविक पूर्णता तिथि' : 'Actual Completion',
                        value: formatDate(project.actualCompletionDate, { locale }),
                      },
                    ]
                  : []),
                { label: locale === 'hi' ? 'अंतिम अद्यतन' : 'Last Updated', value: formatDate(project.updatedAt, { locale }) },
              ]}
            />
          </Stack>
        </BaseCard>

        {/* Public Map Coordinates */}
        {project.coordinates ? (
          <BaseCard>
            <HStack justifyContent="space-between" flexWrap="wrap" gap="3">
              <HStack gap="2.5">
                <LuMapPin size={18} color="#075A95" />
                <Stack gap="0">
                  <Text textStyle="label" fontWeight="bold">
                    {locale === 'hi' ? 'सार्वजनिक कार्य स्थल निर्देशांक' : 'Public Site Location Coordinates'}
                  </Text>
                  <Text textStyle="caption" color="fg.muted">
                    Lat: {project.coordinates.lat}, Lng: {project.coordinates.lng} ({project.location[locale]})
                  </Text>
                </Stack>
              </HStack>
              <AppLinkButton
                href={`https://www.openstreetmap.org/?mlat=${project.coordinates.lat}&mlon=${project.coordinates.lng}#map=16/${project.coordinates.lat}/${project.coordinates.lng}`}
                external
                size="sm"
                variant="outline"
                startIcon={<LuExternalLink size={14} />}
              >
                {locale === 'hi' ? 'मानचित्र पर देखें' : 'View on Map'}
              </AppLinkButton>
            </HStack>
          </BaseCard>
        ) : null}

        {/* Work Updates */}
        {project.updates && project.updates.length > 0 ? (
          <BaseCard>
            <Stack gap="3">
              <Text as="h2" textStyle="heading4">
                {locale === 'hi' ? 'कार्य प्रगति अद्यतन' : 'Work Updates'}
              </Text>
              <Stack gap="2.5">
                {project.updates.map((upd) => (
                  <Box
                    key={upd.id}
                    p="3"
                    borderRadius="md"
                    borderWidth="1px"
                    borderColor="border.default"
                    bg="#F6FAFD"
                  >
                    <Text textStyle="caption" fontWeight="bold" color="action.primary">
                      {formatDate(upd.date, { locale })}
                    </Text>
                    <Text textStyle="bodySmall" mt="1">
                      {upd.summary[locale]}
                    </Text>
                  </Box>
                ))}
              </Stack>
            </Stack>
          </BaseCard>
        ) : null}

        <BaseCard>
          <Stack gap="4">
            <Text as="h2" textStyle="heading4">
              {tProjects('milestonesTitle')}
            </Text>
            <Timeline
              items={project.milestones.map((ms) => ({
                id: ms.id,
                title: ms.title[locale],
                date: formatDate(ms.date, { locale }),
                status:
                  ms.status === 'COMPLETED'
                    ? 'completed'
                    : ms.status === 'IN_PROGRESS'
                      ? 'current'
                      : 'upcoming',
              }))}
            />
          </Stack>
        </BaseCard>

        {/* Before / During / After Photo Gallery */}
        {publishedMedia.length > 0 || (project.beforeImageUrl && project.afterImageUrl) ? (
          <BaseCard>
            <Stack gap="4">
              <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                <Text as="h2" textStyle="heading4">
                  {locale === 'hi' ? 'कार्य फोटो गैलरी (पहले / दौरान / बाद)' : 'Project Photo Gallery (Before / During / After)'}
                </Text>
                {publishedMedia.length > 0 ? (
                  <HStack gap="2" flexWrap="wrap">
                    {(
                      [
                        { id: 'ALL', hi: 'सभी', en: 'All' },
                        { id: 'BEFORE', hi: 'कार्य पूर्व', en: 'Before' },
                        { id: 'DURING', hi: 'कार्य के दौरान', en: 'During' },
                        { id: 'AFTER', hi: 'कार्य उपरांत', en: 'After' },
                      ] as const
                    ).map((phaseTab) => (
                      <AppButton
                        key={phaseTab.id}
                        size="sm"
                        variant={mediaPhase === phaseTab.id ? 'primary' : 'outline'}
                        onClick={() => setMediaPhase(phaseTab.id)}
                      >
                        {phaseTab[locale]}
                      </AppButton>
                    ))}
                  </HStack>
                ) : null}
              </HStack>

              {publishedMedia.length > 0 ? (
                visibleMedia.length === 0 ? (
                  <Text textStyle="bodySmall" color="fg.muted">
                    {tCommon('noData')}
                  </Text>
                ) : (
                  <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
                    {visibleMedia.map((item) => (
                      <Box
                        key={item.id}
                        borderWidth="1px"
                        borderColor="border.default"
                        borderRadius="md"
                        overflow="hidden"
                        cursor="pointer"
                        onClick={() => setPreviewMedia({ url: item.url, caption: item.caption[locale] })}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.url}
                          alt={item.caption[locale]}
                          style={{ width: '100%', height: '180px', objectFit: 'cover' }}
                        />
                        <Stack p="2.5" gap="1">
                          <Badge alignSelf="flex-start" bg="#E4F3FF" color="#075A95" size="xs">
                            {item.phase}
                          </Badge>
                          <Text textStyle="caption" color="fg.muted">
                            {item.caption[locale]}
                          </Text>
                        </Stack>
                      </Box>
                    ))}
                  </SimpleGrid>
                )
              ) : (
                <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                  <Box
                    borderWidth="1px"
                    borderColor="border.default"
                    borderRadius="md"
                    overflow="hidden"
                    cursor="pointer"
                    onClick={() =>
                      setPreviewMedia({
                        url: project.beforeImageUrl!,
                        caption: `${project.title[locale]} - Before`,
                      })
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.beforeImageUrl}
                      alt={`${project.title[locale]} - Before`}
                      style={{ width: '100%', height: 'auto' }}
                    />
                  </Box>
                  <Box
                    borderWidth="1px"
                    borderColor="border.default"
                    borderRadius="md"
                    overflow="hidden"
                    cursor="pointer"
                    onClick={() =>
                      setPreviewMedia({
                        url: project.afterImageUrl!,
                        caption: `${project.title[locale]} - After`,
                      })
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.afterImageUrl}
                      alt={`${project.title[locale]} - After`}
                      style={{ width: '100%', height: 'auto' }}
                    />
                  </Box>
                </SimpleGrid>
              )}
            </Stack>
          </BaseCard>
        ) : null}

        {project.documents?.map((doc) => (
          <LazyDocumentViewer key={doc.id} url={doc.url} title={doc.title[locale]} type="PDF" />
        ))}

        <AppModal
          open={Boolean(previewMedia)}
          onOpenChange={(open) => {
            if (!open) setPreviewMedia(null);
          }}
          title={previewMedia?.caption ?? ''}
        >
          {previewMedia ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={previewMedia.url}
              alt={previewMedia.caption}
              style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain' }}
            />
          ) : null}
        </AppModal>
      </Stack>
    </ResponsiveContainer>
  );
}
