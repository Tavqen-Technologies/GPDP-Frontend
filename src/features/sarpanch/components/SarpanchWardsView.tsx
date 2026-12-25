import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuTriangleAlert, LuCircleCheck, LuHardHat, LuMessageSquarePlus, LuUsers } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { sarpanchService } from '../services/sarpanch.service';
import { SarpanchStatCard, SarpanchStatusBadge } from './SarpanchPrimitives';

type WardFilterChip = 'ALL' | 'OPEN' | 'OVERDUE' | 'WORKS';

const WARD_NUMBERS = ['01', '02', '03', '04', '05', '06', '07', '08'];

export function SarpanchWardsView({ initialWard = '04' }: { initialWard?: string }) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const normalizedWard = WARD_NUMBERS.includes(initialWard) ? initialWard : '04';
  const [selectedWard, setSelectedWard] = useState(normalizedWard);
  const [filterChip, setFilterChip] = useState<WardFilterChip>('ALL');

  const [complaintId, setComplaintId] = useState('CMP-105');
  const [officer, setOfficer] = useState('SACHIV');
  const [message, setMessage] = useState('');

  const wardQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchWards(selectedWard),
    queryFn: () => sarpanchService.getWards(selectedWard),
    enabled: mocksReady,
  });

  const requestUpdateMutation = useMutation({
    mutationFn: () =>
      sarpanchService.requestWardUpdate(selectedWard, {
        complaintId: complaintId.trim() || 'CMP-105',
        officer:
          officer === 'SACHIV'
            ? locale === 'hi'
              ? 'पंचायत सचिव'
              : 'Panchayat Sachiv'
            : officer === 'GRS'
              ? 'GRS'
              : locale === 'hi'
                ? 'सहायक सचिव'
                : 'Sahayak Sachiv',
        message: message.trim(),
      }),
    onSuccess: () => {
      setMessage('');
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.userScoped.sarpanchWards(selectedWard),
      });
      notify.success({
        title: locale === 'hi' ? 'अपडेट अनुरोध भेजा गया' : 'Update request sent',
      });
    },
  });

  const wardOptions = WARD_NUMBERS.map((num) => ({
    value: num,
    label: locale === 'hi' ? `वार्ड ${num}` : `Ward ${num}`,
  }));

  const data = wardQuery.data;
  const issues = (data?.issues ?? []).filter((item) => {
    if (filterChip === 'OVERDUE') return item.state === 'OVERDUE';
    if (filterChip === 'OPEN') return item.state !== 'RESOLVED';
    return true;
  });

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="flex-end" gap="4" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#075A95">
            GPDP / {locale === 'hi' ? 'वार्ड समीक्षा' : 'Ward Review'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#191D20"
          >
            {locale === 'hi' ? 'वार्ड के अनुसार समीक्षा' : 'Ward-wise Review'}
          </Text>
          <Text fontSize="0.9375rem" color="#344553">
            {locale === 'hi'
              ? 'प्रत्येक वार्ड की शिकायतें, देरी, प्रगति और स्टाफ अपडेट देखें।'
              : 'Inspect complaints, delays, active works, and staff follow-ups per ward.'}
          </Text>
          {data?.selectedWard ? (
            <HStack gap="2" pt="1" flexWrap="wrap">
              <SarpanchStatusBadge
                tone="info"
                label={
                  locale === 'hi'
                    ? `वार्ड प्रतिनिधि: ${data.selectedWard.representativeName.hi}`
                    : `Ward Rep: ${data.selectedWard.representativeName.en}`
                }
              />
            </HStack>
          ) : null}
        </Stack>

        <HStack gap="2.5" alignItems="flex-end" flexWrap="wrap">
          <Box w="160px">
            <SelectField
              label={locale === 'hi' ? 'वार्ड चुनें' : 'Select Ward'}
              value={selectedWard}
              onChange={(val) => {
                setSelectedWard(val);
                navigate(ROUTES.SARPANCH.WARD_DETAIL(val), { replace: true });
              }}
              options={wardOptions}
              size="sm"
            />
          </Box>
          <AppLinkButton href={ROUTES.SARPANCH.DASHBOARD} variant="outline" size="sm">
            {locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
          </AppLinkButton>
        </HStack>
      </Flex>

      {/* Filter Chips */}
      <HStack gap="2" flexWrap="wrap">
        {(
          [
            { key: 'ALL', labelHi: 'सभी मुद्दे', labelEn: 'All Issues' },
            { key: 'OPEN', labelHi: 'खुली शिकायतें', labelEn: 'Open Complaints' },
            { key: 'OVERDUE', labelHi: 'समय सीमा पार', labelEn: 'Overdue' },
            { key: 'WORKS', labelHi: 'चालू कार्य', labelEn: 'Active Works' },
          ] as const
        ).map((chip) => {
          const active = filterChip === chip.key;
          return (
            <AppButton
              key={chip.key}
              type="button"
              size="sm"
              variant="outline"
              bg={active ? '#DFE8FF' : '#FFFFFF'}
              color={active ? '#174D88' : '#344553'}
              borderColor={active ? '#075A95' : '#D7E1EB'}
              _hover={{
                bg: active ? '#DFE8FF' : '#F6FAFD',
                color: active ? '#174D88' : '#075A95',
              }}
              onClick={() => setFilterChip(chip.key)}
            >
              {locale === 'hi' ? chip.labelHi : chip.labelEn}
            </AppButton>
          );
        })}
      </HStack>

      {!mocksReady || wardQuery.isLoading ? <CardSkeleton count={4} /> : null}
      {wardQuery.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'वार्ड विवरण लोड नहीं हो सका' : 'Could not load ward summary'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => wardQuery.refetch()}
        />
      ) : null}

      {mocksReady && data ? (
        <>
          <Grid
            templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }}
            gap={{ base: '3.5', md: '5' }}
          >
            <SarpanchStatCard
              label={
                locale === 'hi' ? `वार्ड ${selectedWard} जनसंख्या` : `Ward ${selectedWard} Population`
              }
              value={data.selectedWard.population}
              icon={<LuUsers size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="blue"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'खुली शिकायतें' : 'Open Complaints'}
              value={data.selectedWard.openComplaints}
              icon={<LuMessageSquarePlus size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="amber"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'समय सीमा पार' : 'Overdue'}
              value={data.selectedWard.overdueComplaints}
              icon={<LuTriangleAlert size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="red"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'चालू कार्य' : 'Active Works'}
              value={data.selectedWard.activeWorks}
              icon={<LuHardHat size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="purple"
            />
          </Grid>

          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            {/* Left: Ward Issues */}
            <BaseCard bg="#FFFFFF" borderColor="#E6EDF4" borderRadius="18px">
              <Stack gap="4">
                <Flex justifyContent="space-between" alignItems="center">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#191D20">
                    {locale === 'hi'
                      ? `वार्ड ${selectedWard} मुद्दे और प्रगति`
                      : `Ward ${selectedWard} Issues & Progress`}
                  </Text>
                  <AppLinkButton href={ROUTES.SARPANCH.COMPLAINTS} variant="ghost" size="sm">
                    {locale === 'hi' ? 'सभी शिकायतें' : 'All Complaints'}
                  </AppLinkButton>
                </Flex>

                {issues.length === 0 ? (
                  <EmptyState
                    title={locale === 'hi' ? 'इस श्रेणी में कोई मुद्दा नहीं' : 'No issues in this filter'}
                    description={
                      locale === 'hi'
                        ? 'दूसरा फ़िल्टर या अन्य वार्ड चुनें।'
                        : 'Select another filter or switch ward.'
                    }
                  />
                ) : (
                  <Stack gap="3">
                    {issues.map((issue) => (
                      <Flex
                        key={issue.id}
                        p="3.5"
                        borderRadius="14px"
                        bg="#F6FAFD"
                        borderWidth="1px"
                        borderColor="#E6EDF4"
                        justifyContent="space-between"
                        alignItems="center"
                        gap="3"
                        flexWrap="wrap"
                      >
                        <Stack gap="1" flex="1" minW="0">
                          <HStack gap="2" flexWrap="wrap">
                            <Text fontSize="0.75rem" fontWeight="700" color="#075A95">
                              {issue.ticketNumber}
                            </Text>
                            <SarpanchStatusBadge
                              tone={
                                issue.state === 'OVERDUE'
                                  ? 'rejected'
                                  : issue.state === 'RESOLVED'
                                    ? 'completed'
                                    : 'inProgress'
                              }
                              label={
                                issue.state === 'OVERDUE'
                                  ? locale === 'hi'
                                    ? 'समय सीमा पार'
                                    : 'Overdue'
                                  : issue.state === 'RESOLVED'
                                    ? locale === 'hi'
                                      ? 'समाधान'
                                      : 'Resolved'
                                    : locale === 'hi'
                                      ? 'प्रगति पर'
                                      : 'In Progress'
                              }
                            />
                          </HStack>
                          <Text fontSize="0.9375rem" fontWeight="600" color="#191D20">
                            {issue.title[locale]}
                          </Text>
                          <Text fontSize="0.8125rem" color="#566779">
                            {issue.category[locale]} • {issue.slaDeadlineNote[locale]}
                          </Text>
                        </Stack>
                        <AppLinkButton
                          href={ROUTES.SARPANCH.COMPLAINT_DETAIL(issue.id)}
                          variant="outline"
                          size="sm"
                        >
                          {locale === 'hi' ? 'फ़ॉलो-अप देखें' : 'Follow Up'}
                        </AppLinkButton>
                      </Flex>
                    ))}
                  </Stack>
                )}
              </Stack>
            </BaseCard>

            {/* Right: Request Staff Update + Recent Updates */}
            <Stack gap="5">
              <BaseCard bg="#FFFFFF" borderColor="#E6EDF4" borderRadius="18px">
                <Stack gap="3.5">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#191D20">
                    {locale === 'hi' ? 'स्टाफ से अपडेट माँगें' : 'Request Staff Update'}
                  </Text>
                  <TextField
                    label={locale === 'hi' ? 'शिकायत / कार्य क्रमांक' : 'Ticket / Work ID'}
                    value={complaintId}
                    onChange={(e) => setComplaintId(e.target.value)}
                  />
                  <SelectField
                    label={locale === 'hi' ? 'अधिकारी चुनें' : 'Assign Officer'}
                    value={officer}
                    onChange={setOfficer}
                    options={[
                      {
                        value: 'SACHIV',
                        label: locale === 'hi' ? 'पंचायत सचिव' : 'Panchayat Sachiv',
                      },
                      { value: 'GRS', label: locale === 'hi' ? 'ग्राम रोजगार सहायक (GRS)' : 'GRS' },
                      {
                        value: 'SAHAYAK',
                        label: locale === 'hi' ? 'सहायक सचिव' : 'Sahayak Sachiv',
                      },
                    ]}
                  />
                  <TextareaField
                    label={locale === 'hi' ? 'निर्देश / संदेश' : 'Instructions / Message'}
                    placeholder={
                      locale === 'hi'
                        ? 'जैसे: कृपया आज शाम तक प्रगति रिपोर्ट साझा करें।'
                        : 'e.g., Please share status update before 5 PM today.'
                    }
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <AppButton
                    variant="primary"
                    loading={requestUpdateMutation.isPending}
                    disabled={message.trim().length < 3}
                    onClick={() => requestUpdateMutation.mutate()}
                  >
                    {locale === 'hi' ? 'अपडेट अनुरोध भेजें' : 'Send Update Request'}
                  </AppButton>
                </Stack>
              </BaseCard>

              <BaseCard bg="#FFFFFF" borderColor="#E6EDF4" borderRadius="18px">
                <Stack gap="3">
                  <HStack gap="2">
                    <LuCircleCheck size={18} color="#075A95" strokeWidth={ICON_STROKE_WIDTH} />
                    <Text fontSize="1.0625rem" fontWeight="700" color="#191D20">
                      {locale === 'hi' ? 'हाल के अपडेट' : 'Recent Updates'}
                    </Text>
                  </HStack>

                  <Stack gap="2.5">
                    {data.updates.map((upd) => (
                      <Box
                        key={upd.id}
                        p="3"
                        borderRadius="12px"
                        bg="#F6FAFD"
                        borderWidth="1px"
                        borderColor="#E6EDF4"
                      >
                        <Flex justifyContent="space-between" alignItems="center" gap="2" mb="1">
                          <Text fontSize="0.875rem" fontWeight="700" color="#191D20">
                            {upd.title[locale]}
                          </Text>
                          <SarpanchStatusBadge tone={upd.tone} label={upd.statusLabel[locale]} />
                        </Flex>
                        <Text fontSize="0.8125rem" color="#566779">
                          {upd.subtitle[locale]}
                        </Text>
                      </Box>
                    ))}
                  </Stack>
                </Stack>
              </BaseCard>
            </Stack>
          </Grid>
        </>
      ) : null}
    </Stack>
  );
}
