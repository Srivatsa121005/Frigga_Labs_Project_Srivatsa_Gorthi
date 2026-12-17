import { useNavigate } from "react-router-dom";
import { Activity, CalendarDays, LogOut, Mail, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Avatar, PageHeader } from "../components/Ui";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  function signOut() { logout(); navigate("/login", { replace: true }); }

  return <div className="page-stack"><PageHeader eyebrow="YOUR SPACE" title="My profile" description="Your account details and workspace access." />
    <section className="panel profile-card"><div className="profile-banner"><span className="profile-banner-mark"><Activity size={20} /></span><span>DEVTRACK WORKSPACE</span></div><div className="profile-main"><div className="profile-avatar"><Avatar name={user?.name} size="large" /></div><div className="profile-heading"><h2>{user?.name}</h2><p>{user?.role || "Developer"} account</p></div><span className="profile-active"><i /> Active</span></div><div className="profile-details"><div><span className="profile-detail-icon"><Mail size={16} /></span><div><small>Email address</small><strong>{user?.email}</strong></div></div><div><span className="profile-detail-icon"><ShieldCheck size={16} /></span><div><small>Workspace role</small><strong>{user?.role || "Developer"}</strong></div></div><div><span className="profile-detail-icon"><CalendarDays size={16} /></span><div><small>Member since</small><strong>{user?.createdAt ? new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric" }).format(new Date(user.createdAt)) : "—"}</strong></div></div><div><span className="profile-detail-icon"><UserRound size={16} /></span><div><small>Account type</small><strong>Team member</strong></div></div></div><div className="profile-actions"><div><strong>Sign out of DevTrack</strong><small>Your local session will be cleared from this device.</small></div><button className="button button-danger-quiet" onClick={signOut}><LogOut size={15} /> Sign out</button></div></section>
  </div>;
}
