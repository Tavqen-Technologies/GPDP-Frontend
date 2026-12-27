import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuBuilding2, LuPlus, LuShieldCheck } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { AppAlert } from '@/components/feedback/alert';
import { CardSkeleton } from '@/components/feedback/skeletons';
import { notify } from '@/components/feedback/toast';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useAuthQueryReady } from '@/hooks/useAuth';
import { AppApiError } from '@/services/api/errors';
import { USER_ROLES, type AppLocale } from '@/types';
import { userService } from '../services/user.service';

export function PanchayatManagementView() {
  const locale = useLocale() as AppLocale;
  const { mocksReady, isProtectedReady, user, activeRole } = useAuthQueryReady();
  const queryClient = useQueryClient();

  const [showForm, setShowForm] = useState(false);
  const [shortName, setShortName] = useState('');
  const [districtEn, setDistrictEn] = useState('Balaghat');
  const [sarpanchName, setSarpanchName] = useState('');
  const [sarpanchMobile, setSarpanchMobile] = useState('');
  const [provisionedLoginId, setProvisionedLoginId] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const panchayatsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.userManagementPanchayats(user?.id ?? 'anonymous'),
    queryFn: () => userService.listPanchayats(),
    enabled: isProtectedReady && activeRole === USER_ROLES.TAVQEN_ADMIN,
  });

  const onboardMutation = useMutation({
    mutationFn: () =>
      userService.onboardPanchayat({
        shortName: shortName.trim(),
        districtEn: districtEn.trim(),
        sarpanchName: sarpanchName.trim() || undefined,
        sarpanchMobile: sarpanchMobile.trim() || undefined,
      }),
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.userManagementAll });
      setProvisionedLoginId(res.data.initialSarpanch?.loginId ?? res.data.panchayat.code);
      setShowForm(false);
      setShortName('');
      setSarpanchName('');
      setSarpanchMobile('');
      notify.success({ title: locale === 'hi' ? 'नई ग्राम पंचायत जोड़ी गई' : 'Panchayat Onboarded' });
    },
    onError: (err) => {
      setErrMsg(err instanceof AppApiError ? err.messageKey : 'Failed to onboard Panchayat');
    },
  });

  const panchayats = panchayatsQuery.data?.data.items ?? [];

  return (
    <Stack gap="5">
      <PageHero
        compact
        title={locale === 'hi' ? 'ग्राम पंचायत मल्टी-टेनेंट प्रबंधन' : 'Multi-Tenant Panchayat Management'}
        subtitle={
          locale === 'hi'
            ? 'नई ग्राम पंचायत पंजीकृत करें और प्रारंभिक सरपंच खाता जारी करें (डेटा पृथक्करण सहित)।'
            : 'Onboard Gram Panchayats with strict tenant isolation and initial Sarpanch provisioning.'
        }
        iconKey="villages"
        actions={
          <AppButton
            variant="primary"
            startIcon={<LuPlus size={16} />}
            onClick={() => setShowForm((prev) => !prev)}
          >
            {locale === 'hi' ? 'नई पंचायत जोड़ें' : 'Onboard Panchayat'}
          </AppButton>
        }
      />

      {provisionedLoginId ? (
        <AppAlert
          status="success"
          title={locale === 'hi' ? 'ऑनबोर्डिंग पूर्ण' : 'Onboarding Completed'}
          description={`${locale === 'hi' ? 'जनित संदर्भ / सरपंच लॉगिन आईडी' : 'Generated Reference / Sarpanch Login ID'}: ${provisionedLoginId}`}
        />
      ) : null}

      {showForm ? (
        <BaseCard>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setErrMsg(null);
              if (shortName.trim().length < 2) {
                setErrMsg(locale === 'hi' ? 'गाँव का नाम आवश्यक है' : 'Village name is required');
                return;
              }
              onboardMutation.mutate();
            }}
          >
            <Stack gap="3.5">
              <Text fontWeight="700" color="#111827">
                {locale === 'hi' ? 'नई ग्राम पंचायत एवं सरपंच प्रारंभिक खाता' : 'New Panchayat & Initial Sarpanch Provisioning'}
              </Text>
              {errMsg ? <AppAlert status="error" title="Error" description={errMsg} /> : null}
              <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
                <TextField
                  name="panchayat-village"
                  label={locale === 'hi' ? 'ग्राम / पंचायत नाम' : 'Village / Panchayat Name'}
                  placeholder="Rampur"
                  value={shortName}
                  onChange={(e) => setShortName(e.target.value)}
                  required
                />
                <TextField
                  name="panchayat-district"
                  label={locale === 'hi' ? 'जिला' : 'District'}
                  value={districtEn}
                  onChange={(e) => setDistrictEn(e.target.value)}
                />
                <TextField
                  name="initial-sarpanch-name"
                  label={locale === 'hi' ? 'प्रारंभिक सरपंच नाम (वैकल्पिक)' : 'Initial Sarpanch Name (Optional)'}
                  value={sarpanchName}
                  onChange={(e) => setSarpanchName(e.target.value)}
                />
                <TextField
                  name="initial-sarpanch-mobile"
                  label={locale === 'hi' ? 'सरपंच मोबाइल (वैकल्पिक)' : 'Sarpanch Mobile (Optional)'}
                  placeholder="9876543211"
                  value={sarpanchMobile}
                  onChange={(e) => setSarpanchMobile(e.target.value)}
                />
              </SimpleGrid>
              <HStack justifyContent="flex-end" gap="2">
                <AppButton type="button" variant="outline" onClick={() => setShowForm(false)}>
                  {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
                </AppButton>
                <AppButton type="submit" variant="primary" loading={onboardMutation.isPending}>
                  {locale === 'hi' ? 'पंचायत पंजीकृत करें' : 'Register Panchayat'}
                </AppButton>
              </HStack>
            </Stack>
          </form>
        </BaseCard>
      ) : null}

      {panchayatsQuery.isLoading || !mocksReady ? (
        <CardSkeleton count={2} />
      ) : (
        <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
          {panchayats.map((p) => (
            <BaseCard key={p.id}>
              <Stack gap="3">
                <Flex justifyContent="space-between" alignItems="center">
                  <HStack gap="2">
                    <LuBuilding2 size={18} color="#0F3D6E" />
                    <Badge bg="#EBF2F9" color="#0F3D6E" borderRadius="full" px="2.5">
                      {p.code}
                    </Badge>
                  </HStack>
                  <Badge bg="#E4F6EB" color="#138808" borderRadius="full" px="2.5">
                    {p.status}
                  </Badge>
                </Flex>
                <Stack gap="0.5">
                  <Text fontWeight="700" color="#111827">{p.name[locale]}</Text>
                  <Text fontSize="sm" color="#64748B">
                    {p.block[locale]}, {p.district[locale]}, {p.state[locale]}
                  </Text>
                </Stack>
                <Box p="2.5" bg="#EBF2F9" borderRadius="10px">
                  <HStack justifyContent="space-between" fontSize="xs" color="#111827">
                    <span>{locale === 'hi' ? 'कुल वार्ड:' : 'Total Wards:'}</span>
                    <strong>{p.totalWards}</strong>
                  </HStack>
                  <HStack justifyContent="space-between" fontSize="xs" color="#138808" mt="1">
                    <HStack gap="1">
                      <LuShieldCheck size={13} />
                      <span>{locale === 'hi' ? 'डेटा पृथक्करण सक्रिय' : 'Tenant Isolation Active'}</span>
                    </HStack>
                  </HStack>
                </Box>
              </Stack>
            </BaseCard>
          ))}
        </SimpleGrid>
      )}
    </Stack>
  );
}
