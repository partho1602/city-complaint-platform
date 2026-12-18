import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiEye, FiEyeOff, FiLock, FiMail, FiUser } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import getErrorMessage from "../utils/getErrorMessage";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
  const errors = {};

  if (!values.full_name.trim()) {
    errors.full_name = "Full name is required";
  } else if (values.full_name.trim().length < 2) {
    errors.full_name = "Full name must be at least 2 characters";
  } else if (values.full_name.trim().length > 100) {
    errors.full_name = "Full name must be at most 100 characters";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address";
  }

  if (!values.password) {
    errors.password = "Password is required";
  } else if (values.password.length < 6) {
    errors.password = "Password must be at least 6 characters";
  } else if (values.password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  }

  if (!values.confirm_password) {
    errors.confirm_password = "Please confirm your password";
  } else if (values.confirm_password !== values.password) {
    errors.confirm_password = "Passwords do not match";
  }

  return errors;
}

export default function Signup() {
  const { signup, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
  });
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
      await signup({
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      toast.success("Account created successfully. Please log in.");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "Signup failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center py-8">
      <div className="card bg-base-100 shadow-xl w-full max-w-md">
        <form className="card-body gap-4" onSubmit={handleSubmit} noValidate>
          <div className="text-center">
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="text-sm text-base-content/70">
              Sign up to start reporting city issues
            </p>
          </div>

          <div className="form-control">
            <label className="label" htmlFor="full_name">
              <span className="label-text font-medium">Full name</span>
            </label>
            <label
              className={`input input-bordered flex items-center gap-2 w-full ${
                errors.full_name ? "input-error" : ""
              }`}
            >
              <FiUser className="h-4 w-4 opacity-60" />
              <input
                id="full_name"
                name="full_name"
                type="text"
                className="grow"
                placeholder="Your full name"
                value={values.full_name}
                onChange={handleChange}
                autoComplete="name"
              />
            </label>
            {errors.full_name && (
              <p className="text-error text-sm mt-1">{errors.full_name}</p>
            )}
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
                placeholder="At least 6 characters"
                value={values.password}
                onChange={handleChange}
                autoComplete="new-password"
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
          </div>

          <div className="form-control">
            <label className="label" htmlFor="confirm_password">
              <span className="label-text font-medium">Confirm password</span>
            </label>
            <label
              className={`input input-bordered flex items-center gap-2 w-full ${
                errors.confirm_password ? "input-error" : ""
              }`}
            >
              <FiLock className="h-4 w-4 opacity-60" />
              <input
                id="confirm_password"
                name="confirm_password"
                type={showPassword ? "text" : "password"}
                className="grow"
                placeholder="Re-enter your password"
                value={values.confirm_password}
                onChange={handleChange}
                autoComplete="new-password"
              />
            </label>
            {errors.confirm_password && (
              <p className="text-error text-sm mt-1">{errors.confirm_password}</p>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="loading loading-spinner loading-sm"></span>
                Creating account...
              </>
            ) : (
              "Sign Up"
            )}
          </button>

          <p className="text-center text-sm">
            Already have an account?{" "}
            <Link to="/login" className="link link-primary font-medium">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}