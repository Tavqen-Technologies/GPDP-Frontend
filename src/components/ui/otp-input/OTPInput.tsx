import { chakra, HStack, useSlotRecipe } from '@chakra-ui/react';
import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { FormField } from '@/components/forms/form-field';
import { pinInputSlotRecipe } from '@/theme';
import type { OTPInputProps } from './OTPInput.types';

function toDigitArray(raw: string, length: number): string[] {
  const digits = raw.replace(/\D/g, '').slice(0, length).split('');
  return Array.from({ length }, (_, index) => digits[index] ?? '');
}

/**
 * Frontend-only OTP digit entry control supporting paste, backspace, and keyboard navigation.
 * Does not perform OTP verification or log sensitive codes.
 */
export function OTPInput({
  id,
  name,
  label,
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  disabled = false,
  readOnly = false,
  required = false,
  error,
  helperText,
  masked = false,
}: OTPInputProps) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const getPinStyles = useSlotRecipe({ recipe: pinInputSlotRecipe });
  const styles = getPinStyles();

  const [slots, setSlots] = useState<string[]>(() => toDigitArray(value ?? defaultValue, length));
  const digits =
    value !== undefined && value !== slots.join('') ? toDigitArray(value, length) : slots;
  const currentValue = digits.join('');
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const updateOtp = (nextDigits: string[]) => {
    setSlots(nextDigits);
    const joined = nextDigits.join('');
    onChange?.(joined);
    if (joined.length === length && !nextDigits.includes('')) {
      onComplete?.(joined);
    }
  };

  const focusIndex = (index: number) => {
    const bounded = Math.max(0, Math.min(length - 1, index));
    inputRefs.current[bounded]?.focus();
  };

  const handleDigitChange = (index: number, raw: string) => {
    if (disabled || readOnly) {
      return;
    }

    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      updateOtp(next);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...digits];
      cleaned
        .slice(0, length - index)
        .split('')
        .forEach((char, offset) => {
          next[index + offset] = char;
        });
      updateOtp(next);
      focusIndex(Math.min(length - 1, index + cleaned.length));
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    updateOtp(next);
    if (index < length - 1) {
      focusIndex(index + 1);
    }
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        event.preventDefault();
        const next = [...digits];
        next[index - 1] = '';
        updateOtp(next);
        focusIndex(index - 1);
      }
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusIndex(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusIndex(index + 1);
    }
  };

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    if (disabled || readOnly) {
      return;
    }
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) {
      return;
    }
    event.preventDefault();
    const next = [...digits];
    pasted
      .slice(0, length - index)
      .split('')
      .forEach((char, offset) => {
        next[index + offset] = char;
      });
    updateOtp(next);
    focusIndex(Math.min(length - 1, index + pasted.length));
  };

  return (
    <FormField
      id={groupId}
      label={label}
      error={error}
      helperText={helperText}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
    >
      <HStack
        role="group"
        aria-label={label ?? 'One-time password'}
        gap={{ base: '1.5', sm: '2' }}
        justifyContent="center"
        w="full"
        flexWrap="nowrap"
      >
        {name ? <input type="hidden" name={name} value={currentValue} /> : null}
        {digits.map((digit, index) => (
          <chakra.input
            key={index}
            ref={(el: HTMLInputElement | null) => {
              inputRefs.current[index] = el;
            }}
            type={masked ? 'password' : 'text'}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            value={digit}
            disabled={disabled}
            readOnly={readOnly}
            aria-label={`OTP digit ${index + 1} of ${length}`}
            aria-invalid={Boolean(error) || undefined}
            css={styles.input}
            w={{ base: '38px', sm: '46px' }}
            minW="0"
            h={{ base: '42px', sm: '48px' }}
            p="0"
            flexShrink={1}
            onChange={(e) => handleDigitChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={(e) => handlePaste(index, e)}
          />
        ))}
      </HStack>
    </FormField>
  );
}
