import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { LuArrowUp, LuClock, LuMail, LuMapPin, LuPhone } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useLocale, useTranslations } from '@/i18n/I18nContext';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { APP_CONFIG } from '@/config/app.config';
import { ROUTES } from '@/config/routes.config';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';

const FOOTER_LINK_FOCUS = {
  outline: '3px solid #0F3D6E',
  outlineOffset: '3px',
  borderRadius: '4px',
} as const;

interface FooterLinkItem {
  label: string;
  href: string;
}

function FooterLinkList({
  heading,
  items,
  ariaLabel,
}: {
  heading: string;
  items: FooterLinkItem[];
  ariaLabel: string;
}) {
  return (
    <Box as="nav" aria-label={ariaLabel} minW="0">
      <Text
        as="h2"
        fontSize={{ base: '0.9375rem', md: '1.0625rem' }}
        fontWeight="700"
        color="#12365B"
        mb={{ base: '10px', md: '14px' }}
        lineHeight="1.35"
      >
        {heading}
      </Text>
      <Stack gap={{ base: '8px', md: '10px' }}>
        {items.map((item) => (
          <Box
            key={`${item.href}-${item.label}`}
            asChild
            fontSize={{ base: '0.8125rem', sm: '0.875rem' }}
            color="#172B3A"
            fontWeight="500"
            textDecoration="none"
            lineHeight="1.45"
            w="fit-content"
            maxW="100%"
            wordBreak="break-word"
            transition="color 150ms ease"
            _hover={{ color: '#E87919', textDecoration: 'underline' }}
            _focusVisible={FOOTER_LINK_FOCUS}
          >
            <Link to={item.href}>{item.label}</Link>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

export interface CitizenFooterProps {
  showTopWave?: boolean;
}

/**
 * Shared 4-column light pastel-blue Citizen Portal footer rendered inside CitizenLayout.
 * - Desktop (lg+): 4 equal-proportioned columns (1.35fr 1fr 1fr 1.2fr)
 * - Tablet (md): 2x2 grid
 * - Mobile (base/sm): Row 1 Branding (full width) | Row 2 Links (2 side-by-side cols) | Row 3 Contact (full width) | Row 4 Compact bottom bar
 */
export function CitizenFooter({ showTopWave = true }: CitizenFooterProps) {
  const locale = useLocale() as AppLocale;
  const tApp = useTranslations('app');
  const tNav = useTranslations('navigation');
  const village = APP_CONFIG.activeVillage;
  const office = APP_CONFIG.officeInfo;
  const currentYear = new Date().getFullYear();

  const quickLinks: FooterLinkItem[] = [
    { label: tNav('home'), href: ROUTES.CITIZEN.ROOT },
    { label: tNav('villageProfileFull'), href: ROUTES.CITIZEN.VILLAGE_PROFILE },
    { label: tNav('members'), href: ROUTES.CITIZEN.MEMBERS },
    { label: tNav('digitalNoticeBoard'), href: ROUTES.CITIZEN.NOTICES },
    { label: tNav('gramSabha'), href: ROUTES.CITIZEN.GRAM_SABHA },
    { label: tNav('projects'), href: ROUTES.CITIZEN.PROJECTS },
  ];

  const citizenServiceLinks: FooterLinkItem[] = [
    { label: tNav('registerComplaint'), href: ROUTES.CITIZEN.COMPLAINT_NEW },
    { label: tNav('myComplaints'), href: ROUTES.CITIZEN.COMPLAINTS },
    { label: tNav('govtSchemes'), href: ROUTES.CITIZEN.SCHEMES },
    { label: tNav('localServices'), href: ROUTES.CITIZEN.LOCAL_SERVICES },
    { label: tNav('alertsNotices'), href: ROUTES.CITIZEN.NOTIFICATIONS },
    { label: tNav('profile'), href: ROUTES.CITIZEN.PROFILE },
  ];

  const policyLinks: FooterLinkItem[] = [
    { label: tNav('privacyPolicy'), href: `${ROUTES.CITIZEN.VILLAGE_PROFILE}#privacy` },
    { label: tNav('termsOfUse'), href: `${ROUTES.CITIZEN.VILLAGE_PROFILE}#terms` },
    { label: tNav('helpCenter'), href: ROUTES.CITIZEN.MEMBERS },
    { label: tNav('faqShort'), href: `${ROUTES.CITIZEN.VILLAGE_PROFILE}#faq` },
  ];

  const handleScrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <Box mt="auto" className="no-print" data-testid="citizen-footer">
      {showTopWave ? (
        <Box w="full" h={{ base: '36px', md: '56px' }} bg="transparent" aria-hidden="true">
          <svg
            viewBox="0 0 1440 70"
            fill="none"
            preserveAspectRatio="none"
            style={{ width: '100%', height: '100%', display: 'block' }}
          >
            <path
              d="M0 32C280 2 580 62 900 28C1180 0 1320 38 1440 18V70H0V32Z"
              fill="#D9E8F5"
              fillOpacity="0.65"
            />
            <path
              d="M0 46C340 14 660 66 980 38C1210 18 1350 44 1440 32V70H0V46Z"
              fill="#EAF2F8"
            />
          </svg>
        </Box>
      ) : null}

      <Box
        as="footer"
        bg="#EAF2F8"
        color="#172B3A"
        borderTopWidth={showTopWave ? '0' : '1px'}
        borderColor="#D5E3F0"
        pt={{ base: '20px', md: '36px' }}
        pb={{ base: '20px', md: '32px' }}
      >
        <ResponsiveContainer py={0}>
          <Stack gap="0">
            {/* Responsive Main Footer Grid: Mobile (1 full + 2-col links + 1 full) | Tablet (2x2) | Desktop (4 cols unchanged) */}
            <Grid
              templateColumns={{
                base: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(2, minmax(0, 1fr))',
                lg: '1.35fr 1fr 1fr 1.2fr',
              }}
              columnGap={{ base: '16px', sm: '24px', md: '28px', lg: '32px' }}
              rowGap={{ base: '20px', md: '28px', lg: '32px' }}
              alignItems="start"
            >
              {/* Mobile Row 1 (Full Width) / Desktop Column 01: Brand Information */}
              <Stack
                gap={{ base: '10px', md: '14px' }}
                gridColumn={{ base: 'span 2', md: 'auto' }}
                minW="0"
              >
                <HStack gap="3" alignItems="center">
                  <BrandLogo
                    size="44px"
                    borderRadius="xl"
                    borderColor="#DCE5EE"
                    boxShadow="0 2px 4px #15345617"
                    decorative
                  />
                  <Stack gap="0.5" minW="0">
                    <Text
                      fontSize={{ base: '1.0625rem', md: '1.125rem' }}
                      fontWeight="700"
                      color="#12365B"
                      lineHeight="1.35"
                    >
                      {tApp('name')}
                    </Text>
                    <Text fontSize="0.8125rem" color="#E87919" fontWeight="600" lineHeight="1.35">
                      {tApp('tagline')}
                    </Text>
                  </Stack>
                </HStack>

                <Text
                  fontSize={{ base: '0.84375rem', md: '0.9375rem' }}
                  color="#64748B"
                  lineHeight={{ base: '1.55', md: '1.65' }}
                >
                  {tNav('footerPlatformDesc')}
                </Text>

                <Box
                  px="3"
                  py="2"
                  borderRadius="lg"
                  bg="#FFFFFF"
                  borderWidth="1px"
                  borderColor="#DCE5EE"
                  w="fit-content"
                  maxW="100%"
                >
                  <Text
                    fontSize={{ base: '0.8125rem', md: '0.875rem' }}
                    color="#0F3D6E"
                    fontWeight="600"
                    lineHeight="1.45"
                  >
                    {village.name[locale]}, {village.district[locale]}, {village.state[locale]}
                  </Text>
                </Box>
              </Stack>

              {/* Mobile Row 2 Left / Desktop Column 02: Important Links */}
              <Box gridColumn={{ base: 'span 1', md: 'auto' }} minW="0">
                <FooterLinkList
                  heading={tNav('importantLinks')}
                  items={quickLinks}
                  ariaLabel={tNav('importantLinks')}
                />
              </Box>

              {/* Mobile Row 2 Right / Desktop Column 03: Citizen Services */}
              <Box gridColumn={{ base: 'span 1', md: 'auto' }} minW="0">
                <FooterLinkList
                  heading={tNav('citizenServices')}
                  items={citizenServiceLinks}
                  ariaLabel={tNav('citizenServices')}
                />
              </Box>

              {/* Mobile Row 3 (Full Width) / Desktop Column 04: Contact Information */}
              <Box gridColumn={{ base: 'span 2', md: 'auto' }} minW="0">
                <Text
                  as="h2"
                  fontSize={{ base: '0.9375rem', md: '1.0625rem' }}
                  fontWeight="700"
                  color="#12365B"
                  mb={{ base: '10px', md: '14px' }}
                  lineHeight="1.35"
                >
                  {tNav('contactUs')}
                </Text>

                <Stack gap={{ base: '10px', md: '12px' }}>
                  <HStack gap="2.5" alignItems="flex-start">
                    <Flex
                      w="30px"
                      h="30px"
                      borderRadius="full"
                      bg="#FFFFFF"
                      borderWidth="1px"
                      borderColor="#CBD8EF"
                      color="#3768C9"
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                      mt="0.5"
                    >
                      <LuMapPin size={15} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    </Flex>
                    <Text fontSize={{ base: '0.84375rem', md: '0.9375rem' }} color="#475569" lineHeight="1.5">
                      {office.address[locale]}
                    </Text>
                  </HStack>

                  <HStack gap="2.5" alignItems="flex-start">
                    <Flex
                      w="30px"
                      h="30px"
                      borderRadius="full"
                      bg="#FFFFFF"
                      borderWidth="1px"
                      borderColor="#CBD8EF"
                      color="#3768C9"
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                      mt="0.5"
                    >
                      <LuPhone size={15} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    </Flex>
                    <Stack gap="1.5" minW="0">
                      <Text
                        fontSize={{ base: '0.875rem', md: '0.9375rem' }}
                        color="#0F3D6E"
                        fontWeight="700"
                        lineHeight="1.45"
                      >
                        {office.publicPhone}
                      </Text>
                      <HStack gap="1.5" flexWrap="wrap">
                        {APP_CONFIG.emergencyContacts.map((contact) => (
                          <Text
                            key={contact.id}
                            fontSize="0.75rem"
                            color="#475569"
                            px="2.5"
                            py="0.5"
                            borderRadius="full"
                            bg="#FFFFFF"
                            borderWidth="1px"
                            borderColor="#CBD8EF"
                          >
                            {contact.label[locale]}:{' '}
                            <Text as="span" color="#0F3D6E" fontWeight="700">
                              {contact.number}
                            </Text>
                          </Text>
                        ))}
                      </HStack>
                    </Stack>
                  </HStack>

                  <HStack gap="2.5" alignItems="center">
                    <Flex
                      w="30px"
                      h="30px"
                      borderRadius="full"
                      bg="#FFFFFF"
                      borderWidth="1px"
                      borderColor="#CBD8EF"
                      color="#3768C9"
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                    >
                      <LuMail size={15} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    </Flex>
                    <Box
                      asChild
                      fontSize={{ base: '0.84375rem', md: '0.9375rem' }}
                      color="#475569"
                      fontWeight="500"
                      textDecoration="none"
                      wordBreak="break-word"
                      _hover={{ color: '#0F3D6E', textDecoration: 'underline' }}
                      _focusVisible={FOOTER_LINK_FOCUS}
                    >
                      <a href={`mailto:${office.email}`}>{office.email}</a>
                    </Box>
                  </HStack>

                  <HStack gap="2.5" alignItems="flex-start">
                    <Flex
                      w="30px"
                      h="30px"
                      borderRadius="full"
                      bg="#FFFFFF"
                      borderWidth="1px"
                      borderColor="#CBD8EF"
                      color="#3768C9"
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                      mt="0.5"
                    >
                      <LuClock size={15} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    </Flex>
                    <Text fontSize={{ base: '0.84375rem', md: '0.9375rem' }} color="#475569" lineHeight="1.5">
                      {office.hours[locale]}
                    </Text>
                  </HStack>

                  <Box pt="0.5">
                    <Box
                      asChild
                      display="inline-flex"
                      alignItems="center"
                      fontSize="0.875rem"
                      fontWeight="600"
                      color="#0F3D6E"
                      textDecoration="none"
                      _hover={{ color: '#1E428A', textDecoration: 'underline' }}
                      _focusVisible={FOOTER_LINK_FOCUS}
                    >
                      <Link to={ROUTES.CITIZEN.MEMBERS}>{tNav('helpAndSupport')} →</Link>
                    </Box>
                  </Box>
                </Stack>
              </Box>
            </Grid>

            {/* Mobile Row 4 / Bottom Bar Divider & Legal / Vendor / Scroll-To-Top */}
            <Box
              mt={{ base: '18px', md: '32px' }}
              pt={{ base: '16px', md: '24px' }}
              borderTopWidth="1px"
              borderColor="#CBD8EF"
            >
              <Flex
                direction={{ base: 'column', lg: 'row' }}
                justifyContent="space-between"
                alignItems={{ base: 'flex-start', lg: 'center' }}
                gap={{ base: '12px', md: '16px' }}
                flexWrap="wrap"
              >
                {/* Legal & Help Links — ordered first on mobile for compact Row 4 scanning */}
                <HStack
                  gap={{ base: '12px', md: '16px' }}
                  rowGap="6px"
                  flexWrap="wrap"
                  alignItems="center"
                  order={{ base: 1, lg: 2 }}
                >
                  {policyLinks.map((item) => (
                    <Box
                      key={item.label}
                      asChild
                      fontSize={{ base: '0.8125rem', md: '0.875rem' }}
                      color="#475569"
                      fontWeight="500"
                      textDecoration="none"
                      _hover={{ color: '#0F3D6E', textDecoration: 'underline' }}
                      _focusVisible={FOOTER_LINK_FOCUS}
                    >
                      <Link to={item.href}>{item.label}</Link>
                    </Box>
                  ))}
                </HStack>

                {/* Dynamic Copyright */}
                <Text
                  fontSize={{ base: '0.8125rem', md: '0.875rem' }}
                  color="#475569"
                  lineHeight="1.45"
                  order={{ base: 2, lg: 1 }}
                >
                  {tNav('allRightsReserved', { year: currentYear })}
                </Text>

                {/* TAVQEN Link + Scroll To Top */}
                <HStack
                  gap="12px"
                  flexWrap="wrap"
                  alignItems="center"
                  justifyContent={{ base: 'space-between', lg: 'flex-end' }}
                  w={{ base: 'full', lg: 'auto' }}
                  order={{ base: 3, lg: 3 }}
                >
                  <Text fontSize={{ base: '0.8125rem', md: '0.875rem' }} color="#475569" lineHeight="1.45">
                    {tNav('designedBy')}{' '}
                    <Box
                      asChild
                      color="#0F3D6E"
                      fontWeight="700"
                      textDecoration="none"
                      _hover={{ color: '#1E428A', textDecoration: 'underline' }}
                      _focusVisible={FOOTER_LINK_FOCUS}
                    >
                      <a href={APP_CONFIG.vendorUrl} target="_blank" rel="noopener noreferrer">
                        {APP_CONFIG.vendor}
                      </a>
                    </Box>
                  </Text>

                  <Box
                    asChild
                    display="inline-flex"
                    alignItems="center"
                    gap="1.5"
                    px="3"
                    py="1.5"
                    minH="34px"
                    borderRadius="lg"
                    bg="#FFFFFF"
                    borderWidth="1px"
                    borderColor="#CBD8EF"
                    color="#0F3D6E"
                    fontSize="0.8125rem"
                    fontWeight="600"
                    cursor="pointer"
                    boxShadow="0 2px 6px rgba(71, 102, 158, 0.06)"
                    transition="background 150ms ease, border-color 150ms ease"
                    _hover={{
                      bg: '#E3EDFF',
                      borderColor: '#5288E8',
                      color: '#0F3D6E',
                    }}
                    _focusVisible={FOOTER_LINK_FOCUS}
                  >
                    <button
                      type="button"
                      onClick={handleScrollToTop}
                      aria-label={tNav('scrollToTop')}
                      data-testid="footer-scroll-top"
                    >
                      <LuArrowUp size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                      <Text as="span">{tNav('scrollToTop')}</Text>
                    </button>
                  </Box>
                </HStack>
              </Flex>

              <Text
                fontSize="0.75rem"
                color="#58677D"
                mt={{ base: '10px', md: '14px' }}
                lineHeight="1.45"
              >
                {tNav('footerDisclaimer')}
              </Text>
            </Box>
          </Stack>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
}
