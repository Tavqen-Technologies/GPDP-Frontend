'use client';

import { Box, Flex, Stack, Text } from '@chakra-ui/react';
import { Check } from 'lucide-react';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { StepIndicatorProps } from './StepIndicator.types';

export function StepIndicator({
  steps,
  currentStep,
  orientation = 'horizontal',
}: StepIndicatorProps) {
  return (
    <Stack
      as="ol"
      listStyleType="none"
      margin={0}
      padding={0}
      direction={orientation === 'horizontal' ? { base: 'column', md: 'row' } : 'column'}
      gap={{ base: 3, md: orientation === 'horizontal' ? 4 : 3 }}
      width="full"
    >
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isCurrent = index === currentStep;
        const isLast = index === steps.length - 1;

        return (
          <Flex
            as="li"
            key={step.id}
            align="center"
            gap={3}
            flex={orientation === 'horizontal' ? '1' : undefined}
            aria-current={isCurrent ? 'step' : undefined}
          >
            <Flex
              align="center"
              justify="center"
              boxSize={8}
              borderRadius="full"
              flexShrink={0}
              fontWeight="bold"
              fontSize="sm"
              bg={isCompleted ? 'status.success' : isCurrent ? 'action.primary' : 'bg.subtle'}
              color={isCompleted || isCurrent ? 'fg.inverted' : 'fg.muted'}
              borderWidth="1px"
              borderColor={
                isCompleted ? 'status.success' : isCurrent ? 'action.primary' : 'border.strong'
              }
            >
              {isCompleted ? (
                <Check size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              ) : (
                index + 1
              )}
            </Flex>

            <Stack gap={0} minW={0}>
              <Text textStyle="label" color={isCurrent || isCompleted ? 'fg.default' : 'fg.muted'}>
                {step.label}
              </Text>
              {step.description ? (
                <Text textStyle="caption" color="fg.subtle">
                  {step.description}
                </Text>
              ) : null}
            </Stack>

            {orientation === 'horizontal' && !isLast ? (
              <Box
                display={{ base: 'none', md: 'block' }}
                flex="1"
                h="2px"
                bg={isCompleted ? 'status.success' : 'border.default'}
                aria-hidden="true"
              />
            ) : null}
          </Flex>
        );
      })}
    </Stack>
  );
}
