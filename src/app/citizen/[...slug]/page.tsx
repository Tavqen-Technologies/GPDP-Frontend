import { redirect } from 'next/navigation';
import { serializeSearchParams } from '@/utils/redirect-search-params';

export default async function LegacyCitizenSlugRedirectPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const resolved = await searchParams;
  const targetPath = `/${slug.map(encodeURIComponent).join('/')}`;
  redirect(`${targetPath}${serializeSearchParams(resolved)}`);
}
