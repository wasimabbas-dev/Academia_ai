import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Card, Button, useToast } from '../components/ui';
import {
  User,
  ShieldCheck,
  Sun,
  Moon,
  Monitor,
  Image as ImageIcon,
  Mail,
  LogOut,
  Settings as SettingsIcon,
  Bell,
  Lock,
  Info,
  Trash2,
  ArrowRight,
  LockKeyhole,
  Globe,
} from 'lucide-react';
import { authAPI } from '../api/auth';

export default function Settings() {
  const { user, logout, updateUser } = useAuth();
  const { addToast } = useToast();

  // ==================== Profile form state ====================
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [studentId, setStudentId] = useState(user?.studentId || '');
  const [university, setUniversity] = useState(user?.university || '');
  const [course, setCourse] = useState(user?.course || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || null);

  // ==================== Password form state ====================
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // ==================== Theme state ====================
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setStudentId(user?.studentId || '');
    setUniversity(user?.university || '');
    setCourse(user?.course || '');
    setBio(user?.bio || '');
    setAvatarUrl(user?.avatarUrl || null);
  }, [user]);

  const calculateProfileCompletion = useCallback(() => {
    const fields = [
      !!name && name.trim().length > 0,
      !!email && email.trim().length > 0,
      !!studentId && studentId.trim().length > 0,
      !!university && university.trim().length > 0,
      !!course && course.trim().length > 0,
      !!bio && bio.trim().length > 0,
      !!avatarUrl,
    ];
    const completed = fields.filter(Boolean).length;
    return Math.round((completed / fields.length) * 100);
  }, [name, email, studentId, university, course, bio, avatarUrl]);

  useEffect(() => {
    setProfileCompletion(calculateProfileCompletion());
  }, [calculateProfileCompletion]);

  // ==================== Theme mechanism ====================
  useEffect(() => {
    const applyTheme = () => {
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const dark = theme === 'dark' || (theme === 'system' && systemDark);
      document.documentElement.classList.toggle('dark', dark);
    };
    applyTheme();
    localStorage.setItem('theme', theme);
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [theme]);

  // ==================== Avatar ====================
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('Please select a valid image file', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('Image must be smaller than 5MB', 'error');
      return;
    }
    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarUrl(reader.result);
      setIsUploading(false);
      addToast('Avatar preview updated. Save changes to apply.', 'info');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // ==================== Save profile ====================
  const saveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await authAPI.updateProfile({ name, email });
      updateUser(res.data.user);
      addToast('Profile updated successfully', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // ==================== Change password ====================
  const savePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      addToast('Passwords do not match', 'error');
      return;
    }
    if (newPassword.length < 6) {
      addToast('New password must be at least 6 characters', 'error');
      return;
    }
    try {
      await authAPI.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      addToast('Password changed successfully', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to change password', 'error');
    }
  };

  // ==================== Switch account ====================
  const handleSwitchAccount = () => {
    if (window.confirm('Sign out of this account? You can sign in with a different account afterwards.')) {
      logout();
    }
  };

  // ==================== Delete account ====================
  const handleDeleteAccount = async () => {
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      addToast('Click "Delete account" again to confirm permanent deletion.', 'warning');
      return;
    }
    try {
      logout();
      addToast('Signed out. Contact support to permanently delete your account.', 'info');
      setDeleteConfirm(false);
    } catch (err) {
      addToast('Unable to sign out', 'error');
      setDeleteConfirm(false);
    }
  };

  return (
    <div className="page-container max-w-4xl">
      {/* ================= Header ================= */}
      <div className="page-header mb-10">
        <div className="flex items-center gap-3 mb-2">
          <SettingsIcon className="w-6 h-6 text-forest-700" />
          <h1 className="page-title">Settings</h1>
        </div>
        <p className="page-description">
          Manage your account, preferences, privacy, and security for your Academia AI workspace.
        </p>
      </div>

      {/* ================= Profile header ================= */}
      <Card className="!p-0 overflow-hidden mb-8">
        <div className="p-6">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="shrink-0 self-start md:self-auto">
              <div className="relative inline-block">
                <img
                  src={
                    avatarUrl ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      user?.name || 'User'
                    )}&background=2563EB&color=fff`
                  }
                  alt="Profile avatar"
                  className="w-24 h-24 rounded-full bg-forest-50 border-4 border-white shadow-card object-cover"
                />
                <label className="absolute bottom-0 right-0 flex items-center justify-center w-9 h-9 rounded-full bg-forest-700 text-white border-2 border-white cursor-pointer hover:scale-105 transition-transform">
                  <ImageIcon className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
                {isUploading && (
                  <div className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-forest-700 text-white flex items-center justify-center border-2 border-white">
                    <div className="w-3 h-3 border-2 border-white/30 border-t-forest-700 rounded-full animate-spin" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                <h2 className="text-2xl font-bold text-ink truncate">{user?.name || 'Student'}</h2>
                <span className="text-[11px] bg-forest-50 text-forest-700 px-2.5 py-0.5 rounded-full font-semibold">
                  {user?.role || 'Student'}
                </span>
              </div>
              <p className="text-body-sm text-mute flex items-center gap-2 truncate">
                <Mail className="w-3 h-3 shrink-0" />
                <span className="truncate">{user?.email || ''}</span>
              </p>
            </div>

            <label
              className="btn-secondary cursor-pointer shrink-0"
              htmlFor="settings-avatar-input"
            >
              <ImageIcon className="w-4 h-4 mr-2" />
              Change Photo
              <input
                id="settings-avatar-input"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="px-6 py-5 bg-forest-50/60 border-t border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-forest-700 uppercase tracking-wider">
                Profile completion
              </span>
              <span className="text-sm font-semibold text-ink">{profileCompletion}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-bar" style={{ width: `${profileCompletion}%` }} />
            </div>
            {profileCompletion < 100 && (
              <p className="mt-2 text-[11px] text-mute">
                Complete your profile to get a more personalized AI experience.
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* ================= Settings grid ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Account */}
        <Card>
          <div className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <User className="w-5 h-5 text-forest-700" />
              <h2 className="font-serif font-base font-bold text-ink">Account information</h2>
            </div>
            <p className="text-body-sm text-mute mb-6">
              Update your personal details used across your courses and AI assistant.
            </p>
            <form onSubmit={saveProfile} className="space-y-4">
              <div>
                <label className="field-label" htmlFor="set-name">Full name</label>
                <input
                  id="set-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="Enter your full name"
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="set-email">Email address</label>
                <input
                  id="set-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="you@university.edu"
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="set-sid">Student ID</label>
                <input
                  id="set-sid"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="input-field"
                  placeholder="e.g., ST2024001"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="set-univ">University</label>
                <input
                  id="set-univ"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="input-field"
                  placeholder="Your university name"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="set-course">Current course</label>
                <input
                  id="set-course"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="input-field"
                  placeholder="e.g., Computer Science"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="set-bio">Bio / About you</label>
                <textarea
                  id="set-bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="input-field w-full"
                  placeholder="Tell us a bit about yourself..."
                />
              </div>
              <div className="pt-1">
                <Button type="submit" variant="primary" disabled={isSaving} className="w-full">
                  {isSaving ? 'Saving…' : 'Save account information'}
                </Button>
              </div>
            </form>
          </div>
        </Card>

        {/* Security */}
        <Card>
          <div className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <ShieldCheck className="w-5 h-5 text-forest-700" />
              <h2 className="font-serif font-base font-bold text-ink">Security</h2>
            </div>
            <p className="text-body-sm text-mute mb-6">
              Change your account password to keep your workspace secure.
            </p>
            <form onSubmit={savePassword} className="space-y-4">
              <div>
                <label className="field-label" htmlFor="set-curpw">Current password</label>
                <input
                  id="set-curpw"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input-field"
                  placeholder="••••••••"
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="set-newpw">New password</label>
                <input
                  id="set-newpw"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field"
                  placeholder="••••••••"
                  minLength={6}
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="set-confirmpw">Confirm new password</label>
                <input
                  id="set-confirmpw"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field"
                  placeholder="••••••••"
                  minLength={6}
                  required
                />
              </div>
              <div className="pt-1">
                <Button type="submit" variant="primary" className="w-full">
                  Change password
                </Button>
              </div>
              <p className="mt-4 text-[11px] text-mute">
                If you forgot your password, use{' '}
                <a
                  href="/forgot-password"
                  className="text-forest-700 font-medium hover:underline underline-offset-2"
                >
                  Forgot password
                </a>
                .
              </p>
            </form>
          </div>
        </Card>
      </div>

      {/* ================= Appearance ================= */}
      <Card>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Monitor className="w-5 h-5 text-forest-700" />
            <h2 className="font-serif font-base font-bold text-ink">Appearance</h2>
          </div>
          <p className="text-body-sm text-mute mb-6">
            Choose how Academia AI looks on your device.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              ['light', 'Light', Sun],
              ['dark', 'Dark', Moon],
              ['system', 'System', Monitor],
            ].map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
                  theme === value
                    ? 'border-forest-700 bg-forest-50 text-forest-700 shadow-sm'
                    : 'border-border hover:border-forest-200 hover:bg-forest-50'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* ================= Account & access ================= */}
      <Card>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <LockKeyhole className="w-5 h-5 text-forest-700" />
            <h2 className="font-serif font-base font-bold text-ink">Account &amp; access</h2>
          </div>
          <p className="text-body-sm text-mute mb-6">
            Manage your signed-in session and connected identity.
          </p>
          <div className="space-y-3">
            <button
              onClick={handleSwitchAccount}
              className="w-full text-left py-3 px-4 rounded-xl border border-border bg-white text-ink font-medium flex items-center gap-3 hover:bg-forest-50 hover:text-forest-700 transition-colors"
            >
              <LogOut className="w-4 h-4 text-error-dark" />
              <span className="flex-1">Switch account</span>
              <span className="text-[10px] text-mute">Sign in with a different account</span>
              <ArrowRight className="w-4 h-4 text-mute shrink-0" />
            </button>
            <div className="pt-2 text-[11px] text-mute">
              Switching signs you out of this session. Your data remains tied to your account.
            </div>
          </div>
        </div>
      </Card>

      {/* ================= Notifications ================= */}
      <Card>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Bell className="w-5 h-5 text-forest-700" />
            <h2 className="font-serif font-base font-bold text-ink">Notifications</h2>
          </div>
          <p className="text-body-sm text-mute mb-6">
            Choose how you hear from Academia AI.
          </p>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink">Course updates</p>
                <p className="text-[11px] text-mute">Get notified about new materials and deadlines.</p>
              </div>
              <button
                className="relative w-10 h-5 rounded-full border border-border bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-forest-500"
              >
                <span
                  className="inline-block w-3 h-3 rounded-full bg-forest-600 absolute top-1 left-1 shadow-md transition-transform"
                />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink">AI assistant alerts</p>
                <p className="text-[11px] text-mute">Notify when answers are ready or sources are found.</p>
              </div>
              <button
                className="relative w-10 h-5 rounded-full border border-border bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-forest-500"
              >
                <span
                  className="inline-block w-3 h-3 rounded-full bg-forest-600 absolute top-1 left-1 shadow-md transition-transform"
                />
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* ================= Data & privacy ================= */}
      <Card>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Globe className="w-5 h-5 text-forest-700" />
            <h2 className="font-serif font-base font-bold text-ink">Data &amp; privacy</h2>
          </div>
          <p className="text-body-sm text-mute mb-6">
            Control how your materials and conversations are used.
          </p>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink">Use materials for AI answers</p>
                <p className="text-[11px] text-mute">Your uploaded course materials are used only to answer your questions.</p>
              </div>
              <button className="relative w-10 h-5 rounded-full border border-forest-200 bg-forest-50 text-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-500">
                <span className="inline-block w-3 h-3 rounded-full bg-white absolute top-1 left-1 shadow-sm" />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink">Share usage data</p>
                <p className="text-[11px] text-mute">Help improve the AI assistant with anonymized usage data.</p>
              </div>
              <button className="relative w-10 h-5 rounded-full border border-border bg-white focus:outline-none focus:ring-2 focus:ring-forest-500" />
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-[11px] text-mute">
              Your materials are never shared with other users. Answers are grounded only in your own uploaded documents.
            </p>
          </div>
        </div>
      </Card>

      {/* ================= About ================= */}
      <Card>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Info className="w-5 h-5 text-forest-700" />
            <h2 className="font-serif font-base font-bold text-ink">About</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink">Application</span>
              <span className="text-mute">Academia AI</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink">Version</span>
              <span className="text-mute">1.0.0</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink">Stack</span>
              <span className="text-mute">MERN • Vite • Tailwind CSS</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink">AI assistant</span>
              <span className="text-mute">RAG-powered answers with page citations</span>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-border flex items-center gap-3">
            <a
              href="/help"
              className="text-xs font-medium text-forest-700 hover:text-forest-800 hover:underline flex items-center gap-1"
            >
              Help &amp; support <ArrowRight className="w-3 h-3" />
            </a>
            <a
              href="/terms"
              className="text-xs font-medium text-mute hover:text-ink hover:underline"
            >
              Terms of service
            </a>
            <a
              href="/privacy"
              className="text-xs font-medium text-mute hover:text-ink hover:underline"
            >
              Privacy policy
            </a>
          </div>
        </div>
      </Card>

      {/* ================= Danger zone ================= */}
      <Card>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Trash2 className="w-5 h-5 text-error-dark" />
            <h2 className="font-serif font-base font-bold text-ink">Danger zone</h2>
          </div>
          <p className="text-body-sm text-mute mb-6">
            Permanent actions. Once an account is removed, it cannot be recovered.
          </p>
          <div className="space-y-3">
            <button
              onClick={handleSwitchAccount}
              className="w-full text-left py-3 px-4 rounded-xl border border-border bg-white text-error-dark font-medium flex items-center gap-3 hover:bg-error-light hover:border-error-light/40 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="flex-1">Sign out</span>
              <span className="text-[10px] text-mute">End this session</span>
            </button>
            <button
              onClick={handleDeleteAccount}
              className={`w-full text-left py-3 px-4 rounded-xl border border-error-light/50 bg-white text-error-dark font-medium flex items-center gap-3 hover:bg-error-light transition-colors ${deleteConfirm ? 'ring-2 ring-error-dark animate-pulse' : ''}`}
            >
              <Trash2 className="w-4 h-4" />
              <span className="flex-1">
                {deleteConfirm ? 'Delete account (confirm again)' : 'Delete account'}
              </span>
              <span className="text-[10px] text-mute">Permanently remove your account</span>
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
