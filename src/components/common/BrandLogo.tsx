import { chakra, Flex, type FlexProps } from '@chakra-ui/react';

export const BRAND_LOGO_PATH = '/images/logo.png';

export interface BrandLogoProps {
  size?: FlexProps['w'];
  borderRadius?: FlexProps['borderRadius'];
  alt?: string;
  decorative?: boolean;
  borderColor?: FlexProps['borderColor'];
  boxShadow?: FlexProps['boxShadow'];
  bg?: FlexProps['bg'];
}

/**
 * Canonical GPDP brand logo badge backed by `/images/logo.png`.
 * Uses a clean white surface and contained scaling so the emblem blends
 * seamlessly across light headers, sidebars, footers, auth cards, and loaders.
 */
export function BrandLogo({
  size = '40px',
  borderRadius = 'lg',
  alt = 'Digital Gram Panchayat (GPDP)',
  decorative = false,
  borderColor = 'border.strong',
  boxShadow,
  bg = '#FFFFFF',
}: BrandLogoProps) {
  return (
    <Flex
      w={size}
      h={size}
      borderRadius={borderRadius}
      bg={bg}
      borderWidth="1px"
      borderColor={borderColor}
      boxShadow={boxShadow}
      overflow="hidden"
      p="2px"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      aria-hidden={decorative ? 'true' : undefined}
    >
      <chakra.img
        src={BRAND_LOGO_PATH}
        alt={decorative ? '' : alt}
        w="full"
        h="full"
        objectFit="contain"
        display="block"
        draggable={false}
      />
    </Flex>
  );
}
