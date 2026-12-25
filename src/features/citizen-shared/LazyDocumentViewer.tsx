import { lazy, Suspense } from 'react';
import { CardSkeleton } from '@/components/feedback/skeletons';
import type { DocumentViewerProps } from './DocumentViewer';

const DocumentViewerLazy = lazy(() =>
  import('./DocumentViewer').then((mod) => ({ default: mod.DocumentViewer })),
);

export function LazyDocumentViewer(props: DocumentViewerProps) {
  return (
    <Suspense fallback={<CardSkeleton count={1} />}>
      <DocumentViewerLazy {...props} />
    </Suspense>
  );
}
