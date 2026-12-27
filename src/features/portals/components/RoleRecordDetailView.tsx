import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuArrowLeft, LuCircleCheck, LuFileText } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { ComplaintDetailSkeleton } from '@/components/feedback/skeletons';
import { TextField } from '@/components/forms/text-field';
import { AppButton, AppLinkButton } from '@/components/ui/button';
import { appToaster } from '@/components/feedback/toast';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useAuthQueryReady } from '@/hooks/useAuth';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { getPortalMetaBySlug } from '../role-metadata';
import { portalService } from '../services/portal.service';
import type { PortalRoleSlug } from '../types';
import { PortalSectionCard, PortalStatusBadge } from './PortalPrimitives';

export function RoleRecordDetailView({
  roleSlug,
  moduleSlug,
  id,
}: {
  roleSlug: PortalRoleSlug;
  moduleSlug: string;
  id: string;
}) {
  const locale = useLocale() as AppLocale;
  const { mocksReady, isProtectedReady } = useAuthQueryReady();
  const queryClient = useQueryClient();
  const meta = getPortalMetaBySlug(roleSlug);
  const [remark, setRemark] = useState('');

  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.portalDetail(roleSlug, moduleSlug, id),
    queryFn: () => portalService.getRecordDetail(roleSlug, moduleSlug, id),
    enabled: isProtectedReady && Boolean(id && id !== 'undefined' && id !== 'null'),
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      portalService.performAction(roleSlug, moduleSlug, {
        actionType: 'UPDATE_RECORD',
        recordId: id,
        nextStatusKey: 'UPDATED',
        nextStatusHi: 'अद्यतन एवं सत्यापित',
        nextStatusEn: 'Updated & Verified',
        nextTone: 'completed',
        note: remark.trim() || (locale === 'hi' ? 'विवरण पृष्ठ से टिप्पणी जोड़ी गई।' : 'Remark added from detail view.'),
      }),
    onSuccess: () => {
      setRemark('');
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.portalDetail(roleSlug, moduleSlug, id) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.portalModule(roleSlug, moduleSlug) });
      appToaster.create({
        type: 'success',
        title: locale === 'hi' ? 'टिप्पणी सफलतापूर्वक सहेजी गई।' : 'Remark saved successfully.',
      });
    },
  });

  if (!mocksReady || (detailQuery.isLoading && !detailQuery.data)) {
    return <ComplaintDetailSkeleton />;
  }

  if (detailQuery.isError && !detailQuery.data) {
    return (
      <ErrorState
        title={locale === 'hi' ? 'विवरण लोड नहीं हो सका' : 'Unable to load record details'}
        description={
          locale === 'hi'
            ? 'रिकॉर्ड जानकारी प्राप्त करने में समस्या आई। कृपया पुनः प्रयास करें।'
            : 'Failed to fetch record details. Please try again.'
        }
        retryLabel={locale === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  const record = detailQuery.data?.record;
  if (!record) {
    return (
      <EmptyState
        title={locale === 'hi' ? 'रिकॉर्ड उपलब्ध नहीं है' : 'Record Not Found'}
        description={locale === 'hi' ? 'यह प्रविष्टि हटाई गई हो सकती है या आईडी अमान्य है।' : 'This record may not exist or the ID is invalid.'}
      />
    );
  }

  return (
    <Stack gap="5">
      <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
        <AppLinkButton href={`${meta.rootRoute}/${moduleSlug}`} size="sm" variant="outline">
          <LuArrowLeft size={15} strokeWidth={ICON_STROKE_WIDTH} />
          {locale === 'hi' ? 'सूची पर लौटें' : 'Back to List'}
        </AppLinkButton>
        <PortalStatusBadge tone={record.statusTone} label={record.statusLabel[locale]} />
      </HStack>

      <PortalSectionCard title={`${record.code} — ${record.title[locale]}`} subtitle={record.subtitle[locale]}>
        <Stack gap="4">
          <Text fontSize="0.9375rem" color="#334155" lineHeight="1.65">
            {record.summary[locale]}
          </Text>

          <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }} gap="3">
            <Box p="3" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3">
              <Text fontSize="0.75rem" color="#64748B">{locale === 'hi' ? 'वार्ड / क्षेत्र' : 'Ward / Scope'}</Text>
              <Text fontWeight="700" color="#111827">{record.wardNumber}</Text>
            </Box>
            <Box p="3" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3">
              <Text fontSize="0.75rem" color="#64748B">{locale === 'hi' ? 'प्रभारी' : 'Owner / Assignee'}</Text>
              <Text fontWeight="700" color="#111827">{record.assigneeOrOwner}</Text>
            </Box>
            {Object.entries(record.details).map(([k, v]) => (
              <Box key={k} p="3" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#E7EDF3">
                <Text fontSize="0.75rem" color="#64748B">{k}</Text>
                <Text fontWeight="600" color="#111827">{v}</Text>
              </Box>
            ))}
          </Grid>

          {record.evidenceLabel ? (
            <Flex p="3.5" bg="#EBF2F9" borderRadius="12px" borderWidth="1px" borderColor="#DCE5EE" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="2">
              <HStack gap="2">
                <LuFileText size={18} color="#0F3D6E" />
                <Text fontWeight="600" color="#0F3D6E">{record.evidenceLabel}</Text>
              </HStack>
              <Link
                to={record.evidenceLabel.endsWith('.pdf') ? `/documents/${record.evidenceLabel}` : `/images/${record.evidenceLabel}`}
                target="_blank"
                style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#0F3D6E' }}
              >
                {locale === 'hi' ? 'दस्तावेज़ देखें ↗' : 'Preview Attachment ↗'}
              </Link>
            </Flex>
          ) : null}
        </Stack>
      </PortalSectionCard>

      <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap="5">
        <PortalSectionCard title={locale === 'hi' ? 'कार्रवाई समयरेखा (Audit Trail)' : 'Action Timeline'}>
          <Stack gap="3">
            {record.timeline.map((step) => (
              <Box key={step.id} p="3" borderLeftWidth="3px" borderLeftColor="#0F3D6E" bg="#EBF2F9" borderRadius="12px">
                <Flex justifyContent="space-between" gap="2" mb="1">
                  <Text fontWeight="700" fontSize="0.875rem" color="#111827">{step.actor}</Text>
                  <Text fontSize="0.75rem" color="#64748B">{step.roleLabel[locale]}</Text>
                </Flex>
                <Text fontSize="0.875rem" color="#111827">{step.note[locale]}</Text>
              </Box>
            ))}
          </Stack>
        </PortalSectionCard>

        <PortalSectionCard title={locale === 'hi' ? 'अधिकारी टिप्पणी एवं अद्यतन दर्ज करें' : 'Record Follow-Up Remark'}>
          <Stack gap="3">
            <TextField
              label={locale === 'hi' ? 'नवीन टिप्पणी / निरीक्षण निष्कर्ष' : 'New Remark / Action Note'}
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder={locale === 'hi' ? 'समीक्षा टिप्पणी लिखें...' : 'Enter review remark...'}
            />
            <AppButton
              variant="primary"
              loading={updateMutation.isPending}
              onClick={() => updateMutation.mutate()}
            >
              <LuCircleCheck size={16} strokeWidth={ICON_STROKE_WIDTH} />
              {locale === 'hi' ? 'सहेजें और अद्यतन करें' : 'Save Remark & Update'}
            </AppButton>
          </Stack>
        </PortalSectionCard>
      </Grid>
    </Stack>
  );
}
