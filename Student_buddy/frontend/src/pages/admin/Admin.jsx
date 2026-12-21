import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Search, ShieldCheck, Users, FileText, ClipboardList } from 'lucide-react';
import { Button, Spinner, useToast } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { adminAPI } from '../../api/admin';

export default function Admin() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [issues, setIssues] = useState([]);
  const [logs, setLogs] = useState([]);
  const [logsPage, setLogsPage] = useState(1);
  const [logsPages, setLogsPages] = useState(1);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('users');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [working, setWorking] = useState('');
  const { addToast } = useToast();
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const result = await Promise.all([adminAPI.overview(), adminAPI.users(), adminAPI.issues('all')]);
      setOverview(result[0].data); setUsers(result[1].data || []); setIssues(result[2].data || []);
    } catch (err) { setError(err.response?.data?.message || 'Admin workspace could not be loaded.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { if (user?.role === 'admin') load(); else setLoading(false); }, [user?.role, load]);
  const search = async (event) => {
    event.preventDefault(); setWorking('search');
    try { const response = await adminAPI.users(query); setUsers(response.data || []); }
    catch (err) { addToast(err.response?.data?.message || 'Search failed.', 'error'); }
    finally { setWorking(''); }
  };
  const changeStatus = async (account) => {
    const status = account.status === 'active' ? 'suspended' : 'active';
    setWorking(account._id);
    try {
      const response = await adminAPI.setUserStatus(account._id, status);
      setUsers((items) => items.map((item) => item._id === account._id ? { ...item, status: response.data.status } : item));
      addToast('Account status updated.', 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Could not update account.', 'error'); }
    finally { setWorking(''); }
  };
  const changeIssue = async (issue, status) => {
    setWorking(issue._id);
    try {
      const response = await adminAPI.updateIssue(issue._id, { status, resolution: status === 'resolved' ? 'Reviewed by the Academia AI support team.' : issue.resolution || '' });
      setIssues((items) => items.map((item) => item._id === issue._id ? response.data : item));
      addToast('Support report updated.', 'success');
    } catch (err) { addToast(err.response?.data?.message || 'Could not update report.', 'error'); }
    finally { setWorking(''); }
  };
  const loadLogs = async (page = 1) => {
    setWorking('logs');
    try {
      const response = await adminAPI.logs(page);
      setLogs(response.data.items || []);
      setLogsPage(response.data.page || page);
      setLogsPages(Math.max(1, response.data.pages || 1));
    } catch (err) { addToast(err.response?.data?.message || 'Could not load audit logs.', 'error'); }
    finally { setWorking(''); }
  };
  if (user?.role !== 'admin') return <div className="page-container max-w-2xl"><section className="card text-center"><ShieldCheck className="mx-auto h-9 w-9 text-mute" /><h1 className="mt-4 text-lg font-semibold text-ink">Administrator access required</h1><p className="mt-2 text-sm text-mute">Your account does not have permission to open this workspace.</p></section></div>;
  return <div className="page-container max-w-6xl">
    <header className="page-header"><div><p className="text-xs font-medium uppercase tracking-[0.12em] text-mute">Restricted workspace</p><h1 className="page-title mt-1">Administration</h1><p className="page-description">Manage account access and review student support reports.</p></div><Button variant="secondary" onClick={load}>Refresh</Button></header>
    {loading ? <div className="flex min-h-72 items-center justify-center"><Spinner size="h-8 w-8" /></div> : error ? <section role="alert" className="rounded-xl border border-error-light bg-error-light/50 p-4 text-sm text-error-text">{error}<Button className="ml-3" variant="secondary" onClick={load}>Retry</Button></section> : <>
      <section className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[['Accounts', overview?.users, Users], ['Active users', overview?.activeUsers, ShieldCheck], ['Materials', overview?.materials, FileText], ['Open reports', overview?.openIssues, AlertCircle]].map(([label, value, Icon]) => <div key={label} className="card !p-4"><div className="flex items-center justify-between"><p className="text-xs text-mute">{label}</p><Icon className="h-4 w-4 text-forest-700" /></div><p className="mt-2 text-2xl font-semibold text-ink">{value ?? 0}</p></div>)}</section>
      <div className="mb-4 flex flex-wrap gap-1 rounded-xl border border-border bg-white p-1"><button type="button" onClick={() => setTab('users')} className={'rounded-lg px-3 py-2 text-xs font-medium ' + (tab === 'users' ? 'bg-forest-700 text-white' : 'text-mute')}>Student accounts</button><button type="button" onClick={() => setTab('issues')} className={'rounded-lg px-3 py-2 text-xs font-medium ' + (tab === 'issues' ? 'bg-forest-700 text-white' : 'text-mute')}>Support reports ({issues.filter((issue) => issue.status !== 'resolved').length})</button><button type="button" onClick={() => { setTab('logs'); loadLogs(1); }} className={'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium ' + (tab === 'logs' ? 'bg-forest-700 text-white' : 'text-mute')}><ClipboardList className="h-3.5 w-3.5" />Logs</button></div>
      {tab === 'users' ? <section className="overflow-hidden rounded-2xl border border-border bg-white"><form onSubmit={search} className="flex gap-2 border-b border-border p-4"><label className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} maxLength={80} placeholder="Search by name or email" className="input-field !py-2.5 !pl-10" /></label><Button type="submit" disabled={working === 'search'}>Search</Button></form><div className="divide-y divide-border">{users.map((account) => <div key={account._id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{account.name}</p><p className="truncate text-xs text-mute">{account.email} · {account.program || 'Program not set'} · {account.role}</p></div><span className={'w-fit rounded-full px-2.5 py-1 text-[10px] font-medium ' + (account.status === 'active' ? 'bg-success-light text-success-text' : 'bg-error-light text-error-text')}>{account.status}</span><Button variant={account.status === 'active' ? 'secondary' : 'primary'} disabled={working === account._id || account._id === (user.id || user._id)} onClick={() => changeStatus(account)}>{account.status === 'active' ? 'Suspend' : 'Reactivate'}</Button></div>)}{!users.length && <p className="p-8 text-center text-sm text-mute">No accounts match that search.</p>}</div></section>
        : tab === 'issues' ? <section className="space-y-3">{issues.length ? issues.map((issue) => <article key={issue._id} className="card !p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-start"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-semibold text-ink">{issue.subject}</h2><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] capitalize text-slate-600">{issue.status}</span><span className="text-[10px] text-mute">{issue.category}</span></div><p className="mt-1 text-xs text-mute">From {issue.user?.name || 'Deleted account'} · {issue.user?.email || 'No email'}</p><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-ink">{issue.message}</p></div><div className="flex shrink-0 gap-2">{issue.status === 'open' && <Button variant="secondary" disabled={working === issue._id} onClick={() => changeIssue(issue, 'in-progress')}>In progress</Button>}{issue.status !== 'resolved' && <Button disabled={working === issue._id} onClick={() => changeIssue(issue, 'resolved')}>Resolve</Button>}</div></div></article>) : <div className="card text-center text-sm text-mute">No support reports yet.</div>}</section>
        : <section className="overflow-hidden rounded-2xl border border-border bg-white"><div className="border-b border-border p-4"><h2 className="text-sm font-semibold text-ink">Change history</h2><p className="mt-1 text-xs text-mute">Successful account and workspace changes only. Passwords, message content and tokens are never stored here.</p></div>{working === 'logs' ? <div className="flex min-h-40 items-center justify-center"><Spinner /></div> : logs.length ? <div className="divide-y divide-border">{logs.map((entry) => <article key={entry._id} className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="break-all text-sm font-medium text-ink">{entry.action}</p><p className="text-xs text-mute">{entry.actorId ? `Account ${entry.actorId.slice(-6)}` : 'Unauthenticated'} · HTTP {entry.statusCode}</p></div><time className="shrink-0 text-xs text-mute" dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleString()}</time></article>)}</div> : <p className="p-8 text-center text-sm text-mute">No changes have been logged yet.</p>}<div className="flex items-center justify-between gap-3 border-t border-border p-3"><span className="text-xs text-mute">Page {logsPage} of {logsPages}</span><div className="flex gap-2"><Button variant="secondary" disabled={logsPage <= 1 || working === 'logs'} onClick={() => loadLogs(logsPage - 1)}>Previous</Button><Button variant="secondary" disabled={logsPage >= logsPages || working === 'logs'} onClick={() => loadLogs(logsPage + 1)}>Next</Button></div></div></section>}
    </>}
  </div>;
}
