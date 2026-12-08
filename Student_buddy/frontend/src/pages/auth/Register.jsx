import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../../lib/validators';
import { authAPI } from '../../api/auth';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../../components/ui/Toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Sparkles,
  BookOpen,
  GraduationCap,
} from 'lucide-react';

export default function Register() {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await authAPI.register(data);
      addToast('Account created! Welcome to Academia AI.', 'success');
      navigate('/login');
    } catch (err) {
      addToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-ivory-100">
      {/* ================= Brand panel (desktop) ================= */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 lg:p-16 bg-white border-r border-border overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-gradient-to-br from-[#6366F1]/15 to-[#38BDF8]/10 blur-3xl"
        />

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
            Join a{' '}
            <span className="bg-gradient-to-r from-[#6366F1] to-[#38BDF8] bg-clip-text text-transparent">
              smarter
            </span>{' '}
            way to study.
          </h1>
          <p className="text-body-lg text-mute leading-relaxed max-w-md">
            Create your academic workspace and start organizing courses,
            materials, and AI-powered study sessions grounded in your own notes.
          </p>
        </div>

        <div className="relative grid grid-cols-2 gap-4 pt-8 border-t border-border max-w-md">
          <div>
            <div className="w-8 h-8 rounded-lg bg-forest-100 text-forest-700 flex items-center justify-center mb-3">
              <BookOpen className="w-4 h-4" />
            </div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-1">
              Personal dashboard
            </p>
            <p className="text-sm text-ink">Courses, deadlines &amp; progress</p>
          </div>
          <div>
            <div className="w-8 h-8 rounded-lg bg-terra-100 text-terra-700 flex items-center justify-center mb-3">
              <GraduationCap className="w-4 h-4" />
            </div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-1">
              AI Study Assistant
            </p>
            <p className="text-sm text-ink">RAG answers with citations</p>
          </div>
        </div>

        <div className="relative flex items-center gap-2 mt-10 text-[11px] font-semibold text-mute uppercase tracking-[0.18em]">
          <Sparkles className="w-3 h-3 text-forest-700" />
          Free to start. No credit card required.
        </div>
      </div>

      {/* ================= Form panel ================= */}
      <div className="flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md">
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
            Create your account
          </h2>
          <p className="text-body-sm text-mute mb-8">
            Join your personalized academic assistant
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full name"
              placeholder="John Doe"
              autoComplete="name"
              {...register('name')}
              error={errors.name?.message}
              leftIcon={<User className="w-4 h-4" />}
            />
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
              autoComplete="new-password"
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

            <Button
              type="submit"
              variant="terra"
              disabled={submitting}
              className="w-full !py-3 text-sm"
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner size="w-4 h-4" />
                  Creating account…
                </span>
              ) : (
                'Create account'
              )}
            </Button>
          </form>

          <p className="mt-8 text-center text-body-sm text-mute">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-forest-700 hover:text-forest-800 hover:underline underline-offset-2 transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}