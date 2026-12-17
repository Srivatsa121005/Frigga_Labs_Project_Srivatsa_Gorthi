import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, ListFilter, Plus, Search, SlidersHorizontal, TicketCheck, X } from "lucide-react";
import { issueApi, usersApi } from "../api/client";
import { EmptyState, ErrorNotice, Loading, PageHeader, PriorityBadge, StatusBadge } from "../components/Ui";

const statuses = ["Open", "In Progress", "Testing", "Resolved"];
const priorities = ["Low", "Medium", "High", "Critical"];
const categories = ["Bug", "Feature", "Improvement"];
const limit = 10;
const filtersFromSearch = (params) => ({ q: params.get("q") || "", status: params.get("status") || "", priority: params.get("priority") || "", category: params.get("category") || "", assignedTo: params.get("assignedTo") || "" });

export default function IssuesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => filtersFromSearch(searchParams));
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const [result, setResult] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { setFilters(filtersFromSearch(searchParams)); setPage(Number(searchParams.get("page")) || 1); }, [searchParams]);
  useEffect(() => { usersApi.list().then((data) => setUsers(data.users)).catch(() => setUsers([])); }, []);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const params = { page, limit };
      for (const [key, value] of Object.entries(filters)) if (value) params[key] = value;
      setResult(await issueApi.list(params));
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, [filters, page]);

  useEffect(() => { const timeout = window.setTimeout(load, 250); return () => window.clearTimeout(timeout); }, [load]);

  function updateFilter(key, value) {
    const next = { ...filters, [key]: value };
    setFilters(next); setPage(1);
    const params = {};
    for (const [name, entry] of Object.entries(next)) if (entry) params[name] = entry;
    setSearchParams(params, { replace: true });
  }

  function clearFilters() { setFilters({ q: "", status: "", priority: "", category: "", assignedTo: "" }); setPage(1); setSearchParams({}, { replace: true }); }

  const total = result?.pagination?.total ?? 0;
  const pages = result?.pagination?.pages ?? 0;
  const shown = result?.issues?.length ?? 0;
  const activeCount = [filters.status, filters.priority, filters.category, filters.assignedTo].filter(Boolean).length;

  return <div className="page-stack">
    <PageHeader eyebrow="WORKSPACE / ISSUES" title="Issue board" description="Search, triage, and keep every piece of work moving." action={<Link className="button button-primary" to="/issues/new"><Plus size={17} /> New issue</Link>} />
    {error && <ErrorNotice message={error} onRetry={load} />}
      <section className="panel issues-panel"><div className="issue-toolbar"><div className="issue-search"><Search size={17} /><input aria-label="Search issues" value={filters.q} onChange={(event) => updateFilter("q", event.target.value)} placeholder="Search by title…" />{filters.q && <button onClick={() => updateFilter("q", "")} aria-label="Clear search"><X size={15} /></button>}<kbd>⌘ K</kbd></div><div className="filter-controls"><label className="filter-select"><span className="sr-only">Filter by status</span><select value={filters.status} onChange={(event) => updateFilter("status", event.target.value)}><option value="">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select></label><label className="filter-select"><span className="sr-only">Filter by priority</span><select value={filters.priority} onChange={(event) => updateFilter("priority", event.target.value)}><option value="">All priorities</option>{priorities.map((item) => <option key={item}>{item}</option>)}</select></label><label className="filter-select filter-category"><span className="sr-only">Filter by category</span><select value={filters.category} onChange={(event) => updateFilter("category", event.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="filter-select filter-assignee"><span className="sr-only">Filter by assignee</span><select value={filters.assignedTo} onChange={(event) => updateFilter("assignedTo", event.target.value)}><option value="">All assignees</option>{users.map((person) => <option key={person._id} value={person._id}>{person.name}</option>)}</select></label><span className="filter-indicator"><SlidersHorizontal size={15} />{activeCount ? <b>{activeCount}</b> : null}</span></div></div>
      <div className="list-meta"><span>{loading ? "Loading issues…" : <><strong>{total}</strong> {total === 1 ? "issue" : "issues"}{filters.q && <> matching <strong>“{filters.q}”</strong></>}</>}</span>{activeCount > 0 && <button className="text-button clear-filters" onClick={clearFilters}>Clear filters <X size={13} /></button>}</div>
      {loading && !result ? <div className="list-loading"><Loading label="Loading issues" /></div> : result?.issues?.length ? <><div className="table-wrap"><table className="issue-table"><thead><tr><th>Issue</th><th>Category</th><th>Status</th><th>Priority</th><th>Assignee</th><th>Created</th><th /></tr></thead><tbody>{result.issues.map((issue) => <tr key={issue._id}><td><Link className="issue-title-cell" to={`/issues/${issue._id}`}><span className="issue-key">#{issue._id.slice(-5).toUpperCase()}</span><strong>{issue.title}</strong></Link></td><td><span className={`category-mark category-${issue.category?.toLowerCase()}`}>{issue.category}</span></td><td><StatusBadge status={issue.status} /></td><td><PriorityBadge priority={issue.priority} /></td><td><span className="table-person">{issue.assignedTo?.name || <span className="unassigned-text">Unassigned</span>}</span></td><td className="muted-cell">{issue.createdAt ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(issue.createdAt)) : "—"}</td><td><Link className="row-link" to={`/issues/${issue._id}`} aria-label={`Open ${issue.title}`}><ChevronRight size={17} /></Link></td></tr>)}</tbody></table></div>
        <div className="pagination"><span>Showing <strong>{(page - 1) * limit + 1}–{(page - 1) * limit + shown}</strong> of <strong>{total}</strong></span><div className="pagination-controls"><button className="page-button" onClick={() => { setPage((value) => Math.max(1, value - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }} disabled={page <= 1 || loading} aria-label="Previous page"><ChevronLeft size={16} /></button><span>Page <strong>{page}</strong> of <strong>{Math.max(1, pages)}</strong></span><button className="page-button" onClick={() => { setPage((value) => Math.min(pages, value + 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }} disabled={page >= pages || loading} aria-label="Next page"><ChevronRight size={16} /></button></div></div></> : <EmptyState icon={filters.q || activeCount ? ListFilter : TicketCheck} title={filters.q || activeCount ? "No matching issues" : "Nothing on the board yet"} description={filters.q || activeCount ? "Try a different search or remove some filters." : "Create an issue to give your team a clear next step."} action={filters.q || activeCount ? <button className="button button-secondary" onClick={clearFilters}>Clear filters</button> : <Link className="button button-primary" to="/issues/new"><Plus size={16} /> Create an issue</Link>} />}
    </section>
    <footer className="page-footer"><span>{loading ? "Syncing with your workspace" : "Up to date with your workspace"}</span><span>Issues are shared across your team</span></footer>
  </div>;
}
