'use client';

import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { ArrowUp, Clock, Landmark, Mail, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { APP_CONFIG } from '@/config/app.config';
import { ROUTES } from '@/config/routes.config';
import { ICON_STROKE_WIDTH } from '@/theme';
import type { AppLocale } from '@/types';

const FOOTER_LINK_FOCUS = {
  outline: '3px solid #1E3A5F',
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
    <Box as="nav" aria-label={ariaLabel}>
      <Text
        as="h2"
        fontSize={{ base: '1.0625rem', md: '1.125rem' }}
        fontWeight="700"
        color="#1E3A5F"
        mb="14px"
        lineHeight="1.35"
      >
        {heading}
      </Text>
      <Stack gap="10px">
        {items.map((item) => (
          <Box
            key={`${item.href}-${item.label}`}
            asChild
            fontSize="0.9375rem"
            color="#475569"
            fontWeight="500"
            textDecoration="none"
            lineHeight="1.55"
            w="fit-content"
            transition="color 150ms ease"
            _hover={{ color: '#9A5B25', textDecoration: 'underline' }}
            _focusVisible={FOOTER_LINK_FOCUS}
          >
            <Link href={item.href}>{item.label}</Link>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

/**
 * Shared four-column warm-neutral citizen portal footer.
 */
export function CitizenFooter() {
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
    <Box
      as="footer"
      bg="#F9FAFB"
      color="#475569"
      borderTopWidth="1px"
      borderColor="#E5E7EB"
      pt={{ base: '24px', md: '44px' }}
      pb={{ base: '24px', md: '32px' }}
      mt="auto"
      className="no-print"
      data-testid="citizen-footer"
    >
      <ResponsiveContainer py={0}>
        <Stack gap="0">
          {/* 4-Column Main Footer Grid */}
          <Grid
            templateColumns={{
              base: '1fr',
              md: 'repeat(2, minmax(0, 1fr))',
              lg: '1.35fr 1fr 1fr 1.2fr',
            }}
            gap={{ base: '24px', md: '28px', lg: '32px' }}
          >
            {/* Column 01: Brand Information */}
            <Stack gap="14px">
              <Text
                as="h2"
                fontSize={{ base: '1.0625rem', md: '1.125rem' }}
                fontWeight="700"
                color="#1E3A5F"
                lineHeight="1.35"
              >
                {tNav('portalIntro')}
              </Text>
              <HStack gap="3" alignItems="center">
                <Flex
                  w="42px"
                  h="42px"
                  borderRadius="xl"
                  bg="#FFFFFF"
                  borderWidth="1px"
                  borderColor="#E5E7EB"
                  color="#9A5B25"
                  boxShadow="0 1px 3px #1E3A5F0A"
                  alignItems="center"
                  justifyContent="center"
                  flexShrink={0}
                >
                  <Landmark size={21} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                </Flex>
                <Stack gap="0.5" minW="0">
                  <Text
                    fontSize={{ base: '1.0625rem', md: '1.125rem' }}
                    fontWeight="700"
                    color="#1E3A5F"
                    lineHeight="1.45"
                  >
                    {tApp('name')}
                  </Text>
                  <Text fontSize="0.8125rem" color="#9A5B25" fontWeight="600" lineHeight="1.45">
                    {tApp('tagline')}
                  </Text>
                </Stack>
              </HStack>

              <Text
                fontSize={{ base: '0.875rem', md: '0.9375rem' }}
                color="#475569"
                lineHeight="1.65"
              >
                {tNav('footerPlatformDesc')}
              </Text>

              <Box
                px="3"
                py="2"
                borderRadius="lg"
                bg="#FFFFFF"
                borderWidth="1px"
                borderColor="#E5E7EB"
                w="fit-content"
              >
                <Text fontSize="0.875rem" color="#7C451B" fontWeight="600" lineHeight="1.45">
                  {village.name[locale]}, {village.district[locale]}, {village.state[locale]}
                </Text>
              </Box>
            </Stack>

            {/* Column 02: Quick Links */}
            <FooterLinkList
              heading={tNav('importantLinks')}
              items={quickLinks}
              ariaLabel={tNav('importantLinks')}
            />

            {/* Column 03: Citizen Services */}
            <FooterLinkList
              heading={tNav('citizenServices')}
              items={citizenServiceLinks}
              ariaLabel={tNav('citizenServices')}
            />

            {/* Column 04: Contact Information */}
            <Box>
              <Text
                as="h2"
                fontSize={{ base: '1.0625rem', md: '1.125rem' }}
                fontWeight="700"
                color="#1E3A5F"
                mb="14px"
                lineHeight="1.45"
              >
                {tNav('contactUs')}
              </Text>

              <Stack gap="12px">
                <HStack gap="2.5" alignItems="flex-start">
                  <Flex
                    w="30px"
                    h="30px"
                    borderRadius="full"
                    bg="#FFFFFF"
                    borderWidth="1px"
                    borderColor="#E5E7EB"
                    color="#9A5B25"
                    alignItems="center"
                    justifyContent="center"
                    flexShrink={0}
                    mt="0.5"
                  >
                    <MapPin size={15} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                  </Flex>
                  <Text fontSize="0.9375rem" color="#475569" lineHeight="1.6">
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
                    borderColor="#E5E7EB"
                    color="#9A5B25"
                    alignItems="center"
                    justifyContent="center"
                    flexShrink={0}
                    mt="0.5"
                  >
                    <Phone size={15} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                  </Flex>
                  <Stack gap="1.5">
                    <Text fontSize="0.9375rem" color="#1E3A5F" fontWeight="700" lineHeight="1.6">
                      {office.publicPhone}
                    </Text>
                    <HStack gap="2" flexWrap="wrap">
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
                          borderColor="#E5E7EB"
                        >
                          {contact.label[locale]}:{' '}
                          <Text as="span" color="#9A5B25" fontWeight="700">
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
                    borderColor="#E5E7EB"
                    color="#9A5B25"
                    alignItems="center"
                    justifyContent="center"
                    flexShrink={0}
                  >
                    <Mail size={15} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                  </Flex>
                  <Box
                    asChild
                    fontSize="0.9375rem"
                    color="#475569"
                    fontWeight="500"
                    textDecoration="none"
                    wordBreak="break-word"
                    _hover={{ color: '#9A5B25', textDecoration: 'underline' }}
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
                    borderColor="#E5E7EB"
                    color="#9A5B25"
                    alignItems="center"
                    justifyContent="center"
                    flexShrink={0}
                    mt="0.5"
                  >
                    <Clock size={15} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                  </Flex>
                  <Text fontSize="0.9375rem" color="#475569" lineHeight="1.6">
                    {office.hours[locale]}
                  </Text>
                </HStack>

                <Box pt="1">
                  <Box
                    asChild
                    display="inline-flex"
                    alignItems="center"
                    fontSize="0.875rem"
                    fontWeight="600"
                    color="#9A5B25"
                    textDecoration="none"
                    _hover={{ color: '#7C451B', textDecoration: 'underline' }}
                    _focusVisible={FOOTER_LINK_FOCUS}
                  >
                    <Link href={ROUTES.CITIZEN.MEMBERS}>{tNav('helpAndSupport')} →</Link>
                  </Box>
                </Box>
              </Stack>
            </Box>
          </Grid>

          {/* Bottom Bar Divider & Legal / Vendor / Scroll-To-Top */}
          <Box
            mt={{ base: '24px', md: '32px' }}
            pt={{ base: '20px', md: '24px' }}
            borderTopWidth="1px"
            borderColor="#E5E7EB"
          >
            <Flex
              direction={{ base: 'column', lg: 'row' }}
              justifyContent="space-between"
              alignItems={{ base: 'flex-start', lg: 'center' }}
              gap="16px"
              flexWrap="wrap"
            >
              {/* Left: Dynamic Copyright */}
              <Text fontSize="0.875rem" color="#475569" lineHeight="1.6">
                {tNav('allRightsReserved', { year: currentYear })}
              </Text>

              {/* Center: Legal & Help Links */}
              <HStack gap="16px" flexWrap="wrap" alignItems="center">
                {policyLinks.map((item) => (
                  <Box
                    key={item.label}
                    asChild
                    fontSize="0.875rem"
                    color="#475569"
                    fontWeight="500"
                    textDecoration="none"
                    _hover={{ color: '#9A5B25', textDecoration: 'underline' }}
                    _focusVisible={FOOTER_LINK_FOCUS}
                  >
                    <Link href={item.href}>{item.label}</Link>
                  </Box>
                ))}
              </HStack>

              {/* Right: TAVQEN Link + Scroll To Top */}
              <HStack gap="12px" flexWrap="wrap" alignItems="center">
                <Text fontSize="0.875rem" color="#475569" lineHeight="1.6">
                  {tNav('designedBy')}{' '}
                  <Box
                    asChild
                    color="#9A5B25"
                    fontWeight="700"
                    textDecoration="none"
                    _hover={{ color: '#7C451B', textDecoration: 'underline' }}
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
                  minH="36px"
                  borderRadius="lg"
                  bg="#FFFFFF"
                  borderWidth="1px"
                  borderColor="#E5E7EB"
                  color="#9A5B25"
                  fontSize="0.8125rem"
                  fontWeight="600"
                  cursor="pointer"
                  boxShadow="0 2px 6px rgba(71, 102, 158, 0.06)"
                  transition="background 150ms ease, border-color 150ms ease"
                  _hover={{
                    bg: '#FFF0DB',
                    borderColor: '#C79769',
                    color: '#7C451B',
                  }}
                  _focusVisible={FOOTER_LINK_FOCUS}
                >
                  <button
                    type="button"
                    onClick={handleScrollToTop}
                    aria-label={tNav('scrollToTop')}
                    data-testid="footer-scroll-top"
                  >
                    <ArrowUp size={14} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    <Text as="span">{tNav('scrollToTop')}</Text>
                  </button>
                </Box>
              </HStack>
            </Flex>

            <Text fontSize="0.75rem" color="#64748B" mt="14px" lineHeight="1.6">
              {tNav('footerDisclaimer')}
            </Text>
          </Box>
        </Stack>
      </ResponsiveContainer>
    </Box>
  );
}
