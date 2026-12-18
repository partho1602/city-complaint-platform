import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiEye, FiEyeOff, FiLock, FiMail } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import getErrorMessage from "../utils/getErrorMessage";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
  const errors = {};

  if (!values.email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address";
  }

  if (!values.password) {
    errors.password = "Password is required";
  } else if (values.password.length < 6) {
    errors.password = "Password must be at least 6 characters";
  }

  return errors;
}

export default function Login() {
  const { login, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? "/admin" : "/dashboard"} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(values.email.trim(), values.password);
      toast.success(`Welcome back, ${loggedInUser.full_name}`);

      const fallback = loggedInUser.role === "admin" ? "/admin" : "/dashboard";
      const target = location.state?.from?.pathname || fallback;
      navigate(target, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "Login failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center py-8">
      <div className="card bg-base-100 shadow-xl w-full max-w-md">
        <form className="card-body gap-4" onSubmit={handleSubmit} noValidate>
          <div className="text-center">
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="text-sm text-base-content/70">
              Log in to report and track city issues
            </p>
          </div>

          <div className="form-control">
            <label className="label" htmlFor="email">
              <span className="label-text font-medium">Email</span>
            </label>
            <label
              className={`input input-bordered flex items-center gap-2 w-full ${
                errors.email ? "input-error" : ""
              }`}
            >
              <FiMail className="h-4 w-4 opacity-60" />
              <input
                id="email"
                name="email"
                type="email"
                className="grow"
                placeholder="you@example.com"
                value={values.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </label>
            {errors.email && (
              <p className="text-error text-sm mt-1">{errors.email}</p>
            )}
          </div>

          <div className="form-control">
            <label className="label" htmlFor="password">
              <span className="label-text font-medium">Password</span>
            </label>
            <label
              className={`input input-bordered flex items-center gap-2 w-full ${
                errors.password ? "input-error" : ""
              }`}
            >
              <FiLock className="h-4 w-4 opacity-60" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                className="grow"
                placeholder="Enter your password"
                value={values.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="opacity-60 hover:opacity-100"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <FiEyeOff className="h-4 w-4" />
                ) : (
                  <FiEye className="h-4 w-4" />
                )}
              </button>
            </label>
            {errors.password && (
              <p className="text-error text-sm mt-1">{errors.password}</p>
            )}
            <div className="mt-2 text-right">
              <Link to="/forgot-password" className="link link-primary text-sm">
                Forgot password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="loading loading-spinner loading-sm"></span>
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>

          <p className="text-center text-sm">
            Do not have an account?{" "}
            <Link to="/signup" className="link link-primary font-medium">
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}