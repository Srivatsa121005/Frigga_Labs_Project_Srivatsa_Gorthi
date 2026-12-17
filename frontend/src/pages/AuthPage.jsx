import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Activity, ArrowRight, Check, CircleHelp, Eye, EyeOff, ShieldCheck, Sparkles } from "lucide-react";
import { authApi } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { ErrorNotice } from "../components/Ui";

export default function AuthPage({ mode }) {
  const registering = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function update(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = registering ? await authApi.register(form) : await authApi.login({ email: form.email, password: form.password });
      signIn(result);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return <div className="auth-page">
    <aside className="auth-showcase">
      <div className="auth-brand"><span className="brand-mark"><Activity size={20} strokeWidth={2.7} /></span><span>devtrack</span></div>
      <div className="showcase-content"><span className="showcase-kicker"><Sparkles size={14} /> ENGINEERING, IN SYNC</span><h1>Ship great work.<br /><em>Keep the signal.</em></h1><p>A calmer place to track the work behind your best software.</p><div className="showcase-graphic" aria-hidden="true"><div className="graphic-orbit graphic-orbit-outer" /><div className="graphic-orbit graphic-orbit-inner" /><span className="graphic-center"><Activity size={25} /></span><span className="graphic-node graphic-node-one"><Check size={13} /></span><span className="graphic-node graphic-node-two"><ArrowRight size={13} /></span><span className="graphic-node graphic-node-three"><ShieldCheck size={13} /></span><span className="graphic-caption">A clearer view of your team's work</span></div><div className="showcase-points"><span><Check size={14} /> One clear view of every issue</span><span><Check size={14} /> Less status chasing, more shipping</span></div></div>
      <div className="showcase-footer"><span>© {new Date().getFullYear()} DevTrack</span><span><ShieldCheck size={14} /> Built for focused teams</span></div>
    </aside>
    <main className="auth-main"><Link to="/login" className="mobile-auth-brand"><span className="brand-mark"><Activity size={18} /></span>devtrack</Link><div className="auth-form-wrap"><span className="auth-step">{registering ? "GET STARTED" : "WELCOME BACK"}</span><h2>{registering ? "Create your account" : "Sign in to DevTrack"}</h2><p className="auth-subtitle">{registering ? "Start bringing clarity to your team's work." : "Enter your details to access your workspace."}</p>
      {error && <ErrorNotice message={error} />}
      <form className="auth-form" onSubmit={submit}>
        {registering && <label>Full name<input name="name" type="text" value={form.name} onChange={update} placeholder="e.g. Alex Morgan" autoComplete="name" required maxLength={60} /></label>}
        <label>Email address<input name="email" type="email" value={form.email} onChange={update} placeholder="you@company.com" autoComplete="email" required /></label>
        <div className="auth-password-group"><label htmlFor="auth-password">Password</label><span className="password-field"><input id="auth-password" name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={update} placeholder={registering ? "At least 8 characters" : "Enter your password"} autoComplete={registering ? "new-password" : "current-password"} required minLength={registering ? 8 : undefined} /><button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></div>
        {!registering && <div className="form-inline"><span>Secure access to your workspace</span><ShieldCheck size={14} /></div>}
        <button className="button button-primary auth-submit" type="submit" disabled={loading}>{loading ? "Please wait…" : registering ? "Create account" : "Sign in"}{!loading && <ArrowRight size={16} />}</button>
      </form>
      <div className="auth-switch">{registering ? "Already have an account?" : "New to DevTrack?"} <Link to={registering ? "/login" : "/register"}>{registering ? "Sign in" : "Create an account"}</Link></div>
      <div className="auth-security"><ShieldCheck size={15} /> Your data stays private to your workspace <CircleHelp size={14} /></div>
    </div><div className="auth-copyright">A little more focus, every day. <span>↗</span></div></main>
  </div>;
}
