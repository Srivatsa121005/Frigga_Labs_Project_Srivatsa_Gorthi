import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Activity, ChevronDown, CircleHelp, ClipboardList, LayoutDashboard, LogOut, Plus, Search, UserRound } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Avatar } from "./Ui";

const navItems = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/issues", label: "Issues", icon: ClipboardList },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const page = location.pathname === "/" ? "Overview" : location.pathname.startsWith("/issues/new") ? "New issue" : "Issues";

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Activity size={19} strokeWidth={2.7} /></span><span>devtrack</span><span className="brand-beta">TEAM</span></div>
      <div className="workspace-switch"><span className="workspace-icon">D</span><span className="workspace-text"><strong>DevTrack workspace</strong><small>Shared engineering team</small></span><ChevronDown size={15} /></div>
      <div className="side-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">{navItems.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}><Icon size={18} /><span>{label}</span>{label === "Issues" && <kbd>I</kbd>}</NavLink>)}</nav>
      <div className="side-label side-label-spaced">YOUR SPACE</div>
      <NavLink to="/profile" className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}><UserRound size={18} /><span>My profile</span></NavLink>
      <div className="sidebar-bottom">
        <div className="sidebar-help"><span className="help-icon"><CircleHelp size={17} /></span><div><strong>Need a hand?</strong><small>Visit the help center</small></div><ChevronDown size={14} /></div>
        <button className="sidebar-user" onClick={handleLogout} title="Sign out"><Avatar name={user?.name} /><span className="user-copy"><strong>{user?.name || "Developer"}</strong><small>{user?.role || "Developer"}</small></span><LogOut size={16} /></button>
      </div>
    </aside>
    <div className="main-column">
      <header className="topbar"><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{page}</strong></div><div className="topbar-right"><button className="search-shortcut search-shortcut-button" onClick={() => navigate("/issues")}><Search size={13} /><span>Search issues</span><kbd>/</kbd></button><button className="topbar-avatar" onClick={() => navigate("/profile")} aria-label="Open profile"><Avatar name={user?.name} size="small" /></button></div></header>
      <main className="main-content"><Outlet /></main>
    </div>
    <button className="mobile-create" onClick={() => navigate("/issues/new")} aria-label="Create issue"><Plus size={22} /></button>
  </div>;
}
