import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import enMessages from '../../messages/en.json';
import hiMessages from '../../messages/hi.json';
import { usePreferenceStore } from '@/store';
import type { AppLocale } from '@/types';
import { DEFAULT_LOCALE, isSupportedLocale } from './config';

export type MessageDictionary = Record<string, unknown>;

const MESSAGES_BY_LOCALE: Record<AppLocale, MessageDictionary> = {
  hi: hiMessages as MessageDictionary,
  en: enMessages as MessageDictionary,
};

interface I18nContextValue {
  locale: AppLocale;
  messages: MessageDictionary;
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  messages: MESSAGES_BY_LOCALE[DEFAULT_LOCALE],
});

export interface I18nProviderProps {
  children: ReactNode;
  locale?: AppLocale;
  messages?: MessageDictionary;
}

/**
 * Lightweight client-side i18n provider backed by Zustand preferences and JSON dictionaries.
 * Supports optional `locale` and `messages` overrides for isolated unit tests.
 */
export function I18nProvider({ children, locale: overrideLocale, messages: overrideMessages }: I18nProviderProps) {
  const storedLocale = usePreferenceStore((state) => state.locale);
  const resolvedLocale = overrideLocale ?? (isSupportedLocale(storedLocale) ? storedLocale : DEFAULT_LOCALE);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = resolvedLocale;
    }
  }, [resolvedLocale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale: resolvedLocale,
      messages: overrideMessages ?? MESSAGES_BY_LOCALE[resolvedLocale],
    }),
    [overrideMessages, resolvedLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useLocale(): AppLocale {
  return useContext(I18nContext).locale;
}

function resolveNestedMessage(dictionary: MessageDictionary, pathSegments: string[]): string | undefined {
  let cursor: unknown = dictionary;
  for (const segment of pathSegments) {
    if (typeof cursor !== 'object' || cursor === null || !(segment in cursor)) {
      return undefined;
    }
    cursor = (cursor as Record<string, unknown>)[segment];
  }
  return typeof cursor === 'string' ? cursor : undefined;
}

function interpolateParams(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) => {
    const replacement = params[key];
    return replacement !== undefined ? String(replacement) : match;
  });
}

export interface TranslationFunction {
  (key: string, params?: Record<string, string | number>): string;
  has: (key: string) => boolean;
}

export function useTranslations(namespace?: string): TranslationFunction {
  const { messages } = useContext(I18nContext);

  return useMemo(() => {
    const prefixSegments = namespace ? namespace.split('.').filter(Boolean) : [];

    const translate = ((key: string, params?: Record<string, string | number>) => {
      const fullPath = [...prefixSegments, ...key.split('.').filter(Boolean)];
      const raw = resolveNestedMessage(messages, fullPath);
      if (raw === undefined) {
        return namespace ? `${namespace}.${key}` : key;
      }
      return interpolateParams(raw, params);
    }) as TranslationFunction;

    translate.has = (key: string) => {
      const fullPath = [...prefixSegments, ...key.split('.').filter(Boolean)];
      return resolveNestedMessage(messages, fullPath) !== undefined;
    };

    return translate;
  }, [messages, namespace]);
}
