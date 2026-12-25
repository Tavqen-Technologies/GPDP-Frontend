import { Box, HStack, Input, Spinner } from '@chakra-ui/react';
import { LuSearch, LuX } from 'react-icons/lu';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { AppButton } from '@/components/ui/button';
import { AppIconButton } from '@/components/ui/icon-button';
import { ICON_SIZES, ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import type { SearchBarProps } from './SearchBar.types';

/**
 * Accessible search input supporting Hindi IME composition, debounced callbacks,
 * Enter submission, clear action, and loading state. Does not call APIs internally.
 */
export function SearchBar({
  id,
  label,
  placeholder,
  value,
  defaultValue = '',
  onChange,
  onSearch,
  debounceMs = 300,
  loading = false,
  showSubmitButton = false,
  submitLabel = 'Search',
  clearLabel = 'Clear search',
  disabled = false,
  embedded = false,
}: SearchBarProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value !== undefined ? value : internalValue;

  const isComposingRef = useRef(false);
  const skipFirstDebounceRef = useRef(true);
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    if (skipFirstDebounceRef.current) {
      skipFirstDebounceRef.current = false;
      return;
    }

    if (isComposingRef.current || debounceMs <= 0) {
      return;
    }

    const timer = setTimeout(() => {
      onSearchRef.current?.(currentValue.trim());
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [currentValue, debounceMs]);

  const setSearchValue = (nextValue: string) => {
    if (value === undefined) {
      setInternalValue(nextValue);
    }
    onChange?.(nextValue);
  };

  const triggerImmediateSearch = (nextQuery: string) => {
    onSearchRef.current?.(nextQuery.trim());
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !isComposingRef.current) {
      event.preventDefault();
      triggerImmediateSearch(currentValue);
    }
  };

  const handleClear = () => {
    setSearchValue('');
    triggerImmediateSearch('');
  };

  return (
    <HStack gap={2} width="full" role="search" aria-label={label}>
      <Box position="relative" flex="1" minW={0}>
        <Box
          position="absolute"
          insetInlineStart={3}
          top="50%"
          transform="translateY(-50%)"
          zIndex={1}
          display="inline-flex"
          color="#0F3D6E"
          pointerEvents="none"
          aria-hidden="true"
        >
          <LuSearch size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />
        </Box>

        <Input
          id={inputId}
          type="search"
          aria-label={label}
          placeholder={placeholder}
          value={currentValue}
          disabled={disabled}
          w="full"
          minW={0}
          bg={embedded ? 'transparent' : '#FFFFFF'}
          borderWidth={embedded ? '0px' : '1px'}
          borderColor={embedded ? 'transparent' : '#DCE5EE'}
          color="#111827"
          borderRadius={embedded ? '10px' : '14px'}
          boxShadow={embedded ? 'none' : JIVNARA_SHADOWS.searchAndButton}
          _focusVisible={embedded ? { outline: 'none' } : undefined}
          _placeholder={{ color: '#64748B', opacity: 1 }}
          ps={10}
          pe={currentValue || loading ? 12 : 3.5}
          onChange={(e) => setSearchValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => {
            isComposingRef.current = true;
          }}
          onCompositionEnd={(e) => {
            isComposingRef.current = false;
            setSearchValue(e.currentTarget.value);
          }}
        />

        <HStack
          position="absolute"
          insetInlineEnd={1}
          top="50%"
          transform="translateY(-50%)"
          zIndex={1}
          gap={1}
        >
          {loading ? <Spinner size="sm" aria-label="Loading" /> : null}
          {currentValue && !disabled ? (
            <AppIconButton
              aria-label={clearLabel}
              size="sm"
              variant="ghost"
              icon={<LuX size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
              onClick={handleClear}
            />
          ) : null}
        </HStack>
      </Box>

      {showSubmitButton ? (
        <AppButton
          variant="primary"
          size="md"
          disabled={disabled}
          loading={loading}
          onClick={() => triggerImmediateSearch(currentValue)}
        >
          {submitLabel}
        </AppButton>
      ) : null}
    </HStack>
  );
}
