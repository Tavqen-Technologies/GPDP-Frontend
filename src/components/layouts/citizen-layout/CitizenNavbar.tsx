import { Box, HStack } from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { isNavItemActive } from '@/config/navigation.config';
import { useTranslations } from '@/i18n/I18nContext';
import type { RoleNavigationItem } from '@/types';

export interface CitizenNavbarProps {
  items: readonly RoleNavigationItem[];
  pathname: string;
}

/**
 * Second row of the shared two-row Citizen Header.
 * Centered clean horizontal navigation with navy text, orange active label,
 * and a thin saffron-green underline beneath the active route.
 */
export function CitizenNavbar({ items, pathname }: CitizenNavbarProps) {
  const t = useTranslations();
  const tNav = useTranslations('navigation');

  return (
    <Box
      as="nav"
      aria-label={tNav('menu')}
      display={{ base: 'none', lg: 'block' }}
      bg="#FFFFFF"
      borderTopWidth="1px"
      borderColor="#E2E8F0"
    >
      <ResponsiveContainer py={0}>
        <HStack
          justifyContent="center"
          alignItems="stretch"
          gap={{ lg: '5', xl: '8' }}
          minH="46px"
          flexWrap="nowrap"
        >
          {items.map((item) => {
            const label = t(item.labelKey);
            const active = isNavItemActive(pathname, item.href);

            return (
              <Box
                key={item.id}
                asChild
                position="relative"
                display="inline-flex"
                alignItems="center"
                px="1.5"
                py="2.5"
                textDecoration="none"
                whiteSpace="nowrap"
                fontSize="0.9375rem"
                fontWeight={active ? '600' : '500'}
                color={active ? '#E87919' : '#12365B'}
                transition="color 150ms ease"
                _hover={{ color: '#E87919' }}
                _focusVisible={{
                  outline: '2px solid #12365B',
                  outlineOffset: '-2px',
                  borderRadius: '4px',
                }}
                aria-current={active ? 'page' : undefined}
              >
                <Link to={item.href}>
                  <span>{label}</span>
                  {active ? (
                    <Box
                      position="absolute"
                      bottom="0"
                      insetInline="0"
                      h="3px"
                      borderRadius="full"
                      aria-hidden="true"
                      style={{
                        background:
                          'linear-gradient(90deg, #E87919 0%, #E87919 50%, #27833B 50%, #27833B 100%)',
                      }}
                    />
                  ) : null}
                </Link>
              </Box>
            );
          })}
        </HStack>
      </ResponsiveContainer>
    </Box>
  );
}
