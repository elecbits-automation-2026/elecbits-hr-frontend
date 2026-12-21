import type { ReactNode } from 'react';

/** The profile tabs' responsive field grid. */
const ProfileGrid = ({ children }: { children: ReactNode }) => (
  <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4'>
    {children}
  </div>
);

export default ProfileGrid;
