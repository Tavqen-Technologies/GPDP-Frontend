import type { QueryClient } from '@tanstack/react-query';

/**
 * Invalidates all cross-role cached queries whenever Mate, GRS, Sachiv, or Sarpanch
 * modifies shared labours, attendance, documents, worksites, or daily work reports.
 */
export function invalidateWorkforceCaches(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'workforce'] });
  void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'portals'] });
  void queryClient.invalidateQueries({ queryKey: ['user-scoped', 'sarpanch'] });
  void queryClient.invalidateQueries({ queryKey: ['public', 'projects'] });
}

export function getTodayIstIso(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}
