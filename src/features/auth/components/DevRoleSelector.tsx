'use client';

import { Badge, Box, HStack, Stack, Text } from '@chakra-ui/react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { AppButton } from '@/components/ui/button';
import { environment } from '@/config/environment';
import { ALL_USER_ROLES, ROLES_CONFIG } from '@/config/roles.config';
import { getMockDb, MOCK_ROLE_ACCOUNTS } from '@/mocks/data/mock-db';
import { useAuthStore } from '@/store';
import type { AppLocale, UserRole } from '@/types';
import { getRoleDashboard } from '@/utils/permissions';

export function DevRoleSelector() {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');
  const mockLogin = useAuthStore((state) => state.mockLogin);

  if (process.env.NODE_ENV === 'production' || environment.isProduction) {
    return null;
  }

  const handleSelectRole = (role: UserRole) => {
    const account = MOCK_ROLE_ACCOUNTS[role];
    getMockDb().activeUserId = account.id;
    mockLogin({ user: account, role });
    router.push(getRoleDashboard(role));
  };

  return (
    <Box
      mt="5"
      p="4"
      borderWidth="1px"
      borderStyle="dashed"
      borderColor="border.strong"
      borderRadius="lg"
      bg="bg.muted"
    >
      <Stack gap="3">
        <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
          <Text textStyle="label" fontWeight="semibold">
            {tAuth('devRoleSelectorTitle')}
          </Text>
          <Badge colorPalette="blue" variant="subtle" size="sm">
            {tCommon('demoBadge')}
          </Badge>
        </HStack>

        <HStack gap="2" flexWrap="wrap">
          {ALL_USER_ROLES.map((role) => (
            <AppButton
              key={role}
              size="sm"
              variant="outline"
              onClick={() => handleSelectRole(role)}
            >
              {ROLES_CONFIG[role].displayName[locale]}
            </AppButton>
          ))}
        </HStack>
      </Stack>
    </Box>
  );
}
