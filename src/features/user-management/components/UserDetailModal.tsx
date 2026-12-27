import { Badge, Box, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LuActivity, LuShield, LuUserCheck, LuX } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useState } from 'react';
import { BaseCard } from '@/components/cards/base-card';
import { AppAlert } from '@/components/feedback/alert';
import { notify } from '@/components/feedback/toast';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { ROLES_CONFIG } from '@/config/roles.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useAuthQueryReady } from '@/hooks/useAuth';
import { AppApiError } from '@/services/api/errors';
import { JIVNARA_SHADOWS } from '@/theme';
import type { AppLocale, User } from '@/types';
import { userService } from '../services/user.service';

export function UserDetailModal({
  userId,
  initialUser,
  canView = true,
  canEdit,
  onClose,
}: {
  userId: string | null;
  initialUser?: User | null;
  canView?: boolean;
  canEdit: boolean;
  onClose: () => void;
}) {
  const locale = useLocale() as AppLocale;
  const queryClient = useQueryClient();
  const { isProtectedReady, user: currentUser } = useAuthQueryReady();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editWard, setEditWard] = useState('');
  const [editDesignation, setEditDesignation] = useState('');
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.userManagementDetail(
      currentUser?.id ?? 'anonymous',
      userId ?? 'none',
    ),
    queryFn: () => userService.getUserDetail(userId!),
    enabled: isProtectedReady && Boolean(userId && canView),
    retry: false,
    staleTime: 60_000,
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      userService.updateUser(userId!, {
        fullName: editName.trim() || undefined,
        wardNumber: editWard.trim() || undefined,
        designation: editDesignation.trim() || undefined,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userScoped.userManagementAll });
      setEditing(false);
      notify.success({ title: locale === 'hi' ? 'विवरण अपडेट किया गया' : 'User details updated' });
    },
    onError: (err) => {
      setErrMsg(err instanceof AppApiError ? err.messageKey : 'Update failed');
    },
  });

  if (!userId) return null;

  const user: User | undefined = detailQuery.data?.data.user ?? initialUser ?? undefined;
  const logs = detailQuery.data?.data.activityLogs ?? [];

  return (
    <Box
      position="fixed"
      inset="0"
      zIndex={1400}
      bg="#10294B52"
      backdropFilter="blur(4px)"
      display="flex"
      alignItems="center"
      justifyContent="center"
      p="4"
      overflowY="auto"
    >
      <Box maxW="720px" w="full" boxShadow={JIVNARA_SHADOWS.dialog} borderRadius="20px">
        <BaseCard>
        <Stack gap="4">
          <HStack justifyContent="space-between" alignItems="center">
            <HStack gap="2.5">
              <LuUserCheck size={20} color="#0F3D6E" />
              <Text as="h2" textStyle="heading4" color="#111827">
                {locale === 'hi' ? 'उपयोगकर्ता खाता विवरण एवं लॉग' : 'User Account Details & Activity'}
              </Text>
            </HStack>
            <AppButton size="sm" variant="ghost" onClick={onClose} aria-label="Close">
              <LuX size={18} />
            </AppButton>
          </HStack>

          {detailQuery.isLoading && !user ? (
            <Text color="#64748B">{locale === 'hi' ? 'लोड हो रहा है...' : 'Loading...'}</Text>
          ) : !user ? (
            <AppAlert status="error" title="Error" description={locale === 'hi' ? 'डेटा उपलब्ध नहीं' : 'Unable to load account details'} />
          ) : (
            <Stack gap="4">
              {errMsg ? <AppAlert status="error" title="Error" description={errMsg} /> : null}

              <Box bg="#EBF2F9" p="4" borderRadius="14px" borderWidth="1px" borderColor="#DCE5EE">
                <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
                  <Stack gap="0.5">
                    <Text fontSize="xs" color="#64748B">{locale === 'hi' ? 'पूरा नाम' : 'Full Name'}</Text>
                    <Text fontWeight="700" color="#111827">{user.fullName}</Text>
                  </Stack>
                  <Stack gap="0.5">
                    <Text fontSize="xs" color="#64748B">{locale === 'hi' ? 'लॉगिन आईडी' : 'Login ID'}</Text>
                    <Badge bg="#EBF2F9" color="#0F3D6E" alignSelf="flex-start" px="2.5" borderRadius="full">
                      {user.loginId}
                    </Badge>
                  </Stack>
                  <Stack gap="0.5">
                    <Text fontSize="xs" color="#64748B">{locale === 'hi' ? 'भूमिका' : 'Role'}</Text>
                    <Text fontWeight="600" color="#0F3D6E">{ROLES_CONFIG[user.role].displayName[locale]}</Text>
                  </Stack>
                  <Stack gap="0.5">
                    <Text fontSize="xs" color="#64748B">{locale === 'hi' ? 'ग्राम पंचायत' : 'Panchayat'}</Text>
                    <Text fontWeight="600" color="#0F3D6E">{user.villageName} ({user.panchayatId})</Text>
                  </Stack>
                  <Stack gap="0.5">
                    <Text fontSize="xs" color="#64748B">{locale === 'hi' ? 'स्थिति' : 'Status'}</Text>
                    <Badge alignSelf="flex-start" bg="#EBF2F9" color="#0F3D6E" px="2.5" borderRadius="full">
                      {user.status}
                    </Badge>
                  </Stack>
                  <Stack gap="0.5">
                    <Text fontSize="xs" color="#64748B">{locale === 'hi' ? 'मोबाइल / ईमेल' : 'Contact'}</Text>
                    <Text fontSize="sm" color="#111827">
                      {user.maskedMobile} {user.email ? `• ${user.email}` : ''}
                    </Text>
                  </Stack>
                </SimpleGrid>
              </Box>

              {canEdit && !editing ? (
                <HStack justifyContent="flex-end">
                  <AppButton
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditName(user.fullName);
                      setEditWard(user.wardNumber ?? '');
                      setEditDesignation(user.designation ?? '');
                      setEditing(true);
                    }}
                  >
                    {locale === 'hi' ? 'विवरण संपादित करें' : 'Edit Authorized Details'}
                  </AppButton>
                </HStack>
              ) : null}

              {editing ? (
                <Stack gap="3" p="3.5" borderWidth="1px" borderColor="#DCE5EE" borderRadius="14px">
                  <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
                    <TextField
                      name="edit-fullname"
                      label={locale === 'hi' ? 'पूरा नाम' : 'Full Name'}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                    <TextField
                      name="edit-ward"
                      label={locale === 'hi' ? 'वार्ड' : 'Ward'}
                      value={editWard}
                      onChange={(e) => setEditWard(e.target.value)}
                    />
                    <TextField
                      name="edit-designation"
                      label={locale === 'hi' ? 'पदनाम' : 'Designation'}
                      value={editDesignation}
                      onChange={(e) => setEditDesignation(e.target.value)}
                    />
                  </SimpleGrid>
                  <HStack justifyContent="flex-end" gap="2">
                    <AppButton size="sm" variant="outline" onClick={() => setEditing(false)}>
                      {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
                    </AppButton>
                    <AppButton size="sm" variant="primary" loading={updateMutation.isPending} onClick={() => updateMutation.mutate()}>
                      {locale === 'hi' ? 'सहेजें' : 'Save Changes'}
                    </AppButton>
                  </HStack>
                </Stack>
              ) : null}

              <Stack gap="2">
                <HStack gap="2">
                  <LuShield size={16} color="#0F3D6E" />
                  <Text fontSize="sm" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'प्रदत्त अनुमतियाँ' : 'Assigned Permissions'} ({user.permissions.length})
                  </Text>
                </HStack>
                <HStack gap="1.5" flexWrap="wrap">
                  {user.permissions.slice(0, 14).map((p) => (
                    <Badge key={p} bg="#EBF2F9" color="#0F3D6E" px="2" py="0.5" borderRadius="full" fontSize="2xs">
                      {p}
                    </Badge>
                  ))}
                </HStack>
              </Stack>

              <Stack gap="2">
                <HStack gap="2">
                  <LuActivity size={16} color="#0F3D6E" />
                  <Text fontSize="sm" fontWeight="700" color="#111827">
                    {locale === 'hi' ? 'खाता गतिविधि लॉग' : 'Account Activity Logs'}
                  </Text>
                </HStack>
                {logs.length === 0 ? (
                  <Text fontSize="xs" color="#64748B">
                    {locale === 'hi' ? 'कोई गतिविधि लॉग उपलब्ध नहीं है।' : 'No recent activity recorded.'}
                  </Text>
                ) : (
                  <Stack gap="2" maxH="200px" overflowY="auto">
                    {logs.map((log) => (
                      <Box key={log.id} p="2.5" borderRadius="10px" borderWidth="1px" borderColor="#E7EDF3" bg="#FFFFFF">
                        <HStack justifyContent="space-between" gap="2" flexWrap="wrap">
                          <Badge bg="#EBF2F9" color="#0F3D6E" fontSize="2xs">{log.action}</Badge>
                          <Text fontSize="2xs" color="#64748B">{new Date(log.timestamp).toLocaleString()}</Text>
                        </HStack>
                        <Text fontSize="xs" color="#111827" mt="1">{log.details}</Text>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Stack>
            </Stack>
          )}
        </Stack>
      </BaseCard>
      </Box>
    </Box>
  );
}
