import { Link } from "react-router-dom";
import { FiAlertTriangle } from "react-icons/fi";

export default function Footer() {
  return (
    <footer className="footer footer-horizontal footer-center bg-base-100 text-base-content p-8 border-t border-base-300">
      <aside>
        <div className="flex items-center gap-2 text-primary font-bold text-lg">
          <FiAlertTriangle className="h-5 w-5" />
          City Complaint Platform
        </div>
        <p className="text-sm text-base-content/70 max-w-md">
          Report city problems, track their progress, and help make your
          neighborhood better.
        </p>
      </aside>
      <nav className="flex gap-4 text-sm">
        <Link to="/" className="link link-hover">
          Home
        </Link>
        <Link to="/login" className="link link-hover">
          Login
        </Link>
        <Link to="/signup" className="link link-hover">
          Sign Up
        </Link>
      </nav>
      <aside>
        <p className="text-xs text-base-content/60">
          Copyright {new Date().getFullYear()} City Complaint Platform. All
          rights reserved.
        </p>
      </aside>
    </footer>
  );
}