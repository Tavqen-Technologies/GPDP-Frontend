import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuTriangleAlert, LuArrowLeft, LuCircleCheck, LuEye, LuFileText, LuHardHat, LuIndianRupee, LuTrendingUp } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { SearchBar } from '@/components/data-display/search-bar';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { DocumentViewer } from '@/features/citizen-shared';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { sarpanchService } from '../services/sarpanch.service';
import type { SarpanchProposalDoc } from '../types';
import { SarpanchProgressBar } from './SarpanchCharts';
import { SarpanchAlertStrip, SarpanchStatCard, SarpanchStatusBadge } from './SarpanchPrimitives';

type ProjectTab = 'ALL' | 'ACTIVE' | 'DELAYED' | 'COMPLETED';

export function SarpanchProjectsListView() {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const [tab, setTab] = useState<ProjectTab>('ALL');
  const [ward, setWard] = useState('ALL');
  const [search, setSearch] = useState('');

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchProjects({ tab, ward, search }),
    queryFn: () => sarpanchService.getProjects({ filter: tab, ward, search }),
    enabled: mocksReady,
  });

  const data = query.data;
  const items = data?.items ?? [];

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="flex-end" gap="4" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'विकास कार्य' : 'Development Works'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'विकास कार्य और देरी समीक्षा' : 'Development Works & Delays'}
          </Text>
          <Text fontSize="0.9375rem" color="#111827">
            {locale === 'hi'
              ? 'नियोजित बनाम वास्तविक प्रगति, मील के पत्थर और क्षेत्रीय साक्ष्य देखें।'
              : 'Track planned vs actual progress, delays, milestones, and field evidence.'}
          </Text>
        </Stack>

        <HStack gap="2.5" alignItems="flex-end" flexWrap="wrap">
          <Box w={{ base: 'full', sm: '240px' }}>
            <SearchBar
              label={locale === 'hi' ? 'कार्य खोजें' : 'Search works'}
              placeholder={locale === 'hi' ? 'कोड या कार्य नाम...' : 'Code or work title...'}
              value={search}
              onChange={setSearch}
            />
          </Box>
          <Box w="160px">
            <SelectField
              label={locale === 'hi' ? 'वार्ड' : 'Ward'}
              value={ward}
              onChange={setWard}
              options={[
                { value: 'ALL', label: locale === 'hi' ? 'सभी वार्ड' : 'All Wards' },
                { value: '01', label: locale === 'hi' ? 'वार्ड 01' : 'Ward 01' },
                { value: '02', label: locale === 'hi' ? 'वार्ड 02' : 'Ward 02' },
                { value: '03', label: locale === 'hi' ? 'वार्ड 03' : 'Ward 03' },
                { value: '04', label: locale === 'hi' ? 'वार्ड 04' : 'Ward 04' },
                { value: '05', label: locale === 'hi' ? 'वार्ड 05' : 'Ward 05' },
                { value: '06', label: locale === 'hi' ? 'वार्ड 06' : 'Ward 06' },
                { value: '07', label: locale === 'hi' ? 'वार्ड 07' : 'Ward 07' },
                { value: '08', label: locale === 'hi' ? 'वार्ड 08' : 'Ward 08' },
              ]}
              size="sm"
            />
          </Box>
          <AppLinkButton href={ROUTES.SARPANCH.DASHBOARD} variant="outline" size="sm">
            {locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
          </AppLinkButton>
        </HStack>
      </Flex>

      {mocksReady && data ? (
        <Grid
          templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }}
          gap={{ base: '3.5', md: '5' }}
        >
          <SarpanchStatCard
            label={locale === 'hi' ? 'कुल कार्य' : 'Total Works'}
            value={data.summary.total}
            icon={<LuHardHat size={22} strokeWidth={ICON_STROKE_WIDTH} />}
            tone="purple"
          />
          <SarpanchStatCard
            label={locale === 'hi' ? 'चालू कार्य' : 'Active'}
            value={data.summary.active}
            icon={<LuTrendingUp size={22} strokeWidth={ICON_STROKE_WIDTH} />}
            tone="blue"
          />
          <SarpanchStatCard
            label={locale === 'hi' ? 'देरी वाले कार्य' : 'Delayed'}
            value={data.summary.delayed}
            icon={<LuTriangleAlert size={22} strokeWidth={ICON_STROKE_WIDTH} />}
            tone="amber"
          />
          <SarpanchStatCard
            label={locale === 'hi' ? 'पूर्ण कार्य' : 'Completed'}
            value={data.summary.completed}
            icon={<LuCircleCheck size={22} strokeWidth={ICON_STROKE_WIDTH} />}
            tone="green"
          />
        </Grid>
      ) : null}

      <HStack gap="2" flexWrap="wrap">
        {(
          [
            { key: 'ALL', hi: 'सभी', en: 'All' },
            { key: 'ACTIVE', hi: 'चालू', en: 'Active' },
            { key: 'DELAYED', hi: 'देरी वाले', en: 'Delayed' },
            { key: 'COMPLETED', hi: 'पूर्ण', en: 'Completed' },
          ] as const
        ).map((item) => {
          const isSelected = tab === item.key;
          return (
            <AppButton
              key={item.key}
              type="button"
              size="sm"
              variant="outline"
              bg={isSelected ? '#EBF2F9' : '#FFFFFF'}
              color={isSelected ? '#0F3D6E' : '#111827'}
              borderColor={isSelected ? '#0F3D6E' : '#DCE5EE'}
              _hover={{
                bg: isSelected ? '#EBF2F9' : '#EBF2F9',
                color: isSelected ? '#0F3D6E' : '#0F3D6E',
              }}
              onClick={() => setTab(item.key)}
            >
              {locale === 'hi' ? item.hi : item.en}
            </AppButton>
          );
        })}
      </HStack>

      {!mocksReady || query.isLoading ? <CardSkeleton count={3} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'विकास कार्य लोड नहीं हो सके' : 'Unable to load works'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && !query.isLoading && !query.isError ? (
        items.length === 0 ? (
          <EmptyState
            title={locale === 'hi' ? 'इस श्रेणी में कोई कार्य नहीं' : 'No works in this filter'}
            description={
              locale === 'hi' ? 'दूसरा टैब या वार्ड चुनें।' : 'Try selecting another ward or tab.'
            }
          />
        ) : (
          <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap="5">
            {items.map((project) => (
              <BaseCard key={project.id} bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3.5">
                  <Flex justifyContent="space-between" alignItems="flex-start" gap="2">
                    <Stack gap="0.5">
                      <HStack gap="2" flexWrap="wrap">
                        <Text fontSize="0.8125rem" fontWeight="700" color="#0F3D6E">
                          {project.code}
                        </Text>
                        <SarpanchStatusBadge
                          tone={
                            project.status === 'DELAYED'
                              ? 'returned'
                              : project.status === 'COMPLETED'
                                ? 'completed'
                                : 'inProgress'
                          }
                          label={
                            project.status === 'DELAYED'
                              ? locale === 'hi'
                                ? `${project.delayDays} दिन देरी`
                                : `${project.delayDays}d Delayed`
                              : project.status === 'COMPLETED'
                                ? locale === 'hi'
                                  ? 'पूर्ण'
                                  : 'Completed'
                                : locale === 'hi'
                                  ? 'चालू'
                                  : 'Active'
                          }
                        />
                      </HStack>
                      <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                        {project.title[locale]}
                      </Text>
                      <Text fontSize="0.8125rem" color="#64748B">
                        {locale === 'hi'
                          ? `वार्ड ${project.wardNumber}`
                          : `Ward ${project.wardNumber}`}{' '}
                        • {project.category[locale]} • ₹{project.spentLakhs}/
                        {project.sanctionedLakhs} {locale === 'hi' ? 'लाख' : 'L'}
                      </Text>
                    </Stack>
                  </Flex>

                  <Stack gap="2.5">
                    <SarpanchProgressBar
                      label={locale === 'hi' ? 'नियोजित प्रगति' : 'Planned Progress'}
                      percent={project.plannedPercent}
                    />
                    <SarpanchProgressBar
                      label={locale === 'hi' ? 'वास्तविक प्रगति' : 'Actual Progress'}
                      percent={project.actualPercent}
                      delayed={project.status === 'DELAYED'}
                    />
                  </Stack>

                  <Flex
                    justifyContent="space-between"
                    alignItems="center"
                    pt="1"
                    gap="2"
                    flexWrap="wrap"
                  >
                    <Text fontSize="0.8125rem" color="#64748B">
                      {project.nextReviewLabel[locale]}
                    </Text>
                    <AppLinkButton
                      href={ROUTES.SARPANCH.PROJECT_DETAIL(project.id)}
                      variant="primary"
                      size="sm"
                    >
                      {locale === 'hi' ? 'मील के पत्थर देखें' : 'Milestones & Evidence'}
                    </AppLinkButton>
                  </Flex>
                </Stack>
              </BaseCard>
            ))}
          </Grid>
        )
      ) : null}
    </Stack>
  );
}

export function SarpanchProjectDetailView({ id }: { id: string }) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const queryClient = useQueryClient();
  const [remarkKind, setRemarkKind] = useState<'DELAY' | 'UPDATE_REQUEST'>('DELAY');
  const [remarkText, setRemarkText] = useState('');
  const [previewDoc, setPreviewDoc] = useState<SarpanchProposalDoc | null>(null);

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchProjectDetail(id),
    queryFn: () => sarpanchService.getProjectDetail(id),
    enabled: mocksReady,
  });

  const remarkMutation = useMutation({
    mutationFn: () =>
      sarpanchService.submitProjectRemark(id, {
        kind: remarkKind,
        text: remarkText.trim(),
      }),
    onSuccess: () => {
      setRemarkText('');
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.userScoped.sarpanchProjectDetail(id),
      });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'sarpanch'] });
      notify.success({
        title: locale === 'hi' ? 'टिप्पणी दर्ज की गई' : 'Project remark saved',
      });
    },
  });

  const project = query.data;

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'विकास कार्य' : 'Projects'} / {project?.code ?? id}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {project?.title[locale] ??
              (locale === 'hi' ? 'परियोजना मील के पत्थर' : 'Project Milestones')}
          </Text>
        </Stack>

        <AppLinkButton
          href={ROUTES.SARPANCH.PROJECTS}
          variant="outline"
          size="sm"
          startIcon={<LuArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          {locale === 'hi' ? 'सभी कार्य' : 'All Works'}
        </AppLinkButton>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={4} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'परियोजना विवरण नहीं मिला' : 'Project not found'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && project ? (
        <>
          <SarpanchAlertStrip tone={project.status === 'DELAYED' ? 'warning' : 'info'}>
            {project.nextReviewLabel[locale]}
          </SarpanchAlertStrip>

          <Grid
            templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }}
            gap={{ base: '3.5', md: '5' }}
          >
            <SarpanchStatCard
              label={locale === 'hi' ? 'स्वीकृत राशि' : 'Sanctioned'}
              value={`₹${project.sanctionedLakhs} ${locale === 'hi' ? 'लाख' : 'L'}`}
              icon={<LuIndianRupee size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="blue"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'अब तक खर्च' : 'Spent'}
              value={`₹${project.spentLakhs} ${locale === 'hi' ? 'लाख' : 'L'}`}
              icon={<LuIndianRupee size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="amber"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'नियोजित प्रगति' : 'Planned %'}
              value={`${project.plannedPercent}%`}
              icon={<LuTrendingUp size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="green"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'वास्तविक प्रगति' : 'Actual %'}
              value={`${project.actualPercent}%`}
              icon={<LuHardHat size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="purple"
            />
          </Grid>

          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            <Stack gap="5">
              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3.5">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'परियोजना मील के पत्थर' : 'Project Milestones'}
                  </Text>
                  <Stack gap="2.5">
                    {project.milestones.map((ms) => (
                      <Flex
                        key={ms.id}
                        p="3"
                        borderRadius="12px"
                        bg="#EBF2F9"
                        borderWidth="1px"
                        borderColor="#E7EDF3"
                        justifyContent="space-between"
                        alignItems="center"
                        gap="3"
                        flexWrap="wrap"
                      >
                        <Stack gap="0.5">
                          <Text fontSize="0.9375rem" fontWeight="600" color="#111827">
                            {ms.title[locale]}
                          </Text>
                          <Text fontSize="0.75rem" color="#64748B">
                            {ms.dateLabel[locale]}
                          </Text>
                        </Stack>
                        <SarpanchStatusBadge
                          tone={
                            ms.status === 'COMPLETED'
                              ? 'completed'
                              : ms.status === 'DELAYED'
                                ? 'returned'
                                : 'pending'
                          }
                          label={
                            ms.status === 'COMPLETED'
                              ? locale === 'hi'
                                ? 'पूर्ण'
                                : 'Completed'
                              : ms.status === 'DELAYED'
                                ? locale === 'hi'
                                  ? 'देरी'
                                  : 'Delayed'
                                : locale === 'hi'
                                  ? 'बाकी'
                                  : 'Pending'
                          }
                        />
                      </Flex>
                    ))}
                  </Stack>
                </Stack>
              </BaseCard>

              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'क्षेत्रीय साक्ष्य और फोटो' : 'Field Evidence & Photos'}
                  </Text>
                  <Stack gap="2.5">
                    {project.evidence.map((doc) => (
                      <Flex
                        key={doc.id}
                        p="3"
                        borderRadius="12px"
                        bg="#EBF2F9"
                        borderWidth="1px"
                        borderColor="#E7EDF3"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <HStack gap="2.5">
                          <LuFileText size={18} color="#1D4ED8" strokeWidth={ICON_STROKE_WIDTH} />
                          <Stack gap="0">
                            <Text fontSize="0.875rem" fontWeight="600" color="#111827">
                              {doc.title[locale]}
                            </Text>
                            <Text fontSize="0.75rem" color="#64748B">
                              {doc.fileType} • {doc.sizeLabel}
                            </Text>
                          </Stack>
                        </HStack>
                        <AppButton
                          type="button"
                          variant="outline"
                          size="sm"
                          startIcon={<LuEye size={14} strokeWidth={ICON_STROKE_WIDTH} />}
                          onClick={() => setPreviewDoc(doc)}
                        >
                          {locale === 'hi' ? 'देखें' : 'Preview'}
                        </AppButton>
                      </Flex>
                    ))}
                  </Stack>
                </Stack>
              </BaseCard>
            </Stack>

            <Stack gap="5">
              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3.5">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'देरी दर्ज करें या अपडेट माँगें' : 'Log Delay / Request Update'}
                  </Text>
                  <SelectField
                    label={locale === 'hi' ? 'प्रविष्टि प्रकार' : 'Entry Type'}
                    value={remarkKind}
                    onChange={(val) => setRemarkKind(val as 'DELAY' | 'UPDATE_REQUEST')}
                    options={[
                      {
                        value: 'DELAY',
                        label: locale === 'hi' ? 'देरी कारण दर्ज करें' : 'Record Delay',
                      },
                      {
                        value: 'UPDATE_REQUEST',
                        label: locale === 'hi' ? 'सत्यापन अपडेट माँगें' : 'Request Field Update',
                      },
                    ]}
                  />
                  <TextareaField
                    label={locale === 'hi' ? 'सरपंच टिप्पणी' : 'Sarpanch Remark'}
                    placeholder={
                      locale === 'hi'
                        ? 'जैसे: सामग्री आपूर्ति देरी की समीक्षा कर कल तक रिपोर्ट दें।'
                        : 'e.g., Inspect material supply delay and report by tomorrow.'
                    }
                    value={remarkText}
                    onChange={(e) => setRemarkText(e.target.value)}
                  />
                  <AppButton
                    type="button"
                    variant="primary"
                    loading={remarkMutation.isPending}
                    disabled={remarkText.trim().length < 3}
                    onClick={() => remarkMutation.mutate()}
                  >
                    {remarkKind === 'DELAY'
                      ? locale === 'hi'
                        ? 'देरी दर्ज करें'
                        : 'Log Delay'
                      : locale === 'hi'
                        ? 'अपडेट माँगें'
                        : 'Request Update'}
                  </AppButton>
                </Stack>
              </BaseCard>

              <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
                <Stack gap="3">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'दर्ज टिप्पणियाँ' : 'Recorded Remarks'}
                  </Text>
                  {project.remarks.length === 0 ? (
                    <Text fontSize="0.875rem" color="#64748B">
                      {locale === 'hi' ? 'अभी कोई टिप्पणी दर्ज नहीं है।' : 'No remarks recorded yet.'}
                    </Text>
                  ) : (
                    <Stack gap="2">
                      {project.remarks.map((rm) => (
                        <Box
                          key={rm.id}
                          p="3"
                          borderRadius="12px"
                          bg="#EBF2F9"
                          borderWidth="1px"
                          borderColor="#E7EDF3"
                        >
                          <HStack justifyContent="space-between" mb="1">
                            <SarpanchStatusBadge
                              tone={rm.kind === 'DELAY' ? 'returned' : 'info'}
                              label={
                                rm.kind === 'DELAY'
                                  ? locale === 'hi'
                                    ? 'देरी नोट'
                                    : 'Delay'
                                  : locale === 'hi'
                                    ? 'अपडेट अनुरोध'
                                    : 'Update Request'
                              }
                            />
                            <Text fontSize="0.75rem" color="#64748B">
                              {new Date(rm.createdAt).toLocaleDateString()}
                            </Text>
                          </HStack>
                          <Text fontSize="0.875rem" color="#111827">
                            {rm.text}
                          </Text>
                        </Box>
                      ))}
                    </Stack>
                  )}
                </Stack>
              </BaseCard>
            </Stack>
          </Grid>
        </>
      ) : null}

      <AppModal
        open={Boolean(previewDoc)}
        onOpenChange={(open) => {
          if (!open) setPreviewDoc(null);
        }}
        title={
          previewDoc?.title[locale] ?? (locale === 'hi' ? 'साक्ष्य पूर्वावलोकन' : 'Evidence Preview')
        }
        size="lg"
      >
        {previewDoc ? (
          <DocumentViewer
            url={previewDoc.url}
            title={previewDoc.title[locale]}
            type={previewDoc.fileType}
          />
        ) : null}
      </AppModal>
    </Stack>
  );
}
