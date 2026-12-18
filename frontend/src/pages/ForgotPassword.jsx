import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiKey, FiLock, FiMail } from "react-icons/fi";
import api from "../api/axios";
import getErrorMessage from "../utils/getErrorMessage";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState("request");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleRequest = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = "Email is required";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/forgot-password", {
        email: email.trim(),
      });

      if (data.reset_token) {
        setToken(data.reset_token);
        setStep("reset");
        toast.success("Reset token generated. Set your new password.");
      } else {
        toast("If this email is registered, a reset token has been generated.");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not start password reset"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!token.trim()) {
      nextErrors.token = "Reset token is required";
    }
    if (!newPassword) {
      nextErrors.newPassword = "New password is required";
    } else if (newPassword.length < 6) {
      nextErrors.newPassword = "Password must be at least 6 characters";
    } else if (newPassword.length > 72) {
      nextErrors.newPassword = "Password must be at most 72 characters";
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password";
    } else if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/auth/reset-password", {
        token: token.trim(),
        new_password: newPassword,
      });
      toast.success("Password reset successfully. Please log in.");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not reset password"));
    } finally {
      setSubmitting(false);
    }
  };

  const clearError = (name) => {
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  return (
    <div className="flex justify-center py-8">
      <div className="card bg-base-100 shadow-xl w-full max-w-md">
        {step === "request" ? (
          <form className="card-body gap-4" onSubmit={handleRequest} noValidate>
            <div className="text-center">
              <h1 className="text-2xl font-bold">Forgot password?</h1>
              <p className="text-sm text-base-content/70">
                Enter your account email to get a reset token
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
                  type="email"
                  className="grow"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    clearError("email");
                  }}
                  autoComplete="email"
                />
              </label>
              {errors.email && (
                <p className="text-error text-sm mt-1">{errors.email}</p>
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
                  Please wait...
                </>
              ) : (
                "Get reset token"
              )}
            </button>

            <p className="text-center text-sm">
              Remembered it?{" "}
              <Link to="/login" className="link link-primary font-medium">
                Back to login
              </Link>
            </p>
          </form>
        ) : (
          <form className="card-body gap-4" onSubmit={handleReset} noValidate>
            <div className="text-center">
              <h1 className="text-2xl font-bold">Set a new password</h1>
              <p className="text-sm text-base-content/70">
                Choose a new password for {email}
              </p>
            </div>

            <div role="alert" className="alert alert-info alert-soft text-sm">
              <span>
                Demo mode: no email service is connected, so the reset token is
                filled in for you below.
              </span>
            </div>

            <div className="form-control">
              <label className="label" htmlFor="token">
                <span className="label-text font-medium">Reset token</span>
              </label>
              <label
                className={`input input-bordered flex items-center gap-2 w-full ${
                  errors.token ? "input-error" : ""
                }`}
              >
                <FiKey className="h-4 w-4 opacity-60" />
                <input
                  id="token"
                  type="text"
                  className="grow"
                  value={token}
                  onChange={(event) => {
                    setToken(event.target.value);
                    clearError("token");
                  }}
                />
              </label>
              {errors.token && (
                <p className="text-error text-sm mt-1">{errors.token}</p>
              )}
            </div>

            <div className="form-control">
              <label className="label" htmlFor="newPassword">
                <span className="label-text font-medium">New password</span>
              </label>
              <label
                className={`input input-bordered flex items-center gap-2 w-full ${
                  errors.newPassword ? "input-error" : ""
                }`}
              >
                <FiLock className="h-4 w-4 opacity-60" />
                <input
                  id="newPassword"
                  type="password"
                  className="grow"
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(event) => {
                    setNewPassword(event.target.value);
                    clearError("newPassword");
                  }}
                  autoComplete="new-password"
                />
              </label>
              {errors.newPassword && (
                <p className="text-error text-sm mt-1">{errors.newPassword}</p>
              )}
            </div>

            <div className="form-control">
              <label className="label" htmlFor="confirmPassword">
                <span className="label-text font-medium">Confirm password</span>
              </label>
              <label
                className={`input input-bordered flex items-center gap-2 w-full ${
                  errors.confirmPassword ? "input-error" : ""
                }`}
              >
                <FiLock className="h-4 w-4 opacity-60" />
                <input
                  id="confirmPassword"
                  type="password"
                  className="grow"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    clearError("confirmPassword");
                  }}
                  autoComplete="new-password"
                />
              </label>
              {errors.confirmPassword && (
                <p className="text-error text-sm mt-1">
                  {errors.confirmPassword}
                </p>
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
                  Resetting...
                </>
              ) : (
                "Reset password"
              )}
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setStep("request");
                setErrors({});
              }}
            >
              Use a different email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}