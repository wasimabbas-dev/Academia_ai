import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../../components/ui/Toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

const forgotSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export default function ForgotPassword() {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      // No backend forgot-password endpoint exists yet; frontend state only.
      await new Promise((r) => setTimeout(r, 800));
      setSent(true);
      addToast('If an account exists, a reset link has been sent.', 'success');
    } catch (err) {
      addToast('Request failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // ============ Success state ============
  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory-100 p-6 sm:p-8">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center shadow-md">
              <span className="text-white font-serif font-bold text-sm leading-none">
                A
              </span>
            </div>
            <span className="font-serif font-bold text-lg text-ink tracking-tight">
              Academia AI
            </span>
          </div>

          <div className="card !p-8 text-center animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-success-light flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7 text-success-text" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-ink mb-2">
              Reset link sent
            </h2>
            <p className="text-body-sm text-mute mb-6 max-w-xs mx-auto">
              Check your inbox for instructions to reset your password.
            </p>
            <Button
              variant="primary"
              onClick={() => navigate('/login')}
              className="w-full"
            >
              Back to sign in
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ============ Form state ============
  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory-100 p-6 sm:p-8">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2.5 mb-8">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-white text-mute hover:text-forest-700 hover:border-forest-200 transition-colors"
            aria-label="Back to sign in"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center shadow-md">
              <span className="text-white font-serif font-bold text-sm leading-none">
                A
              </span>
            </div>
            <span className="font-serif font-bold text-lg text-ink tracking-tight">
              Academia AI
            </span>
          </div>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mb-2 tracking-tight">
          Reset your password
        </h2>
        <p className="text-body-sm text-mute mb-8">
          Enter your email and we&apos;ll send reset instructions.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Email address"
            type="email"
            placeholder="you@university.edu"
            autoComplete="email"
            {...register('email')}
            error={errors.email?.message}
            leftIcon={<Mail className="w-4 h-4" />}
          />
          <Button
            type="submit"
            variant="primary"
            disabled={submitting}
            className="w-full !py-3 text-sm"
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <Spinner size="w-4 h-4" />
                Sending…
              </span>
            ) : (
              'Send reset link'
            )}
          </Button>
        </form>

        <p className="mt-8 text-center text-body-sm text-mute">
          Remember your password?{' '}
          <Link
            to="/login"
            className="font-semibold text-forest-700 hover:text-forest-800 hover:underline underline-offset-2 transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}