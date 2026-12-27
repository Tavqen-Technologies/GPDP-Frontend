import { HStack, Stack, Text } from '@chakra-ui/react';
import { LuSquarePen, LuSettings } from 'react-icons/lu';
import { AppLinkButton } from '@/components/ui/button';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { BaseCard } from '@/components/cards/base-card';
import { PageHero } from '@/components/common/PageHero';
import { RepresentativeAvatar } from '@/components/common/RepresentativeAvatar';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { KeyValueList } from '@/components/data-display/key-value-list';
import { APP_CONFIG } from '@/config/app.config';
import { ROUTES } from '@/config/routes.config';
import { useAuthStore } from '@/store';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';

export function CitizenProfileView() {
  const locale = useLocale() as AppLocale;
  const tCommon = useTranslations('common');
  const tNav = useTranslations('navigation');
  const tAuth = useTranslations('auth');
  const tProfile = useTranslations('profile');
  const tAcc = useTranslations('accessibility');

  const user = useAuthStore((state) => state.user);
  const village = APP_CONFIG.activeVillage;
  const initials = (user?.fullName || 'GP').trim().slice(0, 2);

  return (
    <ResponsiveContainer>
      <Stack gap="5">
        <PageHero
          compact
          title={tProfile('title')}
          subtitle={`${village.name[locale]} • ${tCommon('ward')} ${user?.wardNumber ?? '01'}`}
          iconKey="profile"
          gradient="linear-gradient(120deg, #EBF2F9, #FDFBF7, #FFF5EB)"
          breadcrumb={[
            { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
            { label: tProfile('title') },
          ]}
          actions={
            <HStack gap="2" flexWrap="wrap">
              <AppLinkButton
                href={ROUTES.CITIZEN.PROFILE_EDIT}
                size="sm"
                variant="primary"
                startIcon={<LuSquarePen size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              >
                {tProfile('editProfile')}
              </AppLinkButton>
              <AppLinkButton
                href={ROUTES.CITIZEN.PREFERENCES}
                size="sm"
                variant="outline"
                startIcon={<LuSettings size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              >
                {tNav('preferences')}
              </AppLinkButton>
            </HStack>
          }
        />

        <BaseCard>
          <Stack gap="4">
            <HStack gap="4">
              <RepresentativeAvatar
                src={user?.avatarUrl}
                name={user?.fullName ?? '-'}
                initials={initials}
                size="64px"
                bg="citizen.pastelGreenBg"
                color="citizen.pastelGreenFg"
                borderColor="#DCE5EE"
                fontSize="xl"
              />
              <Stack gap="0.5">
                <Text as="h2" textStyle="heading3">
                  {user?.fullName ?? '-'}
                </Text>
                <Text textStyle="bodySmall" color="fg.muted">
                  {user?.maskedMobile ?? '******0000'}
                </Text>
              </Stack>
            </HStack>

            <KeyValueList
              items={[
                { label: tAuth('fullNameLabel'), value: user?.fullName ?? '-' },
                { label: tAuth('mobileLabel'), value: user?.maskedMobile ?? '-' },
                ...(user?.email ? [{ label: locale === 'hi' ? 'ईमेल (पंजीकृत)' : 'Email (Verified)', value: user.email }] : []),
                ...(user?.gender ? [{ label: locale === 'hi' ? 'लिंग' : 'Gender', value: user.gender }] : []),
                ...(user?.dob ? [{ label: locale === 'hi' ? 'जन्म तिथि' : 'Date of Birth', value: user.dob }] : []),
                ...(user?.guardianName ? [{ label: locale === 'hi' ? 'अभिभावक का नाम' : 'Guardian Name', value: user.guardianName }] : []),
                ...(user?.occupation ? [{ label: locale === 'hi' ? 'व्यवसाय' : 'Occupation', value: user.occupation }] : []),
                ...(user?.address ? [{ label: locale === 'hi' ? 'पता' : 'Address', value: user.address }] : []),
                { label: tAuth('gramPanchayatLabel'), value: village.name[locale] },
                {
                  label: locale === 'hi' ? 'जिला / राज्य' : 'District / State',
                  value: `${village.district[locale]}, ${village.state[locale]}`,
                },
                {
                  label: locale === 'hi' ? 'ग्राम' : 'Village',
                  value: user?.villageName ?? village.name[locale],
                },
                {
                  label: tAuth('wardLabel'),
                  value: `${tCommon('ward')} ${user?.wardNumber ?? '01'}`,
                },
                {
                  label: tProfile('language'),
                  value: user?.preferredLocale === 'en' ? tAcc('english') : tAcc('hindi'),
                },
              ]}
            />
            <Text textStyle="caption" color="fg.muted">
              {locale === 'hi'
                ? 'सुरक्षा कारणों से पंजीकृत मोबाइल नंबर व ईमेल में सीधा परिवर्तन उपलब्ध नहीं है।'
                : 'For account security, registered mobile number and email cannot be changed directly.'}
            </Text>
          </Stack>
        </BaseCard>
      </Stack>
    </ResponsiveContainer>
  );
}
