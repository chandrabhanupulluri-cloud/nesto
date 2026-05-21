import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import logo from "../../../assets/nesto-EN_Primary.png";
import "./Layout.css";

type Props = { children: ReactNode };

export function Layout({ children }: Props) {
  const missingKey = !import.meta.env.VITE_NESTO_CANDIDAT?.trim();

  return (
    <div className="layout">
      <header className="header">
        <Link to="/" className="brand">
          <img src={logo} alt="" className="brand-logo" width={120} height={32} />
          <span className="brand-tagline">Mortgages</span>
        </Link>
        <nav className="nav" aria-label="Main">
          <NavLink to="/" className="nav-link" end>
            Rates
          </NavLink>
          <NavLink to="/applications" className="nav-link">
            My applications
          </NavLink>
        </nav>
      </header>
      {missingKey ? (
        <p className="config-warning" role="status">
          Add <code>VITE_NESTO_CANDIDAT</code> to your <code>.env</code> so API
          requests include your name.
        </p>
      ) : null}
      <main className="main">{children}</main>
      <footer className="footer">
        <span>nesto challenge</span>
      </footer>
    </div>
  );
}
