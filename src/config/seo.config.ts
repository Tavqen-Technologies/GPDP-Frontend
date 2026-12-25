import { APP_CONFIG } from './app.config';
import { environment } from './environment';

export interface AppMetadata {
  metadataBase: URL;
  title: {
    default: string;
    template: string;
  };
  description: string;
  applicationName: string;
  robots: {
    index: boolean;
    follow: boolean;
  };
}

export const SEO_CONFIG: AppMetadata = {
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
