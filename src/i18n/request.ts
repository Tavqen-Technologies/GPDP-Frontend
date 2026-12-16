import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import { APP_TIMEZONE, DEFAULT_LOCALE, isSupportedLocale, LOCALE_COOKIE_NAME } from './config';

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const locale = isSupportedLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;

  const messages = (await import(`../../messages/${locale}.json`)).default as Record<
    string,
    unknown
  >;

  return {
    locale,
    timeZone: APP_TIMEZONE,
    messages,
    formats: {
      dateTime: {
        short: {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        },
      },
      number: {
        currency: {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        },
      },
    },
  };
});
