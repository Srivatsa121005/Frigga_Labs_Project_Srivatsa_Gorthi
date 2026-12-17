import { AlertCircle, LoaderCircle } from "lucide-react";

export function Loading({ label = "Loading" }) {
  return <div className="loading-state" role="status"><LoaderCircle className="spin" size={19} /><span>{label}</span></div>;
}

export function ErrorNotice({ message, onRetry }) {
  return <div className="notice notice-error" role="alert"><AlertCircle size={18} /><span>{message}</span>{onRetry && <button className="text-button" onClick={onRetry}>Try again</button>}</div>;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return <div className="empty-state">{Icon && <span className="empty-icon"><Icon size={23} /></span>}<h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function StatusBadge({ status }) {
  const classes = { "Open": "status-open", "In Progress": "status-progress", "Testing": "status-testing", "Resolved": "status-resolved" };
  return <span className={`badge ${classes[status] || ""}`}><i />{status}</span>;
}

export function PriorityBadge({ priority }) {
  const classes = { Low: "priority-low", Medium: "priority-medium", High: "priority-high", Critical: "priority-critical" };
  return <span className={`priority-label ${classes[priority] || ""}`}><i />{priority}</span>;
}

export function Avatar({ name = "Developer", size = "normal" }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return <span className={`avatar avatar-${size}`} aria-label={name}>{initials || "D"}</span>;
}

export function PageHeader({ eyebrow, title, description, action }) {
  return <div className="page-header"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <div className="page-header-action">{action}</div>}</div>;
}
