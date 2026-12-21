import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { authAPI } from '../../api/auth';
import { Button } from '../../components/ui';

export default function ForgotPassword() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState('');
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);
  useEffect(() => {
    const resetToken = searchParams.get('token');
    if (resetToken) {
      setToken(resetToken);
      navigate('/forgot-password', { replace: true });
    }
  }, [searchParams, navigate]);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setMessage(''); setError('');
    try {
      if (token) {
        if (password !== confirm) throw new Error('Passwords do not match.');
        const response = await authAPI.resetPassword(token, password);
        setMessage(response.data.message); setComplete(true);
      } else {
        const response = await authAPI.requestPasswordReset(email);
        setMessage(response.data.message);
      }
    } catch (err) { setError(err.response?.data?.message || err.message || 'Request failed. Please try again.'); }
    finally { setBusy(false); }
  };
  return <main className="flex min-h-screen items-center justify-center bg-ivory-100 p-5">
    <section className="w-full max-w-md rounded-2xl border border-border bg-white p-7 shadow-card sm:p-9">
      <Link to="/login" className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-mute hover:text-ink"><ArrowLeft className="h-4 w-4" />Back to sign in</Link>
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700"><LockKeyhole className="h-5 w-5" /></div>
      <h1 className="text-xl font-semibold text-ink">{token ? 'Choose a new password' : 'Reset your password'}</h1>
      <p className="mt-2 text-sm leading-6 text-mute">{token ? 'Enter a new password. Reset links expire after 30 minutes.' : 'We will email a one-time reset link if an active account matches.'}</p>
      {message && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {!complete && <form onSubmit={submit} className="mt-5 space-y-4">
        {token ? <>
          <label className="block"><span className="field-label">New password</span><input className="input-field" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={128} autoComplete="new-password" required /></label>
          <label className="block"><span className="field-label">Confirm new password</span><input className="input-field" type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} minLength={8} maxLength={128} autoComplete="new-password" required /></label>
        </> : <label className="block"><span className="field-label">Email address</span><input className="input-field" type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} autoComplete="email" required /></label>}
        <Button type="submit" disabled={busy} className="w-full">{busy ? 'Please wait…' : token ? 'Set new password' : 'Send reset link'}</Button>
      </form>}
      {complete && <Link to="/login" className="btn-primary mt-5 inline-flex w-full justify-center">Return to sign in</Link>}
    </section>
  </main>;
}
