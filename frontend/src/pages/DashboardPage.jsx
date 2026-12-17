import { useCallback, useEffect, useState } from "react";
import { ArrowRight, CirclePlus, Clock3, Flame, ListFilter, Plus, RefreshCw, TicketCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { dashboardApi } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { EmptyState, ErrorNotice, Loading, PageHeader, PriorityBadge, StatusBadge } from "../components/Ui";

const statCards = [
  { key: "totalIssues", label: "Total issues", icon: TicketCheck, tone: "violet", caption: "In this workspace" },
  { key: "openIssues", label: "Open", icon: CirclePlus, tone: "blue", caption: "Awaiting work" },
  { key: "inProgressIssues", label: "In progress", icon: Clock3, tone: "amber", caption: "Work underway" },
  { key: "resolvedIssues", label: "Resolved", icon: TicketCheck, tone: "green", caption: "Marked complete" },
];

function formatDate(value) { return value ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value)) : "—"; }

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const result = await dashboardApi.stats(); setStats(result.stats); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const high = stats?.highPriorityIssues ?? 0;
  const critical = stats?.criticalIssues ?? 0;
  const priorityTotal = high + critical;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const today = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());

  return <div className="page-stack">
    <PageHeader eyebrow={today.toUpperCase()} title={`${greeting}${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`} description="Here's what's happening across your engineering team." action={<><Link className="button button-secondary header-action-secondary" to="/issues"><ListFilter size={16} /> All issues</Link><Link className="button button-primary" to="/issues/new"><Plus size={17} /> New issue</Link></>} />
    {error && <ErrorNotice message={error} onRetry={load} />}
    {loading && !stats ? <div className="panel loading-panel"><Loading label="Loading workspace metrics" /></div> : stats && <>
      <section className="stats-grid" aria-label="Issue summary">{statCards.map(({ key, label, icon: Icon, tone, caption }) => <article className="stat-card" key={key}><div className="stat-top"><span className={`stat-icon ${tone}`}><Icon size={18} /></span><span className="stat-source">Workspace data</span></div><div className="stat-number">{stats[key] ?? 0}</div><div className="stat-label">{label}</div><div className="stat-caption">{caption}</div></article>)}</section>
      <section className="dashboard-grid"><div className="panel priority-panel"><div className="panel-heading"><div><span className="eyebrow">ATTENTION NEEDED</span><h2>Priority overview</h2></div><span className="panel-heading-icon"><Flame size={18} /></span></div><p className="panel-description">Issues that may need a closer look.</p><div className="priority-summary"><div><span className="priority-dot critical-dot" /><div><strong>{critical}</strong><small>Critical priority</small></div></div><div><span className="priority-dot high-dot" /><div><strong>{high}</strong><small>High priority</small></div></div></div><div className="priority-bar" aria-label={`${critical} critical and ${high} high priority issues`}><span style={{ width: `${priorityTotal ? (critical / priorityTotal) * 100 : 0}%` }} /><i style={{ width: `${priorityTotal ? (high / priorityTotal) * 100 : 0}%` }} /></div><div className="priority-foot"><span>{priorityTotal} high attention {priorityTotal === 1 ? "issue" : "issues"}</span><Link to="/issues?priority=Critical">View critical <ArrowRight size={14} /></Link></div></div>
        <div className="panel status-panel"><div className="panel-heading"><div><span className="eyebrow">STATUS SNAPSHOT</span><h2>Work in motion</h2></div><Link className="subtle-link" to="/issues">View board <ArrowRight size={14} /></Link></div><div className="status-list"><div className="status-row"><span className="status-row-label"><StatusBadge status="Open" /></span><strong>{stats.openIssues ?? 0}</strong><span className="status-track"><i style={{ width: `${stats.totalIssues ? Math.min(100, (stats.openIssues / stats.totalIssues) * 100) : 0}%`, background: "#7a8da5" }} /></span></div><div className="status-row"><span className="status-row-label"><StatusBadge status="In Progress" /></span><strong>{stats.inProgressIssues ?? 0}</strong><span className="status-track"><i style={{ width: `${stats.totalIssues ? Math.min(100, (stats.inProgressIssues / stats.totalIssues) * 100) : 0}%`, background: "#e9a43b" }} /></span></div><div className="status-row"><span className="status-row-label"><StatusBadge status="Testing" /></span><strong>{stats.testingIssues ?? 0}</strong><span className="status-track"><i style={{ width: `${stats.totalIssues ? Math.min(100, (stats.testingIssues / stats.totalIssues) * 100) : 0}%`, background: "#8775dc" }} /></span></div><div className="status-row"><span className="status-row-label"><StatusBadge status="Resolved" /></span><strong>{stats.resolvedIssues ?? 0}</strong><span className="status-track"><i style={{ width: `${stats.totalIssues ? Math.min(100, (stats.resolvedIssues / stats.totalIssues) * 100) : 0}%`, background: "#36aa7b" }} /></span></div></div></div></section>
      <section className="panel recent-panel"><div className="panel-heading"><div><span className="eyebrow">LATEST ACTIVITY</span><h2>Recent issues</h2></div><Link className="subtle-link" to="/issues">See all issues <ArrowRight size={14} /></Link></div>
        {stats.recentIssues?.length ? <div className="table-wrap"><table className="issue-table recent-table"><thead><tr><th>Issue</th><th>Status</th><th>Priority</th><th>Assignee</th><th>Created</th><th /></tr></thead><tbody>{stats.recentIssues.map((issue) => <tr key={issue._id}><td><Link className="issue-title-cell" to={`/issues/${issue._id}`}><span className="issue-key">#{issue._id.slice(-5).toUpperCase()}</span><strong>{issue.title}</strong></Link></td><td><StatusBadge status={issue.status} /></td><td><PriorityBadge priority={issue.priority} /></td><td><span className="table-person">{issue.assignedTo?.name || <span className="unassigned-text">Unassigned</span>}</span></td><td className="muted-cell">{formatDate(issue.createdAt)}</td><td><Link className="row-link" to={`/issues/${issue._id}`} aria-label={`Open ${issue.title}`}><ArrowRight size={16} /></Link></td></tr>)}</tbody></table></div> : <EmptyState icon={TicketCheck} title="No issues yet" description="Create your first issue to start tracking the work." action={<Link className="button button-primary" to="/issues/new"><Plus size={16} /> Create an issue</Link>} />}
      </section>
    </>}
    {loading && stats && <div className="refresh-hint"><RefreshCw size={13} className="spin" /> Refreshing workspace data</div>}
    <footer className="page-footer"><span>DevTrack workspace</span><span>Built for teams that ship <span className="footer-heart">✦</span></span></footer>
  </div>;
}
