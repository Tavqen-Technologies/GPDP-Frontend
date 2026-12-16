import { delay, HttpResponse } from 'msw';

export type MockSimulationMode =
  'normal' | 'delay' | 'loading' | 'empty' | 'network-error' | 'unauthorized';

export function resolveSimulationMode(urlString: string): MockSimulationMode {
  const url = new URL(urlString);
  const mode = url.searchParams.get('mode');
  if (
    mode === 'delay' ||
    mode === 'loading' ||
    mode === 'empty' ||
    mode === 'network-error' ||
    mode === 'unauthorized'
  ) {
    return mode;
  }
  return 'normal';
}

export async function applySimulationMode(mode: MockSimulationMode): Promise<Response | null> {
  if (mode === 'delay' || mode === 'loading') {
    await delay(300);
  }

  if (mode === 'network-error') {
    return HttpResponse.error();
  }

  if (mode === 'unauthorized') {
    return HttpResponse.json(
      {
        success: false,
        code: 'UNAUTHORIZED',
      },
      { status: 401 },
    );
  }

  return null;
}
