import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { LuTriangleAlert, LuCircleCheck, LuInfo, LuX, LuCircleX } from 'react-icons/lu';
import { AppIconButton } from '@/components/ui/icon-button';
import { ICON_SIZES, ICON_STROKE_WIDTH, type SemanticStatusTone } from '@/theme';
import type { AppAlertProps } from './AppAlert.types';

const STATUS_ICON: Record<SemanticStatusTone, typeof LuInfo> = {
  info: LuInfo,
  success: LuCircleCheck,
  warning: LuTriangleAlert,
  error: LuCircleX,
  neutral: LuInfo,
};

export function AppAlert({
  status = 'info',
  title,
  description,
  action,
  onClose,
  closeLabel = 'Close alert',
}: AppAlertProps) {
  const IconComp = STATUS_ICON[status];
  const liveRole = status === 'error' || status === 'warning' ? 'alert' : 'status';

  return (
    <Box
      role={liveRole}
      aria-live={status === 'error' ? 'assertive' : 'polite'}
      bg={`status.${status}.subtle`}
      color={`status.${status}.fg`}
      borderWidth="1px"
      borderColor={`status.${status}.border`}
      borderRadius="md"
      p={4}
      width="full"
    >
      <Flex align="flex-start" justify="space-between" gap={3}>
        <HStack align="flex-start" gap={3} flex="1" minW={0}>
          <Box mt={0.5} flexShrink={0} aria-hidden="true">
            <IconComp size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />
          </Box>
          <Stack gap={1} minW={0}>
            {title ? (
              <Text fontWeight="semibold" fontSize="md" lineHeight="1.4">
                {title}
              </Text>
            ) : null}
            <Text fontSize="sm" lineHeight="1.55">
              {description}
            </Text>
            {action ? <Box pt={1}>{action}</Box> : null}
          </Stack>
        </HStack>

        {onClose ? (
          <AppIconButton
            aria-label={closeLabel}
            size="sm"
            variant="ghost"
            icon={<LuX size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={onClose}
          />
        ) : null}
      </Flex>
    </Box>
  );
}
