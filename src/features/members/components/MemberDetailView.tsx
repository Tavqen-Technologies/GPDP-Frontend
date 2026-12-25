import { Badge, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { LuCircleCheck, LuPhone } from 'react-icons/lu';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { RepresentativeAvatar } from '@/components/common/RepresentativeAvatar';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { KeyValueList } from '@/components/data-display/key-value-list';
import { ErrorState } from '@/components/feedback/error-state';
import { PageLoader } from '@/components/feedback/page-loader';
import { AppLinkButton } from '@/components/ui/button';
import { ROUTES } from '@/config/routes.config';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useMocksReady } from '@/mocks/MockProvider';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';
import { membersService } from '../services/members.service';

export function MemberDetailView({ memberId }: { memberId: string }) {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tMembers = useTranslations('members');
  const tErrors = useTranslations('errors');

  const mocksReady = useMocksReady();
  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.public.memberDetail(memberId),
    queryFn: () => membersService.getDetail(memberId),
    enabled: mocksReady && Boolean(memberId),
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

  const member = detailQuery.data.data;

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          compact
          title={member.fullName}
          subtitle={member.designation[locale]}
          iconKey="members"
          gradient="linear-gradient(120deg, #E0E7FF, #DBEAFE, #F0F5FF)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tMembers('title'), href: ROUTES.CITIZEN.MEMBERS },
            { label: member.fullName },
          ]}
          backButton={{ label: tCommon('back'), fallbackHref: ROUTES.CITIZEN.MEMBERS }}
        />

        <BaseCard>
          <Stack gap="4">
            <HStack gap="4" flexWrap="wrap">
              <RepresentativeAvatar
                src={member.profileImageUrl}
                name={member.fullName}
                initials={member.avatarInitials}
                size="72px"
                bg="#EAF2F8"
                color="#12365B"
                borderColor="#E2E8F0"
                fontSize="1.25rem"
              />
              <Stack gap="1">
                <Text as="h2" textStyle="heading3">
                  {member.fullName}
                </Text>
                <HStack gap="2">
                  <Badge bg="action.primary.subtle" color="action.primary">
                    {member.designation[locale]}
                  </Badge>
                  {member.wardNumber ? (
                    <Badge variant="outline">
                      {tCommon('ward')} {member.wardNumber}
                    </Badge>
                  ) : null}
                </HStack>
              </Stack>
            </HStack>

            <Text textStyle="bodyMedium">{member.bio[locale]}</Text>

            <KeyValueList
              items={[
                { label: tMembers('officeHours'), value: member.officeHours ?? '-' },
                { label: tMembers('publicDeskContact'), value: member.publicDeskContact },
              ]}
            />

            <Stack gap="2">
              <Text as="h3" textStyle="heading4">
                {tMembers('responsibilities')}
              </Text>
              {member.responsibilities.map((item, idx) => (
                <HStack key={idx} gap="2" alignItems="flex-start">
                  <LuCircleCheck
                    size={ICON_SIZES.sm}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <Text textStyle="bodySmall">{item[locale]}</Text>
                </HStack>
              ))}
            </Stack>

            <AppLinkButton
              href={`tel:${member.publicDeskContact.replace(/[^+\d]/g, '')}`}
              variant="primary"
              startIcon={<LuPhone size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {tMembers('publicDeskContact')}: {member.publicDeskContact}
            </AppLinkButton>
          </Stack>
        </BaseCard>
      </Stack>
    </ResponsiveContainer>
  );
}
