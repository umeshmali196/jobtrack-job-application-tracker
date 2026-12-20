import { Briefcase, BarChart3, CheckCircle2, ShieldCheck } from "lucide-react";

const FEATURES = [
  { icon: Briefcase, text: "Track every application in one place" },
  { icon: BarChart3, text: "See your progress with live analytics" },
  { icon: ShieldCheck, text: "Secure, private to your account" },
];

// Split-screen layout shared by Login and Register
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <div className="auth-brand">
          <div className="brand-logo"><Briefcase size={22} /></div>
          <span>JobTrack</span>
        </div>

        <div className="auth-aside-body">
          <h2>Land your next role, one application at a time.</h2>
          <p>Organise applications, follow every stage of the hiring pipeline and never miss a follow-up.</p>
          <ul>
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text}>
                <span className="feature-icon"><Icon size={16} /></span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="auth-aside-foot">
          <CheckCircle2 size={16} /> Built for students and job seekers
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <div className="brand-logo"><Briefcase size={20} /></div>
            <span>JobTrack</span>
          </div>
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
      </main>
    </div>
  );
}