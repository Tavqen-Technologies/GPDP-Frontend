import type { Metadata } from 'next';
import { APP_CONFIG } from './app.config';
import { environment } from './environment';

export const SEO_CONFIG: Metadata = {
  metadataBase: new URL(environment.appUrl),
  title: {
    default: `${APP_CONFIG.name} (${APP_CONFIG.shortName})`,
    template: `%s | ${APP_CONFIG.shortName}`,
  },
  description: APP_CONFIG.description.en,
  applicationName: APP_CONFIG.shortName,
  robots: {
    index: environment.isProduction,
    follow: environment.isProduction,
  },
};
