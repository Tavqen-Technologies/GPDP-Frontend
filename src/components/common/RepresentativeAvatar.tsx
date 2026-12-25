import { chakra, Flex } from '@chakra-ui/react';
import { useState } from 'react';
import { LuUser } from 'react-icons/lu';
import { ICON_STROKE_WIDTH } from '@/theme';

export interface RepresentativeAvatarProps {
  src?: string | null;
  name: string;
  initials?: string;
  size?: string | number;
  borderColor?: string;
  bg?: string;
  color?: string;
  fontSize?: string;
  rounded?: string;
}

/**
 * Displays a representative's dynamically uploaded profile photo.
 * Automatically degrades to neutral initials or a user icon when no photo
 * exists or if the remote/stored image fails to load.
 */
export function RepresentativeAvatar({
  src,
  name,
  initials,
  size = '64px',
  borderColor = '#E2E8F0',
  bg = '#EAF2F8',
  color = '#12365B',
  fontSize = '1.125rem',
  rounded = 'full',
}: RepresentativeAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const normalizedSrc = src?.trim() || null;
  const showImage = Boolean(normalizedSrc && failedSrc !== normalizedSrc);
  const fallbackText =
    initials?.trim() ||
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('');

  const sizeValue = typeof size === 'number' ? `${size}px` : size;

  return (
    <Flex
      w={sizeValue}
      h={sizeValue}
      minW={sizeValue}
      minH={sizeValue}
      borderRadius={rounded}
      overflow="hidden"
      bg={bg}
      color={color}
      borderWidth="2px"
      borderColor={borderColor}
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      position="relative"
      boxShadow="0 2px 6px rgba(18, 54, 91, 0.08)"
    >
      {showImage ? (
        <chakra.img
          src={normalizedSrc!}
          alt={name}
          w="100%"
          h="100%"
          objectFit="cover"
          objectPosition="top center"
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(normalizedSrc)}
        />
      ) : fallbackText ? (
        <chakra.span
          fontSize={fontSize}
          fontWeight="700"
          lineHeight="1"
          letterSpacing="0.02em"
          aria-label={name}
        >
          {fallbackText}
        </chakra.span>
      ) : (
        <LuUser size={24} strokeWidth={ICON_STROKE_WIDTH} aria-label={name} />
      )}
    </Flex>
  );
}
