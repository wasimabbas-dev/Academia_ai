import { useEffect, useState } from 'react';
import { Bell, Camera, Check, ChevronRight, LockKeyhole, LogOut, Moon, Monitor, Sun, Trash2, UserRound, UsersRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Modal, useToast } from '../../components/ui';
import { authAPI } from '../../api/auth';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';

const sections = [
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'security', label: 'Security', icon: LockKeyhole },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Monitor },
  { id: 'privacy', label: 'Privacy', icon: UsersRound },
];

export default function Settings() {
  const { user, updateUser, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [section, setSection] = useState('profile');
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [studentId, setStudentId] = useState(user?.studentId || '');
  const [university, setUniversity] = useState(user?.university || '');
  const [program, setProgram] = useState(user?.program || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(Boolean(user?.leaderboardOptIn));
  const [preferences, setPreferences] = useState(user?.notificationPreferences || { deadlines: true, studySessions: true, revisions: true });
  const [desktopNotifications, setDesktopNotifications] = useState(() => window.localStorage.getItem('academia-desktop-notifications') === 'enabled' && 'Notification' in window && Notification.permission === 'granted');
  const { theme, setTheme } = useTheme();
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setName(user?.name || ''); setEmail(user?.email || ''); setStudentId(user?.studentId || '');
    setUniversity(user?.university || ''); setProgram(user?.program || ''); setBio(user?.bio || ''); setAvatar(user?.avatar || '');
    setLeaderboardOptIn(Boolean(user?.leaderboardOptIn));
    setPreferences(user?.notificationPreferences || { deadlines: true, studySessions: true, revisions: true });
  }, [user]);
  const saveProfile = async (event) => {
    event.preventDefault(); setSaving(true);
    try {
      const response = await authAPI.updateProfile({ name, email, studentId, university, program, bio, avatar, leaderboardOptIn, notificationPreferences: preferences });
      updateUser(response.data.user); addToast('Profile saved.', 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Profile could not be saved.', 'error'); }
    finally { setSaving(false); }
  };

  const chooseAvatar = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) { addToast('Choose a PNG, JPEG, or WebP image up to 8 MB.', 'error'); return; }
    try {
      const bitmap = await createImageBitmap(file);
      const side = 256;
      const canvas = document.createElement('canvas');
      canvas.width = side; canvas.height = side;
      const context = canvas.getContext('2d');
      const cropSize = Math.min(bitmap.width, bitmap.height);
      context.drawImage(bitmap, (bitmap.width - cropSize) / 2, (bitmap.height - cropSize) / 2, cropSize, cropSize, 0, 0, side, side);
      bitmap.close();
      const resized = canvas.toDataURL('image/webp', 0.78);
      if (resized.length > 200000) { addToast('This image could not be reduced enough. Choose a smaller image.', 'error'); return; }
      setAvatar(resized);
      addToast('Profile photo selected. Save your profile to apply it.', 'success');
    } catch { addToast('Could not read this image. Try another photo.', 'error'); }
  };

  const toggleDesktopNotifications = async () => {
    if (desktopNotifications) {
      window.localStorage.setItem('academia-desktop-notifications', 'disabled');
      setDesktopNotifications(false);
      return;
    }
    if (!('Notification' in window)) { addToast('This browser does not support desktop notifications.', 'error'); return; }
    const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (permission !== 'granted') { addToast('Allow notifications in your browser to turn on desktop reminders.', 'warning'); return; }
    window.localStorage.setItem('academia-desktop-notifications', 'enabled');
    setDesktopNotifications(true);
    addToast('Desktop reminders are enabled while Academia AI is open.', 'success');
  };
  const savePreferences = async (nextPreferences = preferences, nextLeaderboard = leaderboardOptIn) => {
    setSaving(true);
    try {
      const response = await authAPI.updateProfile({ name, email, notificationPreferences: nextPreferences, leaderboardOptIn: nextLeaderboard });
      updateUser(response.data.user);
    } catch (err) { addToast(err.response?.data?.message || 'Preference could not be saved.', 'error'); }
    finally { setSaving(false); }
  };
  const togglePreference = (key) => {
    const next = { ...preferences, [key]: !preferences[key] };
    setPreferences(next); savePreferences(next);
  };
  const toggleLeaderboard = () => {
    const next = !leaderboardOptIn;
    if (next && (!university.trim() || !program.trim())) { addToast('Add your university and program in Profile before joining the cohort leaderboard.', 'warning'); setSection('profile'); return; }
    setLeaderboardOptIn(next); savePreferences(preferences, next);
  };
  const changePassword = async (event) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) { addToast('The new passwords do not match.', 'error'); return; }
    if (newPassword.length < 8) { addToast('Use at least 8 characters for your new password.', 'error'); return; }
    setSaving(true);
    try {
      await authAPI.changePassword({ currentPassword, newPassword });
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      logout(); navigate('/login');
      addToast('Password changed. Sign in again with your new password.', 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Password could not be changed.', 'error'); }
    finally { setSaving(false); }
  };
  const deleteAccount = async (event) => {
    event.preventDefault(); setDeleting(true);
    try {
      await authAPI.deleteAccount(deletePassword);
      logout(); navigate('/login');
    } catch (err) { addToast(err.response?.data?.message || 'Account deletion failed.', 'error'); }
    finally { setDeleting(false); }
  };
  const initials = (user?.name || 'Student').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  const signOut = () => { logout(); navigate('/login', { replace: true }); };

  return <div className="page-container max-w-5xl">
    <header className="mb-6 border-b border-border pb-5"><h1 className="text-2xl font-semibold tracking-tight text-ink">Settings</h1><p className="mt-1 text-sm text-mute">Manage your account and preferences.</p></header>
    <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="min-w-0 space-y-4">
        <div className="flex items-center gap-3 border-b border-border px-1 pb-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-[var(--background)] text-sm font-semibold text-ink">{avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : initials}</span>
          <span className="min-w-0"><span className="block truncate text-sm font-medium text-ink">{name || 'Student'}</span><span className="block truncate text-xs text-mute">{email}</span></span>
        </div>
        <nav className="overflow-hidden" aria-label="Settings sections">
          <p className="px-3 pb-2 text-xs font-medium text-mute">Account settings</p>
          <div className="space-y-0.5">{sections.map((item) => { const Icon = item.icon; return <button type="button" key={item.id} aria-current={section === item.id ? 'page' : undefined} onClick={() => setSection(item.id)} className={'flex min-h-11 w-full items-center gap-3 border-l-2 px-3 py-2 text-left transition ' + (section === item.id ? 'border-blue-700 bg-[var(--surface)] font-medium text-ink' : 'border-transparent text-mute hover:bg-[var(--surface)] hover:text-ink')}><Icon className="h-4 w-4 shrink-0" /><span className="flex-1 text-sm">{item.label}</span><ChevronRight className="h-3.5 w-3.5 opacity-40" /></button>; })}</div>
          <div className="my-3 border-t border-border" />
          <button type="button" onClick={signOut} className="flex min-h-11 w-full items-center gap-3 border-l-2 border-transparent px-3 py-2 text-left text-sm text-mute transition hover:bg-[var(--surface)] hover:text-error-dark"><LogOut className="h-4 w-4" /><span>Sign out</span></button>
        </nav>
      </aside>
      <main className="min-w-0">
        {section === 'profile' && <section className="rounded-xl border border-border bg-[var(--surface)] p-5 sm:p-6"><div className="mb-5 border-b border-border pb-4"><h2 className="text-base font-semibold text-ink">Personal information</h2><p className="mt-1 text-sm text-mute">Update your name and academic details.</p></div><div className="mb-5 flex items-center gap-3"><div className="relative"><span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-border bg-[var(--background)] text-sm font-semibold text-ink">{avatar ? <img src={avatar} alt="Profile" className="h-full w-full object-cover" /> : initials}</span><label title="Choose profile photo" className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-border bg-[var(--surface)] text-mute shadow-sm hover:text-ink"><Camera className="h-3.5 w-3.5" /><input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseAvatar} className="sr-only" aria-label="Choose a profile photo" /></label></div><div><p className="text-sm font-medium text-ink">Profile photo</p><p className="text-xs text-mute">PNG, JPG or WebP. Up to 8 MB.</p></div></div><form onSubmit={saveProfile} className="grid gap-x-4 gap-y-3 sm:grid-cols-2"><div><label htmlFor="profile-name" className="field-label">Full name</label><input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={80} className="input-field" autoComplete="name" /></div><div><label htmlFor="profile-email" className="field-label">Email address</label><input id="profile-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} className="input-field" autoComplete="email" /></div><div><label htmlFor="profile-id" className="field-label">Student ID <span className="normal-case font-normal tracking-normal text-mute">(optional)</span></label><input id="profile-id" value={studentId} onChange={(event) => setStudentId(event.target.value)} maxLength={40} className="input-field" /></div><div><label htmlFor="profile-university" className="field-label">University or college</label><input id="profile-university" value={university} onChange={(event) => setUniversity(event.target.value)} maxLength={120} className="input-field" /></div><div><label htmlFor="profile-program" className="field-label">Program / department</label><input id="profile-program" value={program} onChange={(event) => setProgram(event.target.value)} maxLength={120} className="input-field" /></div><div className="sm:col-span-2"><label htmlFor="profile-bio" className="field-label">About you <span className="normal-case font-normal tracking-normal text-mute">(optional)</span></label><textarea id="profile-bio" value={bio} onChange={(event) => setBio(event.target.value)} maxLength={500} rows={3} className="input-field resize-y" /></div><div className="sm:col-span-2 border-t border-border pt-4"><Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button></div></form></section>}

        {section === 'security' && <div className="space-y-5"><section className="rounded-xl border border-border bg-[var(--surface)] p-5 sm:p-6"><div className="mb-5 border-b border-border pb-4"><h2 className="text-base font-semibold text-ink">Sign-in and security</h2><p className="mt-1 text-sm text-mute">Change the password used to sign in to Academia AI.</p></div><form onSubmit={changePassword} className="max-w-lg space-y-4"><div><label htmlFor="current-password" className="field-label">Current password</label><input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required className="input-field" /></div><div><label htmlFor="new-password" className="field-label">New password</label><input id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={8} maxLength={128} required className="input-field" /><p className="mt-1 text-xs text-mute">At least 8 characters.</p></div><div><label htmlFor="confirm-password" className="field-label">Confirm new password</label><input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} maxLength={128} required className="input-field" /></div><div className="border-t border-border pt-4"><Button type="submit" disabled={saving || !currentPassword}>{saving ? 'Saving…' : 'Save new password'}</Button></div></form></section><section className="rounded-xl border border-error-light bg-[var(--surface)] p-5 sm:p-6"><h2 className="text-sm font-semibold text-error-dark">Delete account</h2><p className="mt-1 max-w-xl text-sm leading-5 text-mute">Permanently delete your account and its academic data. This action cannot be undone.</p><Button variant="danger" className="mt-4" onClick={() => setDeleteOpen(true)}><Trash2 className="mr-2 h-4 w-4" />Delete account</Button></section></div>}

        {section === 'notifications' && <section className="rounded-xl border border-border bg-[var(--surface)] p-5 sm:p-6"><div className="mb-5 border-b border-border pb-4"><h2 className="text-base font-semibold text-ink">Notifications</h2><p className="mt-1 text-sm text-mute">Choose which reminders you receive in the app.</p></div><div className="divide-y divide-border">{[{ id: 'deadlines', title: 'Assignments and exams', description: 'Upcoming and overdue tasks.' }, { id: 'studySessions', title: 'Study sessions', description: 'Planned sessions approaching soon.' }, { id: 'revisions', title: 'Revision topics', description: 'Topics ready for spaced review.' }].map((item) => <label key={item.id} className="flex cursor-pointer items-center justify-between gap-4 py-4"><span><span className="block text-sm font-medium text-ink">{item.title}</span><span className="mt-1 block text-xs text-mute">{item.description}</span></span><input type="checkbox" checked={Boolean(preferences[item.id])} disabled={saving} onChange={() => togglePreference(item.id)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" /></label>)}</div><div className="mt-4 border-t border-border pt-4"><label className="flex cursor-pointer items-center justify-between gap-4"><span><span className="block text-sm font-medium text-ink">Browser desktop reminders</span><span className="mt-1 block text-xs leading-5 text-mute">Show a browser alert when a reminder is due while Academia AI is open.</span></span><input type="checkbox" checked={desktopNotifications} onChange={toggleDesktopNotifications} className="h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500" /></label></div><p className="mt-3 text-xs text-mute">Email and WhatsApp alerts are not configured.</p></section>}

        {section === 'appearance' && <section className="rounded-xl border border-border bg-[var(--surface)] p-5 sm:p-6"><div className="mb-5 border-b border-border pb-4"><h2 className="text-base font-semibold text-ink">Appearance</h2><p className="mt-1 text-sm text-mute">Choose a display theme.</p></div><div className="divide-y divide-border">{[{ id: 'light', label: 'Light', icon: Sun }, { id: 'dark', label: 'Dark', icon: Moon }, { id: 'system', label: 'System', icon: Monitor }].map((item) => { const Icon = item.icon; const active = theme === item.id; return <button type="button" key={item.id} aria-pressed={active} onClick={() => setTheme(item.id)} className={'flex min-h-14 w-full items-center gap-3 py-3 text-left transition ' + (active ? 'font-medium text-forest-700' : 'text-ink hover:text-forest-700')}><Icon className="h-4 w-4" /><span className="flex-1 text-sm">{item.label}</span>{active && <Check className="h-4 w-4" />}</button>; })}</div></section>}

        {section === 'privacy' && <section className="rounded-xl border border-border bg-[var(--surface)] p-5 sm:p-6"><div className="mb-5 border-b border-border pb-4"><h2 className="text-base font-semibold text-ink">Privacy</h2><p className="mt-1 text-sm text-mute">Manage how your academic profile appears to other students.</p></div><label className="flex cursor-pointer items-start justify-between gap-4 border-b border-border py-4"><span><span className="block text-sm font-medium text-ink">Join my program leaderboard</span><span className="mt-1 block text-sm leading-5 text-mute">Share a shortened name, average quiz score and quiz count with opted-in students from your university and program. Email and study materials are not shared. A minimum group of three is required.</span></span><input type="checkbox" checked={leaderboardOptIn} disabled={saving} onChange={toggleLeaderboard} className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500" /></label><p className="mt-3 text-xs text-mute">Current cohort: {program || 'program not set'} · {university || 'university not set'}</p></section>}
      </main>
    </div>
    <Modal isOpen={deleteOpen} onClose={() => !deleting && setDeleteOpen(false)}><form onSubmit={deleteAccount} className="modal-body"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-error-light text-error-dark"><Trash2 className="h-5 w-5" /></div><h2 className="modal-title">Delete your account?</h2><p className="mb-4 text-sm leading-6 text-mute">This action permanently removes your academic data and cannot be undone.</p><label htmlFor="delete-account-password" className="field-label">Confirm with your password</label><input id="delete-account-password" type="password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} required autoComplete="current-password" className="input-field" /><div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" disabled={deleting} onClick={() => setDeleteOpen(false)}>Cancel</Button><Button type="submit" variant="danger" disabled={deleting}>{deleting ? 'Deleting…' : 'Permanently delete'}</Button></div></form></Modal>
  </div>;
}
