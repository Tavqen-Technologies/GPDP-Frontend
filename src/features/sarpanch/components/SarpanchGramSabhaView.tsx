import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuArrowLeft, LuCircleCheck, LuClipboardList, LuClock, LuEye, LuFileCheck2, LuPlus, LuUsers } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { DocumentViewer } from '@/features/citizen-shared';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { sarpanchService } from '../services/sarpanch.service';
import { SarpanchAlertStrip, SarpanchStatCard, SarpanchStatusBadge } from './SarpanchPrimitives';

type MeetingFilterTab = 'ALL' | 'UPCOMING' | 'PAST';

export function SarpanchGramSabhaMeetingsView() {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const [tab, setTab] = useState<MeetingFilterTab>('ALL');

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchGramSabha(),
    queryFn: () => sarpanchService.getGramSabhaMeetings(),
    enabled: mocksReady,
  });

  const meetings = (query.data?.meetings ?? []).filter((m) =>
    tab === 'ALL' ? true : m.status === tab,
  );

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="flex-end" gap="4" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'ग्राम सभा' : 'Gram Sabha'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'ग्राम सभा बैठकें' : 'Gram Sabha Meetings'}
          </Text>
          <Text fontSize="0.9375rem" color="#111827">
            {locale === 'hi'
              ? 'आगामी बैठक कार्यसूची की समीक्षा करें और पिछली बैठकों के निर्णय व जिम्मेदारियाँ जांचें।'
              : 'Review upcoming draft agendas and monitor action owners from past meetings.'}
          </Text>
        </Stack>

        <AppLinkButton href={ROUTES.SARPANCH.DASHBOARD} variant="outline" size="sm">
          {locale === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
        </AppLinkButton>
      </Flex>

      <HStack gap="2" flexWrap="wrap">
        {(
          [
            { key: 'ALL', hi: 'सभी बैठकें', en: 'All Meetings' },
            { key: 'UPCOMING', hi: 'आगामी', en: 'Upcoming' },
            { key: 'PAST', hi: 'पिछली बैठकें', en: 'Past Meetings' },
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

      {!mocksReady || query.isLoading ? <CardSkeleton count={2} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'ग्राम सभा बैठकें लोड नहीं हो सकीं' : 'Could not load meetings'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      <Stack gap="4">
        {meetings.map((meeting) => (
          <BaseCard key={meeting.id} bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
            <Flex justifyContent="space-between" alignItems="center" gap="4" flexWrap="wrap">
              <Stack gap="1.5" flex="1" minW="0">
                <HStack gap="2" flexWrap="wrap">
                  <Text fontSize="0.8125rem" fontWeight="700" color="#0F3D6E">
                    {meeting.code}
                  </Text>
                  <SarpanchStatusBadge
                    tone={meeting.status === 'UPCOMING' ? 'info' : 'completed'}
                    label={
                      meeting.status === 'UPCOMING'
                        ? locale === 'hi'
                          ? 'आगामी बैठक'
                          : 'Upcoming'
                        : locale === 'hi'
                          ? 'संपन्न बैठक'
                          : 'Completed'
                    }
                  />
                </HStack>
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {meeting.title[locale]}
                </Text>
                <Text fontSize="0.875rem" color="#111827">
                  {meeting.dateLabel[locale]} • {meeting.timeLabel[locale]} •{' '}
                  {meeting.venue[locale]}
                </Text>
                <Text fontSize="0.8125rem" color="#64748B">
                  {locale === 'hi'
                    ? `कार्यसूची विषय: ${meeting.agendaItems.length} • निर्णय: ${meeting.decisionsCount}`
                    : `Agenda topics: ${meeting.agendaItems.length} • Decisions: ${meeting.decisionsCount}`}
                </Text>
              </Stack>

              <HStack gap="2" flexWrap="wrap">
                <AppLinkButton
                  href={ROUTES.SARPANCH.GRAM_SABHA_AGENDA(meeting.id)}
                  variant={meeting.status === 'UPCOMING' ? 'primary' : 'outline'}
                  size="sm"
                >
                  {locale === 'hi' ? 'प्रारूप कार्यसूची' : 'Draft Agenda'}
                </AppLinkButton>
                <AppLinkButton
                  href={ROUTES.SARPANCH.GRAM_SABHA_MINUTES(meeting.id)}
                  variant="outline"
                  size="sm"
                >
                  {locale === 'hi' ? 'कार्यवाही व जिम्मेदारियाँ' : 'Minutes & Owners'}
                </AppLinkButton>
                <AppLinkButton
                  href={ROUTES.SARPANCH.GRAM_SABHA_DETAIL(meeting.id)}
                  variant="ghost"
                  size="sm"
                >
                  {locale === 'hi' ? 'विवरण' : 'Overview'}
                </AppLinkButton>
              </HStack>
            </Flex>
          </BaseCard>
        ))}
      </Stack>
    </Stack>
  );
}

export function SarpanchGramSabhaDetailView({ id }: { id: string }) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchGramSabhaDetail(id),
    queryFn: () => sarpanchService.getGramSabhaDetail(id),
    enabled: mocksReady,
  });
  const meeting = query.data;

  return (
    <Stack gap="5">
      <Flex justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'ग्राम सभा' : 'Gram Sabha'} / {meeting?.code ?? id}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {meeting?.title[locale] ?? (locale === 'hi' ? 'बैठक विवरण' : 'Meeting Overview')}
          </Text>
        </Stack>
        <AppLinkButton
          href={ROUTES.SARPANCH.GRAM_SABHA}
          variant="outline"
          size="sm"
          startIcon={<LuArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          {locale === 'hi' ? 'सभी बैठकें' : 'All Meetings'}
        </AppLinkButton>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={2} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'बैठक विवरण नहीं मिला' : 'Meeting not found'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && meeting ? (
        <>
          <SarpanchAlertStrip tone="info">
            {meeting.dateLabel[locale]} • {meeting.timeLabel[locale]} • {meeting.venue[locale]}
          </SarpanchAlertStrip>

          <HStack gap="3" flexWrap="wrap">
            <AppLinkButton href={ROUTES.SARPANCH.GRAM_SABHA_AGENDA(meeting.id)} variant="primary">
              {locale === 'hi' ? 'प्रारूप कार्यसूची समीक्षा' : 'Review Draft Agenda'}
            </AppLinkButton>
            <AppLinkButton href={ROUTES.SARPANCH.GRAM_SABHA_MINUTES(meeting.id)} variant="outline">
              {locale === 'hi' ? 'कार्यवाही व जिम्मेदारियाँ' : 'Minutes & Action Owners'}
            </AppLinkButton>
          </HStack>

          <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
            <Stack gap="3">
              <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                {locale === 'hi' ? 'शामिल कार्यसूची विषय' : 'Agenda Topics'}
              </Text>
              <Stack gap="2.5">
                {meeting.agendaItems.map((item) => (
                  <Box
                    key={item.id}
                    p="3"
                    borderRadius="12px"
                    bg="#EBF2F9"
                    borderWidth="1px"
                    borderColor="#E7EDF3"
                  >
                    <Text fontSize="0.9375rem" fontWeight="700" color="#111827">
                      {item.order}. {item.title[locale]}
                    </Text>
                    <Text fontSize="0.8125rem" color="#64748B">
                      {item.subtitle[locale]} •{' '}
                      {locale === 'hi' ? `वार्ड ${item.wardNumber}` : `Ward ${item.wardNumber}`} •{' '}
                      {item.durationMinutes} {locale === 'hi' ? 'मिनट' : 'mins'}
                    </Text>
                  </Box>
                ))}
              </Stack>
            </Stack>
          </BaseCard>
        </>
      ) : null}
    </Stack>
  );
}

export function SarpanchGramSabhaAgendaView({ id }: { id: string }) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [wardNumber, setWardNumber] = useState('04');
  const [description, setDescription] = useState('');

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchGramSabhaDetail(id),
    queryFn: () => sarpanchService.getGramSabhaDetail(id),
    enabled: mocksReady,
  });

  const addMutation = useMutation({
    mutationFn: () =>
      sarpanchService.addAgendaTopic(id, {
        title: title.trim(),
        wardNumber,
        description: description.trim(),
      }),
    onSuccess: () => {
      setTitle('');
      setDescription('');
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.userScoped.sarpanchGramSabhaDetail(id),
      });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'sarpanch'] });
      notify.success({
        title: locale === 'hi' ? 'चर्चा का नया विषय कार्यसूची में जोड़ा गया' : 'Agenda topic added',
      });
    },
  });

  const meeting = query.data;

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'ग्राम सभा' : 'Gram Sabha'} /{' '}
            {locale === 'hi' ? 'प्रारूप कार्यसूची' : 'Draft Agenda'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'प्रारूप कार्यसूची समीक्षा' : 'Draft Agenda Review'}
          </Text>
        </Stack>

        <AppLinkButton
          href={ROUTES.SARPANCH.GRAM_SABHA}
          variant="outline"
          size="sm"
          startIcon={<LuArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
        >
          {locale === 'hi' ? 'सभी बैठकें' : 'All Meetings'}
        </AppLinkButton>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={3} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'कार्यसूची लोड नहीं हो सकी' : 'Could not load agenda'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && meeting ? (
        <>
          <SarpanchAlertStrip tone="info">
            {meeting.title[locale]} • {meeting.dateLabel[locale]} ({meeting.timeLabel[locale]}) •{' '}
            {meeting.venue[locale]}
          </SarpanchAlertStrip>

          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <HStack justifyContent="space-between">
                  <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'प्रस्तावित चर्चा बिंदु' : 'Proposed Discussion Points'}
                  </Text>
                  <SarpanchStatusBadge
                    tone="info"
                    label={`${meeting.agendaItems.length} ${locale === 'hi' ? 'बिंदु' : 'items'}`}
                  />
                </HStack>

                <Stack gap="2.5">
                  {meeting.agendaItems.map((item) => (
                    <Box
                      key={item.id}
                      p="3.5"
                      borderRadius="12px"
                      bg="#EBF2F9"
                      borderWidth="1px"
                      borderColor="#E7EDF3"
                    >
                      <Flex justifyContent="space-between" alignItems="center" gap="2" mb="1">
                        <Text fontSize="0.9375rem" fontWeight="700" color="#111827">
                          {item.order}. {item.title[locale]}
                        </Text>
                        <SarpanchStatusBadge
                          tone="approved"
                          label={`${item.durationMinutes} ${locale === 'hi' ? 'मिनट' : 'min'}`}
                        />
                      </Flex>
                      <Text fontSize="0.8125rem" color="#64748B">
                        {item.subtitle[locale]} •{' '}
                        {locale === 'hi' ? `वार्ड ${item.wardNumber}` : `Ward ${item.wardNumber}`}
                      </Text>
                    </Box>
                  ))}
                </Stack>
              </Stack>
            </BaseCard>

            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'चर्चा का नया विषय जोड़ें' : 'Add Agenda Topic'}
                </Text>
                <TextField
                  label={locale === 'hi' ? 'विषय शीर्षक' : 'Topic Title'}
                  placeholder={
                    locale === 'hi'
                      ? 'जैसे: प्राथमिक विद्यालय बाउंड्री वॉल मरम्मत'
                      : 'e.g., Primary School boundary wall repair'
                  }
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <SelectField
                  label={locale === 'hi' ? 'संबंधित वार्ड' : 'Ward'}
                  value={wardNumber}
                  onChange={setWardNumber}
                  options={[
                    { value: 'सभी', label: locale === 'hi' ? 'सभी वार्ड' : 'All Wards' },
                    { value: '01', label: locale === 'hi' ? 'वार्ड 01' : 'Ward 01' },
                    { value: '02', label: locale === 'hi' ? 'वार्ड 02' : 'Ward 02' },
                    { value: '03', label: locale === 'hi' ? 'वार्ड 03' : 'Ward 03' },
                    { value: '04', label: locale === 'hi' ? 'वार्ड 04' : 'Ward 04' },
                    { value: '05', label: locale === 'hi' ? 'वार्ड 05' : 'Ward 05' },
                  ]}
                />
                <TextareaField
                  label={locale === 'hi' ? 'विवरण' : 'Description'}
                  placeholder={
                    locale === 'hi' ? 'चर्चा का मुख्य बिंदु संक्षेप में लिखें...' : 'Brief agenda note...'
                  }
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <AppButton
                  type="button"
                  variant="primary"
                  loading={addMutation.isPending}
                  disabled={title.trim().length < 3 || description.trim().length < 3}
                  startIcon={<LuPlus size={16} strokeWidth={ICON_STROKE_WIDTH} />}
                  onClick={() => addMutation.mutate()}
                >
                  {locale === 'hi' ? 'विषय जोड़ें' : 'Add Discussion Point'}
                </AppButton>
              </Stack>
            </BaseCard>
          </Grid>
        </>
      ) : null}
    </Stack>
  );
}

export function SarpanchGramSabhaMinutesView({ id }: { id: string }) {
  const locale = useLocale() as AppLocale;
  const mocksReady = useMocksReady();
  const queryClient = useQueryClient();
  const [remark, setRemark] = useState('');
  const [showDoc, setShowDoc] = useState(false);

  const query = useQuery({
    queryKey: QUERY_KEYS.userScoped.sarpanchGramSabhaDetail(id),
    queryFn: () => sarpanchService.getGramSabhaDetail(id),
    enabled: mocksReady,
  });

  const remarkMutation = useMutation({
    mutationFn: (confirm: boolean) =>
      sarpanchService.submitMinutesRemark(id, {
        message: remark.trim() || (confirm ? 'पुष्टि की गई / Confirmed' : 'समीक्षा टिप्पणी'),
        confirm,
      }),
    onSuccess: (_, confirm) => {
      setRemark('');
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.userScoped.sarpanchGramSabhaDetail(id),
      });
      void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'sarpanch'] });
      notify.success({
        title: confirm
          ? locale === 'hi'
            ? 'कार्यवाही विवरण की पुष्टि की गई'
            : 'Minutes confirmed'
          : locale === 'hi'
            ? 'कार्यवाही पर टिप्पणी भेजी गई'
            : 'Minutes remark submitted',
      });
    },
  });

  const meeting = query.data;

  return (
    <Stack gap={{ base: '5', md: '6' }}>
      <Flex justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
        <Stack gap="1">
          <Text fontSize="0.8125rem" fontWeight="600" color="#0F3D6E">
            GPDP / {locale === 'hi' ? 'ग्राम सभा' : 'Gram Sabha'} /{' '}
            {locale === 'hi' ? 'कार्यवाही व जिम्मेदारियाँ' : 'Minutes & Action Owners'}
          </Text>
          <Text
            as="h1"
            fontSize={{ base: '1.375rem', md: '1.75rem' }}
            fontWeight="700"
            color="#111827"
          >
            {locale === 'hi' ? 'कार्यवाही और जिम्मेदार अधिकारी' : 'Minutes & Action Owners'}
          </Text>
        </Stack>

        <HStack gap="2">
          <AppButton
            type="button"
            variant="outline"
            size="sm"
            startIcon={<LuEye size={15} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => setShowDoc(true)}
          >
            {locale === 'hi' ? 'कार्यवाही पत्रक देखें' : 'Minutes PDF'}
          </AppButton>
          <AppLinkButton
            href={ROUTES.SARPANCH.GRAM_SABHA}
            variant="outline"
            size="sm"
            startIcon={<LuArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />}
          >
            {locale === 'hi' ? 'सभी बैठकें' : 'All Meetings'}
          </AppLinkButton>
        </HStack>
      </Flex>

      {!mocksReady || query.isLoading ? <CardSkeleton count={4} /> : null}
      {query.isError ? (
        <ErrorState
          title={locale === 'hi' ? 'कार्यवाही लोड नहीं हो सकी' : 'Could not load minutes'}
          description={locale === 'hi' ? 'कृपया पुनः प्रयास करें।' : 'Please try again.'}
          onRetry={() => query.refetch()}
        />
      ) : null}

      {mocksReady && meeting ? (
        <>
          <Grid
            templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }}
            gap={{ base: '3.5', md: '5' }}
          >
            <SarpanchStatCard
              label={locale === 'hi' ? 'कुल निर्णय' : 'Total Decisions'}
              value={meeting.decisionsCount}
              icon={<LuClipboardList size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="blue"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'पूर्ण कार्य' : 'Completed'}
              value={meeting.completedActionsCount}
              icon={<LuCircleCheck size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="green"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'लंबित कार्य' : 'Pending Actions'}
              value={meeting.pendingActionsCount}
              icon={<LuClock size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="amber"
            />
            <SarpanchStatCard
              label={locale === 'hi' ? 'जिम्मेदार अधिकारी' : 'Action Owners'}
              value={meeting.ownersCount}
              icon={<LuUsers size={22} strokeWidth={ICON_STROKE_WIDTH} />}
              tone="purple"
            />
          </Grid>

          <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="5">
            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'निर्णय एवं क्रियान्वयन स्थिति' : 'Decisions & Action Status'}
                </Text>
                <Stack gap="2.5">
                  {meeting.actionOwners.map((owner) => (
                    <Flex
                      key={owner.id}
                      p="3.5"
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
                        <Text fontSize="0.9375rem" fontWeight="700" color="#111827">
                          {owner.title[locale]}
                        </Text>
                        <Text fontSize="0.8125rem" color="#64748B">
                          {owner.owner[locale]} • {owner.dueLabel[locale]}
                        </Text>
                      </Stack>
                      <SarpanchStatusBadge
                        tone={
                          owner.status === 'COMPLETED'
                            ? 'completed'
                            : owner.status === 'IN_PROGRESS'
                              ? 'inProgress'
                              : 'pending'
                        }
                        label={
                          owner.status === 'COMPLETED'
                            ? locale === 'hi'
                              ? 'पूर्ण'
                              : 'Completed'
                            : owner.status === 'IN_PROGRESS'
                              ? locale === 'hi'
                                ? 'प्रगति पर'
                                : 'In Progress'
                              : locale === 'hi'
                                ? 'लंबित'
                                : 'Pending'
                        }
                      />
                    </Flex>
                  ))}
                </Stack>
              </Stack>
            </BaseCard>

            <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="18px">
              <Stack gap="3.5">
                <Text fontSize="1.0625rem" fontWeight="700" color="#111827">
                  {locale === 'hi' ? 'कार्यवाही पुष्टि एवं टिप्पणी' : 'Confirm Minutes / Remark'}
                </Text>
                <TextareaField
                  label={locale === 'hi' ? 'सरपंच टिप्पणी' : 'Minutes Remark'}
                  placeholder={
                    locale === 'hi'
                      ? 'जैसे: नल-जल पाइपलाइन की समय सीमा अगले सप्ताह तक निर्धारित की जाए।'
                      : 'Add remark or confirmation note...'
                  }
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                />
                <HStack gap="2.5" flexWrap="wrap">
                  <AppButton
                    type="button"
                    variant="primary"
                    loading={remarkMutation.isPending}
                    startIcon={<LuFileCheck2 size={15} strokeWidth={ICON_STROKE_WIDTH} />}
                    onClick={() => remarkMutation.mutate(true)}
                  >
                    {locale === 'hi' ? 'पुष्टि करें' : 'Confirm Minutes'}
                  </AppButton>
                  <AppButton
                    type="button"
                    variant="outline"
                    loading={remarkMutation.isPending}
                    disabled={remark.trim().length < 3}
                    onClick={() => remarkMutation.mutate(false)}
                  >
                    {locale === 'hi' ? 'टिप्पणी भेजें' : 'Send Remark'}
                  </AppButton>
                </HStack>

                {meeting.minutesRemarks.length > 0 ? (
                  <Stack gap="2" pt="2">
                    {meeting.minutesRemarks.map((entry) => (
                      <Box
                        key={entry.id}
                        p="2.5"
                        borderRadius="12px"
                        bg="#EBF2F9"
                        borderWidth="1px"
                        borderColor="#DCE5EE"
                      >
                        <Text fontSize="0.8125rem" color="#111827">
                          {entry.message}
                        </Text>
                      </Box>
                    ))}
                  </Stack>
                ) : null}
              </Stack>
            </BaseCard>
          </Grid>
        </>
      ) : null}

      <AppModal
        open={showDoc}
        onOpenChange={setShowDoc}
        title={locale === 'hi' ? 'ग्राम सभा कार्यवाही दस्तावेज़' : 'Gram Sabha Minutes Document'}
        size="lg"
      >
        <DocumentViewer
          url="/documents/sample-gram-sabha-minutes.pdf"
          title={meeting?.title[locale] ?? 'Minutes'}
          type="PDF"
        />
      </AppModal>
    </Stack>
  );
}
