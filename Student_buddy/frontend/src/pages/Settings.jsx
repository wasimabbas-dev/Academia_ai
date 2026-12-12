import { useEffect, useState } from 'react';
import { Bell, Check, LockKeyhole, Moon, Monitor, Sun, Trash2, UserRound, UsersRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Modal, useToast } from '../components/ui';
import { authAPI } from '../api/auth';
import { useAuth } from '../hooks/useAuth';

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
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(Boolean(user?.leaderboardOptIn));
  const [preferences, setPreferences] = useState(user?.notificationPreferences || { deadlines: true, studySessions: true, revisions: true });
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setName(user?.name || ''); setEmail(user?.email || ''); setStudentId(user?.studentId || '');
    setUniversity(user?.university || ''); setProgram(user?.program || ''); setBio(user?.bio || '');
    setLeaderboardOptIn(Boolean(user?.leaderboardOptIn));
    setPreferences(user?.notificationPreferences || { deadlines: true, studySessions: true, revisions: true });
  }, [user]);
  useEffect(() => {
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.classList.toggle('dark', dark);
    };
    apply(); localStorage.setItem('theme', theme);
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  const saveProfile = async (event) => {
    event.preventDefault(); setSaving(true);
    try {
      const response = await authAPI.updateProfile({ name, email, studentId, university, program, bio, leaderboardOptIn, notificationPreferences: preferences });
      updateUser(response.data.user); addToast('Profile saved.', 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Profile could not be saved.', 'error'); }
    finally { setSaving(false); }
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

  return <div className="page-container max-w-6xl">
    <header className="mb-6"><p className="text-xs font-medium uppercase tracking-[0.12em] text-mute">Workspace preferences</p><h1 className="page-title mt-1">Settings</h1><p className="page-description">Manage your profile, account security, reminders, appearance and privacy.</p></header>
    <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav className="h-fit rounded-2xl border border-border bg-white p-2" aria-label="Settings sections">{sections.map((item) => { const Icon = item.icon; return <button type="button" key={item.id} aria-current={section === item.id ? 'page' : undefined} onClick={() => setSection(item.id)} className={'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ' + (section === item.id ? 'bg-forest-50 font-medium text-forest-700' : 'text-mute hover:bg-slate-50 hover:text-ink')}><Icon className="h-4 w-4" />{item.label}</button>; })}</nav>
      <main className="min-w-0 space-y-5">
        {section === 'profile' && <section className="card !p-5 sm:!p-6"><div className="mb-5 flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-50 text-sm font-semibold text-forest-700">{initials}</span><div><h2 className="text-base font-semibold text-ink">Personal information</h2><p className="text-xs text-mute">This information is visible only to you unless you opt in to the cohort leaderboard.</p></div></div><form onSubmit={saveProfile} className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="profile-name" className="field-label">Full name</label><input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={80} className="input-field" autoComplete="name" /></div><div><label htmlFor="profile-email" className="field-label">Email address</label><input id="profile-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} className="input-field" autoComplete="email" /></div><div><label htmlFor="profile-id" className="field-label">Student ID (optional)</label><input id="profile-id" value={studentId} onChange={(event) => setStudentId(event.target.value)} maxLength={40} className="input-field" /></div><div><label htmlFor="profile-university" className="field-label">University or college</label><input id="profile-university" value={university} onChange={(event) => setUniversity(event.target.value)} maxLength={120} className="input-field" /></div><div><label htmlFor="profile-program" className="field-label">Program / department</label><input id="profile-program" value={program} onChange={(event) => setProgram(event.target.value)} maxLength={120} className="input-field" /></div><div className="sm:col-span-2"><label htmlFor="profile-bio" className="field-label">About you (optional)</label><textarea id="profile-bio" value={bio} onChange={(event) => setBio(event.target.value)} maxLength={500} rows={3} className="input-field resize-y" /></div><div className="sm:col-span-2"><Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</Button></div></form></section>}

        {section === 'security' && <section className="card !p-5 sm:!p-6"><div className="mb-5"><h2 className="text-base font-semibold text-ink">Change password</h2><p className="mt-1 text-xs text-mute">Use at least 8 characters. You’ll be asked to sign in again after changing it.</p></div><form onSubmit={changePassword} className="max-w-lg space-y-4"><div><label htmlFor="current-password" className="field-label">Current password</label><input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required className="input-field" /></div><div><label htmlFor="new-password" className="field-label">New password</label><input id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={8} maxLength={128} required className="input-field" /></div><div><label htmlFor="confirm-password" className="field-label">Confirm new password</label><input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} maxLength={128} required className="input-field" /></div><Button type="submit" disabled={saving || !currentPassword}>{saving ? 'Updating…' : 'Update password'}</Button></form><div className="mt-8 border-t border-border pt-6"><h3 className="text-sm font-semibold text-error-dark">Delete account</h3><p className="mt-1 max-w-xl text-xs leading-5 text-mute">Permanently remove your account and associated courses, tasks, materials, quizzes, plans and history. You’ll need your password to confirm.</p><Button variant="danger" className="mt-4" onClick={() => setDeleteOpen(true)}><Trash2 className="mr-2 h-4 w-4" />Delete account</Button></div></section>}

        {section === 'notifications' && <section className="card !p-5 sm:!p-6"><div className="mb-5"><h2 className="text-base font-semibold text-ink">In-app reminders</h2><p className="mt-1 text-xs text-mute">Choose which reminders appear in your notification center and header.</p></div><div className="divide-y divide-border">{[{ id: 'deadlines', title: 'Assignments and exams', description: 'Upcoming and overdue tasks.' }, { id: 'studySessions', title: 'Study sessions', description: 'Planned sessions approaching soon.' }, { id: 'revisions', title: 'Revision topics', description: 'Topics ready for spaced review.' }].map((item) => <label key={item.id} className="flex cursor-pointer items-center justify-between gap-4 py-4"><span><span className="block text-sm font-medium text-ink">{item.title}</span><span className="mt-1 block text-xs text-mute">{item.description}</span></span><input type="checkbox" checked={Boolean(preferences[item.id])} disabled={saving} onChange={() => togglePreference(item.id)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" /></label>)}</div><p className="mt-3 text-[11px] text-mute">These are in-app notifications; email and WhatsApp alerts are not configured.</p></section>}

        {section === 'appearance' && <section className="card !p-5 sm:!p-6"><div className="mb-5"><h2 className="text-base font-semibold text-ink">Appearance</h2><p className="mt-1 text-xs text-mute">Choose light, dark, or follow your device’s display setting.</p></div><div className="grid gap-3 sm:grid-cols-3">{[{ id: 'light', label: 'Light', icon: Sun }, { id: 'dark', label: 'Dark', icon: Moon }, { id: 'system', label: 'System', icon: Monitor }].map((item) => { const Icon = item.icon; const active = theme === item.id; return <button type="button" key={item.id} aria-pressed={active} onClick={() => setTheme(item.id)} className={'flex items-center gap-3 rounded-xl border p-4 text-left transition ' + (active ? 'border-forest-500 bg-forest-50 text-forest-700' : 'border-border text-mute hover:bg-slate-50')}><Icon className="h-5 w-5" /><span className="text-sm font-medium">{item.label}</span>{active && <Check className="ml-auto h-4 w-4" />}</button>; })}</div></section>}

        {section === 'privacy' && <section className="card !p-5 sm:!p-6"><div className="mb-5"><h2 className="text-base font-semibold text-ink">Privacy and participation</h2><p className="mt-1 text-xs text-mute">Your course documents and Ask AI history stay private to your account.</p></div><label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border p-4"><span><span className="block text-sm font-medium text-ink">Join my program leaderboard</span><span className="mt-1 block text-xs leading-5 text-mute">Share a shortened name, average quiz score and quiz count with opted-in students from your university and program. Email and study materials are not shared. A minimum group of three is required.</span></span><input type="checkbox" checked={leaderboardOptIn} disabled={saving} onChange={toggleLeaderboard} className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" /></label><p className="mt-3 text-xs text-mute">Current cohort: {program || 'program not set'} · {university || 'university not set'}</p></section>}
      </main>
    </div>
    <Modal isOpen={deleteOpen} onClose={() => !deleting && setDeleteOpen(false)}><form onSubmit={deleteAccount} className="modal-body"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-error-light text-error-dark"><Trash2 className="h-5 w-5" /></div><h2 className="modal-title">Delete your account?</h2><p className="mb-4 text-sm leading-6 text-mute">This action permanently removes your academic data and cannot be undone.</p><label htmlFor="delete-account-password" className="field-label">Confirm with your password</label><input id="delete-account-password" type="password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} required autoComplete="current-password" className="input-field" /><div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" disabled={deleting} onClick={() => setDeleteOpen(false)}>Cancel</Button><Button type="submit" variant="danger" disabled={deleting}>{deleting ? 'Deleting…' : 'Permanently delete'}</Button></div></form></Modal>
  </div>;
}
