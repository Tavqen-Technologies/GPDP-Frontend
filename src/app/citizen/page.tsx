import { redirect } from 'next/navigation';
import { serializeSearchParams } from '@/utils/redirect-search-params';

export default async function LegacyCitizenRootRedirectPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  redirect(`/${serializeSearchParams(resolved)}`);
}
