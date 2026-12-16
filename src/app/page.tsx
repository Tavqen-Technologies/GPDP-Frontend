import { getTranslations } from 'next-intl/server';
import { SetupVerification } from '@/components/common/setup-verification';

export default async function HomePage() {
  const t = await getTranslations('setup');

  return (
    <main>
      <SetupVerification
        badge={t('badge')}
        heading={t('heading')}
        subheading={t('subheading')}
        chakraStatus={t('chakraStatus')}
        localeStatus={t('localeStatus')}
      />
    </main>
  );
}
