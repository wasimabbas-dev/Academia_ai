import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authAPI } from '../../api/auth';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../components/ui/Toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Mail, ArrowLeft } from 'lucide-react';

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

  if (sent) {
    return (
      <div className="min-h-screen bg-ivory-100 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-forest-50 flex items-center justify-center text-forest-700 font-semibold">
              <span className="text-xs">A</span>
            </div>
            <span className="font-serif font-bold text-xl text-ink tracking-tight">Academia AI</span>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-success-light flex items-center justify-center mx-auto mb-4 text-success-dark">
              <span className="text-lg">&#10003;</span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-ink mb-2">Reset link sent</h2>
            <p className="text-body-sm text-mute mb-6">
              Check your inbox for instructions to reset your password.
            </p>
            <Button variant="ghost" onClick={() => navigate('/login')} className="w-full">
              Back to sign in
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory-100 flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-2">
          <Button variant="ghost" className="w-9 h-9 p-0" onClick={() => navigate('/login')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2 ml-2">
            <div className="w-8 h-8 rounded-lg bg-forest-50 flex items-center justify-center text-forest-700 font-semibold">
              <span className="text-xs">A</span>
            </div>
            <span className="font-serif font-bold text-xl text-ink tracking-tight">Academia AI</span>
          </div>
        </div>
        <h2 className="text-body-lg font-medium text-ink mb-2">Reset your password</h2>
        <p className="text-body-sm text-mute mb-8">Enter your email and we'll send reset instructions</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Email address"
            type="email"
            placeholder="you@university.edu"
            {...register('email')}
            error={errors.email?.message}
            leftIcon={<Mail className="w-4 h-4 text-mute" />}
          />
          <Button type="submit" disabled={submitting} variant="primary" className="w-full py-3.5 text-base">
            {submitting ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>

        <p className="mt-8 text-center text-body-sm text-mute">
          Remember your password?{' '}
          <a href="/login" className="font-semibold text-ink hover:text-forest-700 transition-colors">
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}

