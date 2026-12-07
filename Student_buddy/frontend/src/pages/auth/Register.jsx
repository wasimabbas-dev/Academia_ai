import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../../lib/validators';
import { authAPI } from '../../api/auth';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../components/ui/Toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Mail, Lock, User, ChevronRight } from 'lucide-react';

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
    <div className="min-h-screen bg-ivory-100">
      <div className="hidden lg:flex lg:w-1/2 flex-col items-start justify-center p-12 lg:p-16 border-r border-border bg-white">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-forest-700 flex items-center justify-center">
            <span className="text-white font-serif font-bold text-lg">A</span>
          </div>
          <span className="font-serif font-bold text-2xl text-ink tracking-tight">Academia</span>
          <span className="text-[10px] font-semibold text-mute uppercase tracking-wider mt-0.5">AI</span>
        </div>
        <h1 className="font-serif text-4xl md:text-5xl text-ink leading-tight mb-6">
          Join a smarter way to study
        </h1>
        <p className="text-body-lg text-mute leading-relaxed max-w-md mb-8">
          Create your academic workspace and start organizing courses,
          materials, and AI-powered study sessions grounded in your own notes.
        </p>
        <div className="grid grid-cols-2 gap-4 pt-8 border-t border-border">
          <div>
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-1">Personal dashboard</p>
            <p className="text-sm text-ink">Courses, deadlines & progress</p>
          </div>
          <div className="col-span-2 lg:col-span-1">
            <p className="text-[10px] font-semibold text-mute uppercase tracking-wider mb-1">AI Study Assistant</p>
            <p className="text-sm text-ink">RAG answers with citations</p>
          </div>
        </div>
      </div>

      <div className="flex-1 lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-forest-50 flex items-center justify-center text-forest-700 font-semibold">
              <span className="text-xs">A</span>
            </div>
            <span className="font-serif font-bold text-xl text-ink tracking-tight">Academia AI</span>
          </div>
          <h2 className="text-body-lg font-medium text-ink mb-2">Create your account</h2>
          <p className="text-body-sm text-mute mb-8">Join your personalized academic assistant</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Full name"
              placeholder="John Doe"
              {...register('name')}
              error={errors.name?.message}
              leftIcon={<User className="w-4 h-4 text-mute" />}
            />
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
            <Button type="submit" disabled={submitting} variant="terra" className="w-full py-3.5 text-base">
              {submitting ? 'Creating account…' : 'Register'}
            </Button>
          </form>

          <p className="mt-8 text-center text-body-sm text-mute">
            Already have an account?{' '}
            <a href="/login" className="font-semibold text-ink hover:text-forest-700 transition-colors">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

