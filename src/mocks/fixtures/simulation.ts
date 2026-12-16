import { delay, HttpResponse } from 'msw';

export type MockSimulationMode =
  | 'normal'
  | 'delay'
  | 'loading'
  | 'empty'
  | 'network-error'
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'validation-error';

export function resolveSimulationMode(urlString: string): MockSimulationMode {
  const url = new URL(urlString);
  const mode = url.searchParams.get('mode');
  if (
    mode === 'delay' ||
    mode === 'loading' ||
    mode === 'empty' ||
    mode === 'network-error' ||
    mode === 'unauthorized' ||
    mode === 'forbidden' ||
    mode === 'not-found' ||
    mode === 'validation-error'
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
        messageKey: 'errors.api.unauthorized',
      },
      { status: 401 },
    );
  }

  if (mode === 'forbidden') {
    return HttpResponse.json(
      {
        success: false,
        code: 'FORBIDDEN',
        messageKey: 'errors.api.forbidden',
      },
      { status: 403 },
    );
  }

  if (mode === 'not-found') {
    return HttpResponse.json(
      {
        success: false,
        code: 'NOT_FOUND',
        messageKey: 'errors.api.notFound',
      },
      { status: 404 },
    );
  }

  if (mode === 'validation-error') {
    return HttpResponse.json(
      {
        success: false,
        code: 'VALIDATION_ERROR',
        messageKey: 'errors.api.validation',
        fieldErrors: {
          title: ['Simulated validation error'],
        },
      },
      { status: 422 },
    );
  }

  return null;
}
