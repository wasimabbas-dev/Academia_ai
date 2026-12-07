import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../../lib/validators';
import { authAPI } from '../../api/auth';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../components/ui/Toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { BookOpen, Sparkles, Mail, Lock, ChevronRight } from 'lucide-react';

export default function Login() {
  const { addToast } = useToast();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await login(data);
      addToast('Welcome back to Academia AI', 'success');
      navigate('/');
    } catch (err) {
      const status = err.response?.status;
      if (status === 400 || status === 404) {
        addToast('Invalid email or password. New to Academia AI? Create an account.', 'error');
      } else {
        addToast(err.response?.data?.message || 'Login failed', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory-100">
      {/* Editorial brand panel (desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-start justify-center p-12 lg:p-16 border-r border-border bg-white">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-forest-700 flex items-center justify-center">
            <span className="text-white font-serif font-bold text-lg">A</span>
          </div>
          <span className="font-serif font-bold text-2xl text-ink tracking-tight">Academia</span>
          <span className="text-[10px] font-semibold text-mute uppercase tracking-wider mt-0.5">AI</span>
        </div>
        <h1 className="font-serif text-4xl md:text-5xl text-ink leading-tight mb-6">
          Your academic{' '}
          <span className="text-forest-700">assistant</span>, reimagined.
        </h1>
        <p className="text-body-lg text-mute leading-relaxed max-w-md mb-8">
          Organize courses, upload materials, and get answers grounded in your
          own lecture notes. Built for serious students who value their time.
        </p>
        <div className="grid grid-cols-2 gap-4 pt-8 border-t border-border">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-1">RAG-powered Q&A</p>
            <p className="text-sm text-ink">Answers with page citations</p>
          </div>
          <div className="col-span-2 lg:col-span-1">
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-1">Study tools</p>
            <p className="text-sm text-ink">Plans, quizzes & revision</p>
          </div>
        </div>
        <div className="mt-12 flex items-center gap-2 text-xs font-semibold text-mute uppercase tracking-wider">
          <Sparkles className="w-3 h-3 text-terra-500" /> Built on the MERN stack
        </div>
      </div>

      {/* Sign-in form panel */}
      <div className="flex-1 lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-forest-50 flex items-center justify-center text-forest-700 font-semibold">
              <span className="text-xs">A</span>
            </div>
            <span className="font-serif font-bold text-xl text-ink tracking-tight">Academia AI</span>
          </div>
          <h2 className="text-body-lg font-medium text-ink mb-2">Welcome back</h2>
          <p className="text-body-sm text-mute mb-8">Sign in to your academic workspace</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email address"
              type="email"
              placeholder="you@university.edu"
              {...register('email')}
              error={errors.email?.message}
              leftIcon={<Mail className="w-4 h-4 text-mute" />}
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password')}
                error={errors.password?.message}
                leftIcon={<Lock className="w-4 h-4 text-mute" />}
                className="pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-mute hover:text-forest-700 transition-colors"
                aria-label="Toggle password visibility"
              >
                {showPassword ? '??' : '??'}
              </button>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <label className="flex items-center gap-2 cursor-pointer text-mute hover:text-forest-700 transition-colors">
                <input type="checkbox" className="w-3.5 h-3.5 rounded border-border text-terra-500 focus:ring-terra-500" />
                Remember me
              </label>
              <a href="/forgot-password" className="font-medium text-forest-700 hover:text-terra-700 underline-offset-2 hover:underline">
                Forgot password?
              </a>
            </div>
            <Button type="submit" disabled={submitting} variant="primary" className="w-full py-3.5 text-base">
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-8 text-center text-body-sm text-mute">
            Don't have an account?{' '}
            <a href="/register" className="font-semibold text-ink hover:text-forest-700 transition-colors">
              Create your account
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

