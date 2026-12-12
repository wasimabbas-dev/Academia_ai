import { Link } from 'react-router-dom';
import { ArrowLeft, LockKeyhole } from 'lucide-react';

export default function ForgotPassword() {
  return <main className="flex min-h-screen items-center justify-center bg-ivory-100 p-5">
    <section className="w-full max-w-md rounded-2xl border border-border bg-white p-7 shadow-card sm:p-9">
      <Link to="/login" className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-mute hover:text-ink"><ArrowLeft className="h-4 w-4" />Back to sign in</Link>
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700"><LockKeyhole className="h-5 w-5" /></div>
      <h1 className="text-xl font-semibold text-ink">Password reset</h1>
      <p className="mt-2 text-sm leading-6 text-mute">Email-based password reset has not been configured for this project. No reset email was sent. If you can sign in, change your password in Settings; otherwise contact your project administrator.</p>
      <Link to="/login" className="btn-primary mt-6 w-full">Return to sign in</Link>
    </section>
  </main>;
}
