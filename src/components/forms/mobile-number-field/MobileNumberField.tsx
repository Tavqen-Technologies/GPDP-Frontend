import { Box, HStack, Input, Text } from '@chakra-ui/react';
import { LuSmartphone } from 'react-icons/lu';
import { forwardRef, useId, type ChangeEvent } from 'react';
import { ICON_STROKE_WIDTH } from '@/theme';
import { FormField } from '../form-field';
import type { MobileNumberFieldProps } from './MobileNumberField.types';

function sanitizeIndianMobileInput(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 10);
}

/**
 * Indian 10-digit mobile number input with optional +91 prefix and numeric mobile keyboard.
 * Never logs entered mobile numbers.
 */
export const MobileNumberField = forwardRef<HTMLInputElement, MobileNumberFieldProps>(
  function MobileNumberField(
    {
      id,
      name,
      label,
      placeholder = '9876543210',
      error,
      helperText,
      required = false,
      disabled = false,
      readOnly = false,
      size = 'md',
      showCountryCode = true,
      autoComplete = 'tel-national',
      onChange,
      onValueChange,
      ...rest
    },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      const cleaned = sanitizeIndianMobileInput(event.target.value);
      if (event.target.value !== cleaned) {
        event.target.value = cleaned;
      }
      onValueChange?.(cleaned);
      onChange?.(event);
    };

    return (
      <FormField
        id={inputId}
        label={label}
        error={error}
        helperText={helperText}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
      >
        <HStack gap={2} width="full" align="stretch">
          {showCountryCode ? (
            <Box
              display="inline-flex"
              alignItems="center"
              justifyContent="center"
              gap="1.5"
              px={3}
              minH="48px"
              bg="bg.subtle"
              borderWidth="1px"
              borderColor="border.default"
              borderRadius="md"
              flexShrink={0}
              aria-hidden="true"
            >
              <LuSmartphone size={15} strokeWidth={ICON_STROKE_WIDTH} color="#64748B" />
              <Text textStyle="bodyMedium" fontWeight="semibold" color="fg.muted">
                +91
              </Text>
            </Box>
          ) : null}

          <Input
            ref={ref}
            id={inputId}
            name={name}
            type="tel"
            inputMode="numeric"
            autoComplete={autoComplete}
            maxLength={10}
            minH="48px"
            size={size}
            placeholder={placeholder}
            aria-invalid={Boolean(error) || undefined}
            onChange={handleChange}
            {...rest}
          />
        </HStack>
      </FormField>
    );
  },
);
