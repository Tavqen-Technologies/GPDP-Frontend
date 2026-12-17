'use client';

import { Box, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { useLocale, useTranslations } from 'next-intl';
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
import { PageLoader } from '@/components/feedback/page-loader';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { PROJECT_STATUS_LABELS } from '@/constants/citizen.constants';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import type { AppLocale } from '@/types';
import { formatCurrency } from '@/utils/format-currency';
import { formatDate } from '@/utils/format-date';
import { projectService } from '../services/project.service';

const LazyDocumentViewer = dynamic(
  () => import('@/features/citizen-shared/DocumentViewer').then((mod) => mod.DocumentViewer),
  { ssr: false, loading: () => <CardSkeleton count={1} /> },
);

export function ProjectDetailView({ projectId }: { projectId: string }) {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tProjects = useTranslations('projects');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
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

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          compact
          title={project.title[locale]}
          subtitle={`${tCommon('ward')} ${project.wardNumber} • ${formatCurrency(project.budgetInr)}`}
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
          title={tCommon('demoBadge')}
          description={tProjects('demoFinancialNote')}
        />

        <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
          <StatCard title={tProjects('approvedBudget')} value={formatCurrency(project.budgetInr)} />
          <StatCard
            title={tProjects('recordedExpenditure')}
            value={formatCurrency(project.spentInr)}
          />
          <StatCard title={tProjects('remainingBudget')} value={formatCurrency(remainingBudget)} />
        </SimpleGrid>

        <BaseCard>
          <Stack gap="4">
            <ProgressBar
              value={project.progressPercent}
              label={tProjects('progress')}
              showPercentage
              size="lg"
              status={project.status === 'COMPLETED' ? 'success' : 'info'}
            />

            <KeyValueList
              items={[
                { label: tCommon('ward'), value: `${tCommon('ward')} ${project.wardNumber}` },
                { label: 'Location', value: project.location[locale] },
                { label: 'Department', value: project.department[locale] },
                { label: 'Start Date', value: formatDate(project.startDate, { locale }) },
                {
                  label: 'Expected Completion',
                  value: formatDate(project.expectedCompletionDate, { locale }),
                },
                { label: 'Last Updated', value: formatDate(project.updatedAt, { locale }) },
              ]}
            />
          </Stack>
        </BaseCard>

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

        {project.beforeImageUrl && project.afterImageUrl ? (
          <BaseCard>
            <Stack gap="3">
              <Text as="h2" textStyle="heading4">
                {tProjects('beforeAfterTitle')}
              </Text>
              <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                <Box
                  borderWidth="1px"
                  borderColor="border.default"
                  borderRadius="md"
                  overflow="hidden"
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
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.afterImageUrl}
                    alt={`${project.title[locale]} - Progress`}
                    style={{ width: '100%', height: 'auto' }}
                  />
                </Box>
              </SimpleGrid>
            </Stack>
          </BaseCard>
        ) : null}

        {project.documents?.map((doc) => (
          <LazyDocumentViewer key={doc.id} url={doc.url} title={doc.title[locale]} type="PDF" />
        ))}
      </Stack>
    </ResponsiveContainer>
  );
}
