import { Link, NavLink, Outlet } from "react-router-dom";
import { ArrowUpRight, AudioLines, Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { to: "/", label: "Overview", end: true },
  { to: "/studio", label: "Studio" },
  { to: "/about", label: "About" },
  { to: "/technology", label: "Technology" },
  { to: "/docs", label: "Docs" },
];

export function Shell() {
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="nav-wrap">
          <Link className="brand" to="/" aria-label="SignBridge home" onClick={() => setOpen(false)}>
            <span className="brand-mark"><AudioLines size={18} strokeWidth={2.3} /></span>
            <span>signbridge</span>
          </Link>
          <nav className={open ? "nav-links nav-open" : "nav-links"} aria-label="Main navigation">
            {links.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}>{label}</NavLink>
            ))}
          </nav>
          <Link className="nav-cta" to="/studio">Open studio <ArrowUpRight size={15} /></Link>
          <button className="mobile-menu" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="site-footer">
        <div className="footer-top">
          <div><Link className="brand" to="/"><span className="brand-mark"><AudioLines size={18} /></span><span>signbridge</span></Link><p>Making communication more accessible, one letter at a time.</p></div>
          <span className="footer-note">An open, early-stage accessibility project.<br />Alphabet recognition is not full ASL translation.</span>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} SignBridge</span><span>Built with care. Designed for clarity.</span></div>
      </footer>
    </div>
  );
}
