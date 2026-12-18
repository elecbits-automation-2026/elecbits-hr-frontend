import BackgroundJobs from '@components/Admin/BackgroundJobs.component';
import DataPrivacy from '@components/Admin/DataPrivacy.component';
import EmailDelivery from '@components/Admin/EmailDelivery.component';

/**
 * Admin system page: background jobs, email delivery and data privacy.
 * Org-tunable settings were removed; every feature runs on its code defaults.
 */
const OrgSettingsPage = () => (
  <div className='w-full max-w-6xl space-y-4'>
    <h1 className='text-2xl font-semibold text-slate-800'>System</h1>
    <BackgroundJobs />
    <EmailDelivery />
    <DataPrivacy />
  </div>
);

export default OrgSettingsPage;
