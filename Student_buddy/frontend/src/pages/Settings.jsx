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

  // Theme state
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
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

  // Handle avatar file selection (preview only - actual upload would need a backend endpoint)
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
  };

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

      {/* Profile Header Section */}
      <Card className="overflow-hidden">
        <div className="p-6 border-b border-border">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex-shrink-0">
              <div className="relative inline-block">
                <img
                  src={avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=24382F&color=fff`}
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
                    disabled={isUploading}
                  />
                </label>
                {isUploading && (
                  <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-forest-700 text-white flex items-center justify-center border-2 border-white">
                    <div className="w-3 h-3 border-2 border-white/30 border-t-forest-700 rounded-full animate-spin" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-baseline gap-2 mb-1">
                <h2 className="text-2xl font-bold text-ink">{user?.name || 'Student'}</h2>
                <span className="text-body-sm bg-forest-50 text-forest-600 px-2 py-0.5 rounded-full font-medium">
                  {user?.role || 'Student'}
                </span>
              </div>
              <p className="text-body-sm text-mute flex items-center gap-2">
                <Mail className="w-3 h-3 shrink-0" />
                {user?.email || ''}
              </p>
            </div>

            <div className="flex-shrink-0">
              <div className="flex flex-col items-end gap-2">
                <Button
                  onClick={() => setIsUploading(true)}
                  variant="secondary"
                  disabled={isUploading}
                  className="px-4 py-2"
                >
                  {isUploading ? 'Uploading...' : 'Change Photo'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Completion Bar */}
        <div className="p-6 bg-forest-50 border-b border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-body-sm font-medium text-forest-600">Profile Completion</span>
            <span className="text-body-sm font-semibold text-ink">{profileCompletion}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-bar" style={{ width: `${profileCompletion}%` }} />
          </div>
          {profileCompletion < 100 && (
            <p className="mt-2 text-body-xs text-mute">
              Complete your profile to get a more personalized experience.
            </p>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Information */}
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-bold text-ink mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-terra-600" />
              Personal Information
            </h2>
            <form onSubmit={saveProfile} className="space-y-5">
              <div>
                <label className="field-label">Full Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="Enter your full name"
                  required
                />
              </div>
              <div>
                <label className="field-label">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="you@university.edu"
                  required
                />
              </div>
              <div>
                <label className="field-label">Student ID</label>
                <input
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="input-field"
                  placeholder="e.g., ST2024001"
                />
              </div>
              <div>
                <label className="field-label">University</label>
                <input
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="input-field"
                  placeholder="Your university name"
                />
              </div>
              <div>
                <label className="field-label">Current Course</label>
                <input
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="input-field"
                  placeholder="e.g., Computer Science"
                />
              </div>
              <div>
                <label className="field-label">Bio / About You</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="input-field w-full"
                  placeholder="Tell us a bit about yourself..."
                />
              </div>
              <Button type="submit" variant="primary" disabled={isSaving} className="w-auto">
                {isSaving ? 'Saving...' : 'Save Profile Changes'}
              </Button>
            </form>
          </div>
        </Card>

        {/* Security Settings */}
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-bold text-ink mb-6 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-error-dark" />
              Security Settings
            </h2>
            <form onSubmit={savePassword} className="space-y-5">
              <div>
                <label className="field-label">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input-field"
                  placeholder="••••••••"
                  required
                />
              </div>
              <div>
                <label className="field-label">New Password</label>
                <input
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
                <label className="field-label">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field"
                  placeholder="••••••••"
                  minLength={6}
                  required
                />
              </div>
              <Button type="submit" variant="primary" className="w-auto">
                Change Password
              </Button>
            </form>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appearance */}
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-bold text-ink mb-6 flex items-center gap-2">
              <Monitor className="w-5 h-5 text-forest-500" />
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
                      ? 'border-terra-500 bg-forest-50 text-forest-600 shadow-sm'
                      : 'border-border hover:border-terra-200 hover:bg-forest-50'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Account / Danger Zone */}
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-bold text-ink mb-6 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-error-dark" />
              Danger Zone
            </h2>
            <p className="text-body-sm text-mute mb-6">
              Permanent actions. Once an account is deleted, it cannot be recovered.
            </p>
            <button
              onClick={() => logout()}
              className="w-full text-left py-3 px-4 text-error-dark hover:bg-error-light rounded-lg transition-colors font-medium flex items-center gap-2"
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

