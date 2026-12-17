import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, ChevronDown, CircleAlert, Save } from "lucide-react";
import { issueApi } from "../api/client";
import { ErrorNotice, Loading, PageHeader } from "../components/Ui";

const categories = ["Bug", "Feature", "Improvement"];
const priorities = ["Low", "Medium", "High", "Critical"];
const statuses = ["Open", "In Progress", "Testing", "Resolved"];
const blank = { title: "", description: "", category: "Bug", priority: "Medium", status: "Open" };

export default function IssueFormPage({ mode }) {
  const editing = mode === "edit";
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [loadingIssue, setLoadingIssue] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editing) return;
    issueApi.get(id).then(({ issue }) => setForm({ title: issue.title, description: issue.description, category: issue.category, priority: issue.priority, status: issue.status }))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoadingIssue(false));
  }, [editing, id]);

  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }

  async function submit(event) {
    event.preventDefault(); setError(""); setSaving(true);
    const fields = new FormData(event.currentTarget);
    const payload = {
      title: String(fields.get("title") || ""),
      description: String(fields.get("description") || ""),
      category: String(fields.get("category") || ""),
      priority: String(fields.get("priority") || ""),
      ...(editing ? { status: String(fields.get("status") || "") } : {}),
    };
    try {
      const result = editing ? await issueApi.update(id, payload) : await issueApi.create(payload);
      navigate(`/issues/${editing ? id : result.issue._id}`, { replace: true });
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }

  if (loadingIssue) return <div className="page-stack"><PageHeader title="Edit issue" /><div className="panel loading-panel"><Loading label="Loading issue" /></div></div>;

  return <div className="page-stack form-page">
    <PageHeader eyebrow={editing ? "ISSUES / EDIT" : "ISSUES / NEW"} title={editing ? "Edit issue" : "Create an issue"} description={editing ? "Update the details and keep your team in sync." : "Capture the work clearly so your team can move it forward."} action={<Link className="button button-quiet" to={editing ? `/issues/${id}` : "/issues"}><ArrowLeft size={15} /> Cancel</Link>} />
    {error && <ErrorNotice message={error} />}
    <form className="panel issue-form" onSubmit={submit}>
      <div className="form-section-heading"><span className="form-section-number">01</span><div><h2>Issue details</h2><p>Give this work a clear, specific description.</p></div></div>
      <div className="form-fields"><label className="form-label">Title <span className="required-mark">*</span><input autoFocus name="title" value={form.title} onChange={change} placeholder="e.g. Fix token refresh on expired session" maxLength={160} required /><small>Be concise and specific. Up to 160 characters.</small></label>
        <label className="form-label">Description <span className="required-mark">*</span><textarea name="description" value={form.description} onChange={change} placeholder="What needs to happen? Include any helpful context or steps to reproduce…" rows={7} maxLength={10000} required /><small>{form.description.length} / 10,000 characters</small></label>
        <div className="form-split"><label className="form-label">Category <span className="required-mark">*</span><span className="select-wrap"><select name="category" value={form.category} onChange={change} required>{categories.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} /></span></label><label className="form-label">Priority<span className="select-wrap"><select name="priority" value={form.priority} onChange={change}>{priorities.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} /></span></label></div>
        {editing && <label className="form-label">Status<span className="select-wrap"><select name="status" value={form.status} onChange={change}>{statuses.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} /></span></label>}
      </div>
      <div className="form-callout"><CircleAlert size={17} /><span>{editing ? "Changes are saved to the shared workspace as soon as you submit." : "Your issue will be visible to everyone in the workspace."}</span></div>
      <div className="form-actions"><Link to={editing ? `/issues/${id}` : "/issues"} className="button button-secondary">Cancel</Link><button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : editing ? <><Save size={16} /> Save changes</> : <><Check size={16} /> Create issue</>}</button></div>
    </form>
  </div>;
}
