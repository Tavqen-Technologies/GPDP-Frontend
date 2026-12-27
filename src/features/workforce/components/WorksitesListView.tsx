import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { LuCamera, LuHammer } from 'react-icons/lu';
import { BaseCard } from '@/components/cards/base-card';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { appToaster } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton } from '@/components/ui/button';
import { SarpanchProgressBar } from '@/features/sarpanch/components/SarpanchCharts';
import { useLocale } from '@/i18n/I18nContext';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { AppApiError } from '@/services/api/errors';
import { useAuthStore } from '@/store';
import { HEADER_GRADIENT_STYLE, JIVNARA_SHADOWS } from '@/theme';
import { PERMISSIONS, type AppLocale } from '@/types';
import { hasPermission } from '@/utils/permissions';
import { invalidateWorkforceCaches } from '../query-utils';
import { workforceService } from '../services/workforce.service';
import type { WorkMediaStage, WorksiteProject } from '../types';

export function WorksitesListView({
  portalLabel,
  title,
}: {
  portalLabel: { hi: string; en: string };
  title?: { hi: string; en: string };
}) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const queryClient = useQueryClient();
  const activeRole = useAuthStore((s) => s.activeRole);
  const canUpdateProgress = hasPermission(activeRole, PERMISSIONS.PROJECT_UPDATE);

  const [selectedProject, setSelectedProject] = useState<WorksiteProject | null>(null);
  const [progressPct, setProgressPct] = useState('');
  const [note, setNote] = useState('');
  const [stage, setStage] = useState<WorkMediaStage>('DURING');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const projectsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceProjects(activeRole ?? 'staff'),
    queryFn: () => workforceService.getProjects(),
    enabled: mocksReady,
    refetchOnWindowFocus: true,
    refetchInterval: 20_000,
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      let fileId: string | undefined;
      if (photoFile) {
        const up = await workforceService.uploadPrivateFile(photoFile, 'WORK_PHOTO');
        fileId = up.fileId;
      }
      return workforceService.updateProjectProgress(selectedProject!.id, {
        progressPct: Number(progressPct || selectedProject!.progressPct),
        note,
        stage,
        fileId,
      });
    },
    onSuccess: () => {
      invalidateWorkforceCaches(queryClient);
      setSelectedProject(null);
      setPhotoFile(null);
      setNote('');
      setFormError(null);
      appToaster.create({
        type: 'success',
        title: locale === 'hi' ? 'कार्य प्रगति व फ़ोटो अपडेट की गई।' : 'Project progress & photo updated.',
      });
    },
    onError: (err) => {
      setFormError(err instanceof AppApiError ? err.message : 'Progress update failed.');
    },
  });

  const projects = projectsQuery.data?.items ?? [];

  return (
    <Stack gap="5">
      <Box
        borderRadius="18px"
        borderWidth="1px"
        borderColor="#E7EDF3"
        p={{ base: '4', md: '5' }}
        boxShadow={JIVNARA_SHADOWS.cardAndKpi}
        style={HEADER_GRADIENT_STYLE}
      >
        <Stack gap="1">
          <Text fontSize="xs" fontWeight="700" color="#0F3D6E">
            {portalLabel[locale]} / {locale === 'hi' ? 'कार्यस्थल निगरानी' : 'Worksite Monitoring'}
          </Text>
          <Text as="h1" fontSize={{ base: '1.35rem', md: '1.65rem' }} fontWeight="700" color="#0F3D6E">
            {title?.[locale] ?? (locale === 'hi' ? 'आवंटित विकास कार्य एवं प्रगति' : 'Assigned Works & Progress')}
          </Text>
        </Stack>
      </Box>

      {projectsQuery.isLoading ? (
        <CardSkeleton count={3} />
      ) : projectsQuery.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'कार्य सूची लोड नहीं हुई' : 'Unable to load works'}
          description={locale === 'hi' ? 'पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => void projectsQuery.refetch()}
        />
      ) : projects.length === 0 ? (
        <EmptyState
          title={locale === 'hi' ? 'कोई आवंटित कार्य नहीं' : 'No assigned worksites'}
          description={locale === 'hi' ? 'आपके लिए कोई सक्रिय कार्य आवंटित नहीं है।' : 'No active projects assigned.'}
        />
      ) : (
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
          {projects.map((p) => (
            <BaseCard key={p.id} bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="16px">
              <Stack gap="3">
                <Flex justifyContent="space-between" alignItems="flex-start" gap="2" flexWrap="wrap">
                  <HStack gap="2">
                    <Badge bg="#EBF2F9" color="#0F3D6E" borderRadius="full">{p.workCode}</Badge>
                    <Badge bg="#FFF2E6" color="#E65100" borderRadius="full">
                      {locale === 'hi' ? `वार्ड ${p.wardNumber}` : `Ward ${p.wardNumber}`}
                    </Badge>
                  </HStack>
                  <Badge bg={p.status === 'COMPLETED' ? '#ECF7EA' : '#EBF2F9'} color={p.status === 'COMPLETED' ? '#138808' : '#0F3D6E'} borderRadius="full">
                    {p.status}
                  </Badge>
                </Flex>

                <Text fontWeight="700" color="#111827" fontSize="md">{p.title[locale]}</Text>
                <Text fontSize="xs" color="#64748B">
                  <LuHammer size={12} style={{ display: 'inline', marginInlineEnd: '4px' }} />
                  {p.worksiteName[locale]} • {locale === 'hi' ? 'मेट' : 'Mate'}: {p.assignedMateName}
                </Text>

                <Stack gap="1">
                  <Flex justifyContent="space-between" fontSize="xs" fontWeight="700" color="#0F3D6E">
                    <span>{locale === 'hi' ? 'प्रगति' : 'Progress'}</span>
                    <span>{p.progressPct}%</span>
                  </Flex>
                  <SarpanchProgressBar label={p.workCode} percent={p.progressPct} />
                </Stack>

                {p.media.length > 0 ? (
                  <HStack gap="2" overflowX="auto" pt="1">
                    {p.media.slice(0, 4).map((m) => (
                      <Box key={m.id} w="90px" flexShrink={0}>
                        <img
                          src={m.url}
                          alt={m.caption[locale]}
                          style={{ width: '90px', height: '60px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #DCE5EE' }}
                        />
                        <Text fontSize="2xs" color="#64748B" textAlign="center">{m.stage}</Text>
                      </Box>
                    ))}
                  </HStack>
                ) : null}

                {canUpdateProgress && p.status !== 'COMPLETED' ? (
                  <Flex justifyContent="flex-end" pt="1">
                    <AppButton
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        setSelectedProject(p);
                        setProgressPct(String(p.progressPct));
                        setNote('');
                        setStage('DURING');
                        setPhotoFile(null);
                        setFormError(null);
                      }}
                      startIcon={<LuCamera size={14} />}
                    >
                      {locale === 'hi' ? 'प्रगति व फ़ोटो अपडेट' : 'Update Progress / Photo'}
                    </AppButton>
                  </Flex>
                ) : null}
              </Stack>
            </BaseCard>
          ))}
        </SimpleGrid>
      )}

      <AppModal
        open={Boolean(selectedProject)}
        onOpenChange={(open) => {
          if (!open) setSelectedProject(null);
        }}
        title={selectedProject ? `${selectedProject.workCode} — ${locale === 'hi' ? 'प्रगति अपडेट' : 'Update Progress'}` : ''}
      >
        <Stack gap="3.5">
          {formError ? (
            <Box p="3" borderRadius="10px" bg="#FEE2E2" color="#B91C1C" fontSize="sm">
              {formError}
            </Box>
          ) : null}

          <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
            <TextField
              name="wrk-prog"
              type="number"
              label={locale === 'hi' ? 'नई प्रगति (%)' : 'New Progress (%)'}
              value={progressPct}
              onChange={(e) => setProgressPct(e.target.value)}
            />
            <SelectField
              label={locale === 'hi' ? 'फ़ोटो चरण' : 'Media Stage'}
              value={stage}
              onChange={(val) => setStage(val as WorkMediaStage)}
              options={[
                { value: 'BEFORE', label: 'BEFORE' },
                { value: 'DURING', label: 'DURING' },
                { value: 'AFTER', label: 'AFTER' },
              ]}
            />
          </SimpleGrid>

          <TextareaField
            name="wrk-note"
            label={locale === 'hi' ? 'प्रगति टिप्पणी' : 'Progress Note'}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <Stack gap="1">
            <Text fontSize="sm" fontWeight="600" color="#0F3D6E">
              {locale === 'hi' ? 'कार्यस्थल फ़ोटो (100% पूर्णता हेतु AFTER अनिवार्य)' : 'Worksite Photo (AFTER required for 100%)'}
            </Text>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
            />
          </Stack>

          <HStack justifyContent="flex-end" gap="2">
            <AppButton variant="outline" onClick={() => setSelectedProject(null)}>
              {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
            </AppButton>
            <AppButton variant="primary" loading={updateMutation.isPending} onClick={() => updateMutation.mutate()}>
              {locale === 'hi' ? 'प्रगति सहेजें' : 'Save Update'}
            </AppButton>
          </HStack>
        </Stack>
      </AppModal>
    </Stack>
  );
}
