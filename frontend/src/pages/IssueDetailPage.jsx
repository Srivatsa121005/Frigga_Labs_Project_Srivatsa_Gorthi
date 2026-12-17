import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Check, ChevronDown, Clock3, Edit3, MessageSquare, Send, Trash2, UserRound } from "lucide-react";
import { issueApi, usersApi } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Avatar, ErrorNotice, Loading, PageHeader, PriorityBadge, StatusBadge } from "../components/Ui";

const stamp = (value) => value ? new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric" }).format(new Date(value)) : "—";
const time = (value) => value ? new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(value)) : "";

export default function IssueDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [issue, setIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [users, setUsers] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingComment, setSavingComment] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [issueData, commentData, userData] = await Promise.all([issueApi.get(id), issueApi.comments(id), usersApi.list()]);
      setIssue(issueData.issue); setComments(commentData.comments); setUsers(userData.users);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function assign(event) {
    const assignedTo = event.target.value || null;
    setAssigning(true); setError("");
    try { const result = await issueApi.assign(id, assignedTo); setIssue(result.issue); }
    catch (requestError) { setError(requestError.message); }
    finally { setAssigning(false); }
  }

  async function addComment(event) {
    event.preventDefault(); if (!commentText.trim()) return;
    setSavingComment(true); setError("");
    try { const result = await issueApi.addComment(id, commentText.trim()); setComments((current) => [...current, result.comment]); setCommentText(""); }
    catch (requestError) { setError(requestError.message); }
    finally { setSavingComment(false); }
  }

  async function removeIssue() {
    if (!window.confirm("Delete this issue and its comments? This action cannot be undone.")) return;
    try { await issueApi.remove(id); navigate("/issues", { replace: true }); }
    catch (requestError) { setError(requestError.message); }
  }

  if (loading) return <div className="page-stack"><PageHeader title="Issue details" /><div className="panel loading-panel"><Loading label="Loading issue" /></div></div>;
  if (error && !issue) return <div className="page-stack"><Link to="/issues" className="back-link"><ArrowLeft size={15} /> All issues</Link><ErrorNotice message={error} onRetry={load} /></div>;
  if (!issue) return null;

  return <div className="page-stack detail-page">
    <div className="detail-breadcrumb"><Link to="/issues"><ArrowLeft size={15} /> Issues</Link><span>/</span><span>#{id.slice(-5).toUpperCase()}</span></div>
    {error && <ErrorNotice message={error} />}
    <div className="detail-heading"><div><div className="detail-kicker"><span className="issue-key">#{id.slice(-5).toUpperCase()}</span><span className={`category-mark category-${issue.category?.toLowerCase()}`}>{issue.category}</span></div><h1>{issue.title}</h1></div><div className="detail-actions"><Link className="button button-secondary" to={`/issues/${id}/edit`}><Edit3 size={15} /> Edit</Link><button className="button button-danger-quiet" onClick={removeIssue}><Trash2 size={15} /> Delete</button></div></div>
    <div className="detail-layout"><div className="detail-main"><section className="panel detail-description"><div className="detail-section-heading"><h2>Description</h2><span className="detail-updated"><Clock3 size={13} /> Updated {stamp(issue.updatedAt)}</span></div><div className="description-copy">{issue.description.split("\n").map((line, index) => <p key={index}>{line || <br />}</p>)}</div></section>
        <section className="panel comments-panel"><div className="detail-section-heading"><div className="comment-title"><MessageSquare size={17} /><h2>Comments</h2><span className="count-pill">{comments.length}</span></div><span className="detail-updated">Team discussion</span></div>
          {comments.length ? <div className="comment-list">{comments.map((comment) => <article className="comment-item" key={comment._id}><Avatar name={comment.author?.name || "Developer"} /><div className="comment-body"><div className="comment-meta"><strong>{comment.author?.name || "Developer"}</strong><span>{stamp(comment.createdAt)} · {time(comment.createdAt)}</span></div><p>{comment.text}</p></div></article>)}</div> : <div className="comments-empty"><MessageSquare size={18} /><span>No comments yet. Start the conversation.</span></div>}
          <form className="comment-form" onSubmit={addComment}><Avatar name={user?.name} /><div className="comment-input-wrap"><label className="sr-only" htmlFor="comment-input">Write a comment</label><textarea id="comment-input" value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Share an update or ask a question…" rows={2} maxLength={5000} required /><div className="comment-form-footer"><span>Be kind and keep it constructive.</span><button className="button button-primary button-small" disabled={savingComment || !commentText.trim()}>{savingComment ? "Sending…" : "Send comment"}<Send size={14} /></button></div></div></form>
        </section>
      </div><aside className="detail-sidebar"><section className="panel properties-panel"><div className="panel-heading"><h2>Properties</h2></div><div className="property-row"><span>Status</span><label className="inline-select"><span className="sr-only">Change status</span><select value={issue.status} onChange={async (event) => { try { const result = await issueApi.update(id, { status: event.target.value }); setIssue(result.issue); } catch (requestError) { setError(requestError.message); } }}><option>Open</option><option>In Progress</option><option>Testing</option><option>Resolved</option></select><ChevronDown size={13} /></label></div><div className="property-row"><span>Priority</span><label className="inline-select"><span className="sr-only">Change priority</span><select value={issue.priority} onChange={async (event) => { try { const result = await issueApi.update(id, { priority: event.target.value }); setIssue(result.issue); } catch (requestError) { setError(requestError.message); } }}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select><ChevronDown size={13} /></label></div><div className="property-row"><span>Assignee</span><label className={`inline-select ${assigning ? "disabled" : ""}`}><span className="sr-only">Assign issue</span><select value={issue.assignedTo?._id || ""} onChange={assign} disabled={assigning}><option value="">Unassigned</option>{users.map((person) => <option key={person._id} value={person._id}>{person.name} · {person.email}</option>)}</select><ChevronDown size={13} /></label></div><div className="property-divider" /><div className="detail-meta-row"><CalendarDays size={15} /><span>Created</span><strong>{stamp(issue.createdAt)}</strong></div><div className="detail-meta-row"><UserRound size={15} /><span>Reported by</span><strong>{issue.createdBy?.name || "Developer"}</strong></div><div className="detail-meta-row"><Check size={15} /><span>Last updated</span><strong>{stamp(issue.updatedAt)}</strong></div></section>
        <div className="detail-help"><span className="help-bulb">✳</span><div><strong>Keep the team in the loop</strong><p>Leave a comment when you make progress so everyone stays aligned.</p></div></div>
      </aside></div>
  </div>;
}
