import type { MyAsset } from '@typeDefs/services/api/me.api.service.type';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { dash } from '@pages/Employee/Profile/profile';
import { apiErrorMessage } from '@utils/apiError';

/** Assets: what is assigned to the caller right now. */
const ProfileAssetsTab = ({
  assets,
  isLoading,
  error,
}: {
  assets: MyAsset[] | undefined;
  isLoading: boolean;
  error: Error | null;
}) => (
  <div className='space-y-3'>
    {isLoading && <ListSkeleton rows={3} label='Loading assets' />}
    {error && <p className='text-sm text-red-600'>{apiErrorMessage(error)}</p>}
    {assets &&
      (assets.length === 0 ? (
        <p className='text-sm text-slate-500'>No assets are assigned to you.</p>
      ) : (
        <div className='overflow-x-auto'>
          <table className='w-full text-left text-sm'>
            <thead>
              <tr className='border-b border-slate-200 text-xs text-slate-500'>
                <th className='py-2 pr-3 font-medium'>Code</th>
                <th className='py-2 pr-3 font-medium'>Name</th>
                <th className='py-2 pr-3 font-medium'>Category</th>
                <th className='py-2 font-medium'>Status</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id} className='border-b border-slate-100'>
                  <td className='py-2 pr-3 font-mono text-xs'>{a.assetCode}</td>
                  <td className='py-2 pr-3'>{a.name}</td>
                  <td className='py-2 pr-3'>{dash(a.category)}</td>
                  <td className='py-2'>{a.status.replace('_', ' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
  </div>
);

export default ProfileAssetsTab;
