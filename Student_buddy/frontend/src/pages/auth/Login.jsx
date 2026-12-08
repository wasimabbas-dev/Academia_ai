import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../../lib/validators';
import { useAuth } from '../../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../../components/ui/Toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import {
  BookOpen,
  Sparkles,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  GraduationCap,
} from 'lucide-react';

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
        addToast(
          'Invalid email or password. New to Academia AI? Create an account.',
          'error'
        );
      } else {
        addToast(err.response?.data?.message || 'Login failed', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-ivory-100">
      {/* ================= Brand panel (desktop) ================= */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 lg:p-16 bg-white border-r border-border overflow-hidden">
        {/* Decorative soft orb */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-gradient-to-br from-[#2563EB]/15 to-[#6366F1]/10 blur-3xl"
        />

        {/* Top: logo + tagline */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-14">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center shadow-lg shadow-[#2563EB]/20">
              <span className="text-white font-serif font-bold text-lg leading-none">
                A
              </span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif font-bold text-xl text-ink tracking-tight">
                Academia
              </span>
              <span className="text-[10px] font-semibold text-mute uppercase tracking-[0.18em] mt-1">
                AI
              </span>
            </div>
          </div>

          <h1 className="font-serif text-4xl lg:text-5xl text-ink leading-[1.1] mb-6 tracking-tight text-balance">
            Your academic{' '}
            <span className="bg-gradient-to-r from-[#2563EB] to-[#6366F1] bg-clip-text text-transparent">
              assistant
            </span>
            , reimagined.
          </h1>
          <p className="text-body-lg text-mute leading-relaxed max-w-md">
            Organize courses, upload materials, and get answers grounded in your
            own lecture notes. Built for serious students who value their time.
          </p>
        </div>

        {/* Feature highlights */}
        <div className="relative grid grid-cols-2 gap-4 pt-8 border-t border-border max-w-md">
          <div>
            <div className="w-8 h-8 rounded-lg bg-forest-100 text-forest-700 flex items-center justify-center mb-3">
              <BookOpen className="w-4 h-4" />
            </div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-1">
              RAG-powered Q&amp;A
            </p>
            <p className="text-sm text-ink">Answers with page citations</p>
          </div>
          <div>
            <div className="w-8 h-8 rounded-lg bg-terra-100 text-terra-700 flex items-center justify-center mb-3">
              <GraduationCap className="w-4 h-4" />
            </div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-1">
              Study tools
            </p>
            <p className="text-sm text-ink">Plans, quizzes &amp; revision</p>
          </div>
        </div>

        <div className="relative flex items-center gap-2 mt-10 text-[11px] font-semibold text-mute uppercase tracking-[0.18em]">
          <Sparkles className="w-3 h-3 text-forest-700" />
          Built on the MERN stack
        </div>
      </div>

      {/* ================= Form panel ================= */}
      <div className="flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md">
          {/* Mobile brand mark */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#6366F1] flex items-center justify-center shadow-md">
              <span className="text-white font-serif font-bold text-sm leading-none">
                A
              </span>
            </div>
            <span className="font-serif font-bold text-lg text-ink tracking-tight">
              Academia AI
            </span>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mb-2 tracking-tight">
            Welcome back
          </h2>
          <p className="text-body-sm text-mute mb-8">
            Sign in to your academic workspace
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

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="current-password"
              {...register('password')}
              error={errors.password?.message}
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 rounded text-mute hover:text-forest-700 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
            />

            <div className="flex items-center justify-between text-[12px] pb-1">
              <label className="flex items-center gap-2 cursor-pointer text-mute hover:text-ink transition-colors select-none">
                <input
                  type="checkbox"
                  className="w-3.5 h-3.5 rounded border-border text-forest-700 focus:ring-forest-500"
                />
                Remember me
              </label>
              <Link
                to="/forgot-password"
                className="font-medium text-forest-700 hover:text-forest-800 hover:underline underline-offset-2 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={submitting}
              className="w-full !py-3 text-sm"
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner size="w-4 h-4" />
                  Signing in…
                </span>
              ) : (
                'Sign in'
              )}
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 bg-ivory-100 text-[10px] font-semibold text-mute uppercase tracking-wider">
                New here
              </span>
            </div>
          </div>

          <p className="text-center text-body-sm text-mute">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-forest-700 hover:text-forest-800 hover:underline underline-offset-2 transition-colors"
            >
              Create your account
            </Link>
          </p>

          <div className="mt-8 flex items-center justify-center gap-1.5 text-[10px] text-mute">
            <ShieldCheck className="w-3 h-3" />
            <span>Your data stays private. Materials are only used to answer your questions.</span>
          </div>
        </div>
      </div>
    </div>
  );
}