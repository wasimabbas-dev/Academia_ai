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
  AlertCircle,
} from 'lucide-react';
import { authAPI } from '../api/auth';

export default function Settings() {
  const { user, logout, updateUser } = useAuth();
  const { addToast } = useToast();

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [studentId, setStudentId] = useState(user?.studentId || '');
  const [university, setUniversity] = useState(user?.university || '');
  const [course, setCourse] = useState(user?.course || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Theme state — single source of truth (preserved byte-for-byte)
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');
  const [isSaving, setIsSaving] = useState(false);
  // Kept for a future upload endpoint. Never set to true by current UI,
  // so the avatar picker can never be accidentally locked.
  const [isUploading] = useState(false);
  const [profileCompletion, setProfileCompletion] = useState(0);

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

  // ============================================================
  // THEME MECHANISM — preserved byte-for-byte from original.
  // This is one of the two places where `document.documentElement`
  // gains/loses the `.dark` class (the other is main.jsx on boot).
  // Do not add a second mechanism anywhere else in the app.
  // ============================================================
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

  // Avatar preview (not an upload — no backend endpoint yet)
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
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarUrl(reader.result);
      addToast('Avatar preview updated. Save changes to apply.', 'info');
    };
    reader.readAsDataURL(file);
    // Reset the input value so selecting the same file again still fires change.
    e.target.value = '';
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await authAPI.updateProfile({ name, email });
      updateUser(res.data.user);
      addToast('Profile updated successfully', 'success');
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Failed to update profile',
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  };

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
      addToast(
        err.response?.data?.message || 'Failed to change password',
        'error'
      );
    }
  };

  return (
    <div className="page-container max-w-4xl">
      <div className="page-header mb-8">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-description">
            Manage your profile, account preferences, and security settings.
          </p>
        </div>
      </div>

      {/* ================= Profile header ================= */}
      <Card className="!p-0 overflow-hidden mb-6">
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
                <label className="absolute bottom-0 right-0 flex items-center justify-center w-8 h-8 rounded-full bg-forest-700 text-white border-2 border-white cursor-pointer hover:scale-105 transition-transform">
                  <ImageIcon className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
                {isUploading && (
                  <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-forest-700 text-white flex items-center justify-center border-2 border-white">
                    <div className="w-3 h-3 border-2 border-white/30 border-t-forest-700 rounded-full animate-spin" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                <h2 className="text-2xl font-bold text-ink truncate">
                  {user?.name || 'Student'}
                </h2>
                <span className="text-[11px] bg-forest-50 text-forest-700 px-2 py-0.5 rounded-full font-semibold">
                  {user?.role || 'Student'}
                </span>
              </div>
              <p className="text-body-sm text-mute flex items-center gap-2 truncate">
                <Mail className="w-3 h-3 shrink-0" />
                <span className="truncate">{user?.email || ''}</span>
              </p>
            </div>

            {/* "Change Photo" is now a <label> wrapping the file input.
                Clicking it opens the picker directly, bypassing the old
                isUploading-gated <Button> that could get stuck disabled. */}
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
        </div>

        {/* Profile completion */}
        <div className="px-6 py-5 bg-forest-50/60 border-t border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-forest-700 uppercase tracking-wider">
              Profile Completion
            </span>
            <span className="text-sm font-semibold text-ink">
              {profileCompletion}%
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-bar"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>
          {profileCompletion < 100 && (
            <p className="mt-2 text-[11px] text-mute">
              Complete your profile to get a more personalized experience.
            </p>
          )}
        </div>
      </Card>

      {/* ================= Profile / Password ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <div className="p-6">
            <h2 className="font-serif text-base font-bold text-ink mb-5 flex items-center gap-2">
              <User className="w-4 h-4 text-forest-700" />
              Personal Information
            </h2>
            <form onSubmit={saveProfile} className="space-y-4">
              <div>
                <label className="field-label" htmlFor="set-name">
                  Full Name
                </label>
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
                <label className="field-label" htmlFor="set-email">
                  Email Address
                </label>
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
                <label className="field-label" htmlFor="set-sid">
                  Student ID
                </label>
                <input
                  id="set-sid"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="input-field"
                  placeholder="e.g., ST2024001"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="set-univ">
                  University
                </label>
                <input
                  id="set-univ"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="input-field"
                  placeholder="Your university name"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="set-course">
                  Current Course
                </label>
                <input
                  id="set-course"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="input-field"
                  placeholder="e.g., Computer Science"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="set-bio">
                  Bio / About You
                </label>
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
                <Button type="submit" variant="primary" disabled={isSaving}>
                  {isSaving ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving…
                    </span>
                  ) : (
                    'Save Profile Changes'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <h2 className="font-serif text-base font-bold text-ink mb-5 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-error-dark" />
              Security Settings
            </h2>
            <form onSubmit={savePassword} className="space-y-4">
              <div>
                <label className="field-label" htmlFor="set-curpw">
                  Current Password
                </label>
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
                <label className="field-label" htmlFor="set-newpw">
                  New Password
                </label>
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
                <label className="field-label" htmlFor="set-confirmpw">
                  Confirm New Password
                </label>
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
                <Button type="submit" variant="primary">
                  Change Password
                </Button>
              </div>
            </form>
          </div>
        </Card>
      </div>

      {/* ================= Appearance / Danger zone ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-6">
            <h2 className="font-serif text-base font-bold text-ink mb-5 flex items-center gap-2">
              <Monitor className="w-4 h-4 text-forest-700" />
              Appearance
            </h2>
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

        <Card>
          <div className="p-6">
            <h2 className="font-serif text-base font-bold text-ink mb-5 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-error-dark" />
              Danger Zone
            </h2>
            <p className="text-body-sm text-mute mb-5">
              Permanent actions. Once an account is deleted, it cannot be
              recovered.
            </p>
            <button
              onClick={() => logout()}
              className="w-full text-left py-2.5 px-4 text-error-dark hover:bg-error-light rounded-lg transition-colors font-medium flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}