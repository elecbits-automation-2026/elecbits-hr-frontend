import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { IconButton, PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import ThemeToggle from '@components/Common/Navigation/ThemeToggle.component';
import { HOME_ROUTE } from '@constants/Common/navigation/routes.constants';
import { authService } from '@services/auth.service';
import { apiErrorMessage } from '@utils/apiError';

/** Eye / eye-with-a-slash, for the show-password toggle. */
const EyeIcon = ({ off }: { off: boolean }) => (
  <svg
    viewBox='0 0 24 24'
    className='h-4 w-4'
    fill='none'
    stroke='currentColor'
    strokeWidth={2}
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z' />
    <circle cx='12' cy='12' r='3' />
    {off && <path d='M3 3l18 18' />}
  </svg>
);

/**
 * Sign in / claim screen (design doc §5.4). One form, two modes:
 *  - "Sign in": the account already exists, password sign-in.
 *  - "Claim my record": first sign-in, connects to the record HRBP created
 *    (no self-registration; company email only). Claiming requires the
 *    single-use invite token from the link HR shared (?claim=…); knowing a
 *    colleague's email is never enough.
 */
const AuthPage = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const linkToken = params.get('claim') ?? '';
  // Arriving via an invite link lands straight in claim mode, token prefilled.
  const mode: 'login' | 'claim' = linkToken ? 'claim' : 'login';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [token, setToken] = useState(linkToken);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'login') await authService.login(email, password);
      else await authService.claimRecord(email, password, token.trim());
      navigate(HOME_ROUTE, { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className='flex min-h-screen items-center justify-center bg-slate-100'>
      <form
        onSubmit={submit}
        className='w-full max-w-sm space-y-4 rounded-xl bg-white p-8 shadow-sm'
      >
        <div className='flex items-center gap-3'>
          {/* The app icon (public/icons), the same mark as the browser tab. */}
          <img src='/icons/icon-192.png' alt='' className='h-10 w-10 shrink-0 rounded-lg' />
          <div>
            <h1 className='text-xl font-bold text-brand-600'>Elecbits HR</h1>
            <p className='text-sm text-slate-500'>
              {mode === 'login' ? 'Sign in with your company email' : 'Claim your employee record'}
            </p>
          </div>
        </div>

        <InputField
          aria-label='Company email'
          type='email'
          required
          placeholder='you@elecbits.in'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className='relative'>
          <InputField
            aria-label='Password'
            type={showPassword ? 'text' : 'password'}
            required
            minLength={8}
            placeholder={mode === 'login' ? 'Password' : 'Choose a password (min 8 chars)'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            inputClassName='pr-10'
          />
          <IconButton
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className='absolute inset-y-0 right-0 flex h-auto w-auto items-center px-3 hover:bg-transparent hover:text-slate-700'
          >
            <EyeIcon off={showPassword} />
          </IconButton>
        </div>
        {mode === 'claim' && (
          <InputField
            aria-label='Invite token (from the link HR shared)'
            type='text'
            required
            minLength={16}
            placeholder='Invite token (from the link HR shared)'
            value={token}
            onChange={(e) => setToken(e.target.value)}
            hint='Filled automatically when you open the invite link. Expired? Ask HR for a new one.'
          />
        )}

        {error && <p className='text-sm text-red-600'>{error}</p>}

        <PrimaryButton type='submit' loading={busy} loadingLabel='Please wait…' className='w-full'>
          {mode === 'login' ? 'Sign in' : 'Claim record'}
        </PrimaryButton>

        <div className='border-t border-slate-200 pt-4 [&>div]:mx-0'>
          <ThemeToggle />
        </div>
      </form>
    </div>
  );
};

export default AuthPage;
