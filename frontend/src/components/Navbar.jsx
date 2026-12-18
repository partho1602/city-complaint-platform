import { Link, NavLink, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiAlertTriangle, FiLogOut, FiMenu, FiUser } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

function closeDropdown() {
  if (document.activeElement) {
    document.activeElement.blur();
  }
}

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const links = [{ to: "/", label: "Home", end: true }];

  if (isAuthenticated && !isAdmin) {
    links.push({ to: "/dashboard", label: "Dashboard" });
    links.push({ to: "/complaints/new", label: "New Complaint" });
  }

  if (isAuthenticated && isAdmin) {
    links.push({ to: "/admin", label: "Admin Dashboard", end: true });
    links.push({ to: "/admin/complaints", label: "All Complaints" });
    links.push({ to: "/admin/categories", label: "Categories" });
  }

  const handleLogout = () => {
    closeDropdown();
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const renderLinks = () =>
    links.map((link) => (
      <li key={link.to}>
        <NavLink
          to={link.to}
          end={link.end}
          onClick={closeDropdown}
          className={({ isActive }) => (isActive ? "menu-active" : "")}
        >
          {link.label}
        </NavLink>
      </li>
    ));

  return (
    <header className="navbar bg-base-100 shadow-sm sticky top-0 z-40 px-4">
      <div className="navbar-start">
        <div className="dropdown lg:hidden">
          <button
            type="button"
            tabIndex={0}
            className="btn btn-ghost btn-square"
            aria-label="Open menu"
          >
            <FiMenu className="h-5 w-5" />
          </button>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content bg-base-100 rounded-box z-50 mt-3 w-56 p-2 shadow"
          >
            {renderLinks()}
          </ul>
        </div>

        <Link to="/" className="btn btn-ghost text-lg font-bold text-primary">
          <FiAlertTriangle className="h-5 w-5" />
          <span className="hidden sm:inline">City Complaint</span>
        </Link>
      </div>

      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal gap-1 px-1">{renderLinks()}</ul>
      </div>

      <div className="navbar-end gap-2">
        {isAuthenticated ? (
          <div className="dropdown dropdown-end">
            <button
              type="button"
              tabIndex={0}
              className="btn btn-ghost btn-circle avatar placeholder"
              aria-label="Open profile menu"
            >
              <div className="bg-primary text-primary-content w-10 rounded-full flex items-center justify-center">
                <FiUser className="h-5 w-5" />
              </div>
            </button>
            <div
              tabIndex={0}
              className="dropdown-content bg-base-100 rounded-box z-50 mt-3 w-64 p-4 shadow"
            >
              <p className="font-semibold truncate">{user?.full_name}</p>
              <p className="text-sm text-base-content/70 truncate">{user?.email}</p>
              <span
                className={`badge mt-2 ${isAdmin ? "badge-secondary" : "badge-info"}`}
              >
                {isAdmin ? "Admin" : "User"}
              </span>
              <div className="divider my-2"></div>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-error btn-outline btn-sm w-full"
              >
                <FiLogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost btn-sm sm:btn-md">
              Login
            </Link>
            <Link to="/signup" className="btn btn-primary btn-sm sm:btn-md">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </header>
  );
}