import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { LuCheck, LuCircle, LuClock, LuX } from 'react-icons/lu';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { TimelineProps, TimelineStepStatus } from './Timeline.types';

const STATUS_STYLE: Record<TimelineStepStatus, { bg: string; fg: string; border: string }> = {
  completed: {
    bg: 'status.success.subtle',
    fg: 'status.success.fg',
    border: 'status.success',
  },
  current: {
    bg: 'action.primary.subtle',
    fg: 'action.primary',
    border: 'action.primary',
  },
  upcoming: {
    bg: 'bg.subtle',
    fg: 'fg.subtle',
    border: 'border.strong',
  },
  error: {
    bg: 'status.error.subtle',
    fg: 'status.error.fg',
    border: 'status.error',
  },
};

function DefaultStatusIcon({ status }: { status: TimelineStepStatus }) {
  if (status === 'completed') {
    return <LuCheck size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
  }
  if (status === 'current') {
    return <LuClock size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
  }
  if (status === 'error') {
    return <LuX size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
  }
  return <LuCircle size={12} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />;
}

export function Timeline({ items }: TimelineProps) {
  return (
    <Stack as="ol" listStyleType="none" margin={0} padding={0} gap={0}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        const style = STATUS_STYLE[item.status];

        return (
          <Flex
            as="li"
            key={item.id}
            gap={3.5}
            align="stretch"
            aria-current={item.status === 'current' ? 'step' : undefined}
          >
            <Flex direction="column" align="center" flexShrink={0}>
              <Flex
                align="center"
                justify="center"
                boxSize={8}
                borderRadius="full"
                bg={style.bg}
                color={style.fg}
                borderWidth="1.5px"
                borderColor={style.border}
              >
                {item.icon ?? <DefaultStatusIcon status={item.status} />}
              </Flex>
              {!isLast ? (
                <Box w="2px" flex="1" minH={6} bg="border.default" my={1} aria-hidden="true" />
              ) : null}
            </Flex>

            <Stack gap={1} pb={isLast ? 0 : 5} flex="1" minW={0}>
              <Flex justify="space-between" align="baseline" gap={2} flexWrap="wrap">
                <Text
                  textStyle="label"
                  color={item.status === 'upcoming' ? 'fg.muted' : 'fg.default'}
                >
                  {item.title}
                </Text>
                {item.date || item.time ? (
                  <HStack gap={1.5} color="fg.subtle">
                    {item.date ? <Text textStyle="caption">{item.date}</Text> : null}
                    {item.time ? <Text textStyle="caption">{item.time}</Text> : null}
                  </HStack>
                ) : null}
              </Flex>
              {item.description ? (
                <Text textStyle="bodySmall" color="fg.muted">
                  {item.description}
                </Text>
              ) : null}
            </Stack>
          </Flex>
        );
      })}
    </Stack>
  );
}
