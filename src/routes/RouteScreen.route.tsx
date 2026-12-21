import { Suspense, type ReactNode } from 'react';

import { useDocumentTitle } from '@hooks/Common/useDocumentTitle.hook';
import { DetailSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import PageGate from '@providers/PageGate.guard';

/**
 * The wrapper every route element sits in: sets the document title, covers
 * the lazy chunk's load with a Suspense fallback and, when `page` names a
 * catalogue page (backend `me.navigation.ts`), opens only if `me.navigation`
 * lists it, so route files stay free of all three concerns. Routes without
 * `page` (sign-in, resignation, follow-ups) are not menu pages.
 */
const RouteScreen = ({
  title,
  page,
  children,
}: {
  title?: string;
  page?: string;
  children: ReactNode;
}) => {
  useDocumentTitle(title);

  const content = (
    <Suspense fallback={<DetailSkeleton label='Loading page' />}>{children}</Suspense>
  );
  return page ? <PageGate page={page}>{content}</PageGate> : content;
};

export default RouteScreen;
