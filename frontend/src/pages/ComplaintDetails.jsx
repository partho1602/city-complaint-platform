import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FiArrowLeft, FiEdit2, FiMapPin, FiTrash2 } from "react-icons/fi";
import api from "../api/axios";
import ConfirmModal from "../components/ConfirmModal";
import { ErrorState, LoadingState } from "../components/StateViews";
import {
  PRIORITY_OPTIONS,
  PriorityBadge,
  STATUS_OPTIONS,
  StatusBadge,
} from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { formatDateTime } from "../utils/formatDate";
import getErrorMessage from "../utils/getErrorMessage";

function InfoRow({ label, children }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-base-content/60">{label}</p>
      <div className="mt-1">{children}</div>
    </div>
  );
}

export default function ComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [adminForm, setAdminForm] = useState({
    status: "pending",
    priority: "medium",
    admin_remark: "",
  });
  const [saving, setSaving] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get(`/complaints/${id}`);
        if (cancelled) return;
        setComplaint(data);
        setAdminForm({
          status: data.status,
          priority: data.priority,
          admin_remark: data.admin_remark || "",
        });
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, "Failed to load complaint"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  const backPath = isAdmin ? "/admin/complaints" : "/dashboard";

  const handleAdminSave = async () => {
    if (adminForm.admin_remark.length > 1000) {
      toast.error("Remark must be at most 1000 characters");
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.patch(`/complaints/${id}/status`, {
        status: adminForm.status,
        priority: adminForm.priority,
        admin_remark: adminForm.admin_remark.trim() || null,
      });
      setComplaint(data);
      toast.success("Complaint updated");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update complaint"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/complaints/${id}`);
      toast.success("Complaint deleted");
      navigate(backPath, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete complaint"));
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  if (loading) {
    return <LoadingState text="Loading complaint..." />;
  }

  if (error || !complaint) {
    return (
      <div className="space-y-4">
        <Link to={backPath} className="btn btn-ghost btn-sm">
          <FiArrowLeft /> Back
        </Link>
        <div className="card bg-base-100 shadow-sm">
          <ErrorState
            message={error || "Complaint not found"}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        </div>
      </div>
    );
  }

  const isOwner = complaint.user_id === user.id;
  const isPending = complaint.status === "pending";
  const canEdit = isOwner && isPending;
  const canDelete = isAdmin || (isOwner && isPending);

  return (
    <div className="space-y-4">
      <Link to={backPath} className="btn btn-ghost btn-sm">
        <FiArrowLeft /> Back to complaints
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card bg-base-100 shadow-sm lg:col-span-2">
          <div className="card-body gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-sm text-base-content/60">
                  Complaint #{complaint.id}
                </p>
                <h1 className="text-2xl font-bold">{complaint.title}</h1>
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={complaint.status} />
                <PriorityBadge priority={complaint.priority} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InfoRow label="Category">
                <span className="badge badge-ghost">{complaint.category?.name}</span>
              </InfoRow>
              <InfoRow label="Location">
                <span className="flex items-center gap-1">
                  <FiMapPin className="h-4 w-4 text-primary" />
                  {complaint.location}
                </span>
              </InfoRow>
              <InfoRow label="Submitted on">{formatDateTime(complaint.created_at)}</InfoRow>
              <InfoRow label="Last updated">{formatDateTime(complaint.updated_at)}</InfoRow>
              {isAdmin && (
                <InfoRow label="Submitted by">
                  {complaint.owner?.full_name} ({complaint.owner?.email})
                </InfoRow>
              )}
            </div>

            <InfoRow label="Description">
              <p className="whitespace-pre-wrap">{complaint.description}</p>
            </InfoRow>

            {complaint.image_url && (
              <InfoRow label="Attached image">
                <img
                  src={complaint.image_url}
                  alt="Complaint attachment"
                  className="rounded-box max-h-80 w-auto object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </InfoRow>
            )}

            {complaint.admin_remark && (
              <div role="alert" className="alert alert-info alert-soft">
                <div>
                  <p className="font-semibold">Admin remark</p>
                  <p className="whitespace-pre-wrap">{complaint.admin_remark}</p>
                </div>
              </div>
            )}

            {(canEdit || canDelete) && (
              <div className="card-actions justify-end">
                {canEdit && (
                  <Link
                    to={`/complaints/${complaint.id}/edit`}
                    className="btn btn-outline btn-sm"
                  >
                    <FiEdit2 /> Edit
                  </Link>
                )}
                {canDelete && (
                  <button
                    type="button"
                    className="btn btn-error btn-outline btn-sm"
                    onClick={() => setConfirmOpen(true)}
                  >
                    <FiTrash2 /> Delete
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {isAdmin && (
          <div className="card bg-base-100 shadow-sm h-fit">
            <div className="card-body gap-4">
              <h2 className="card-title">Update complaint</h2>

              <div>
                <label className="label" htmlFor="admin-status">
                  <span className="label-text font-medium">Status</span>
                </label>
                <select
                  id="admin-status"
                  className="select select-bordered w-full"
                  value={adminForm.status}
                  onChange={(event) =>
                    setAdminForm((prev) => ({ ...prev, status: event.target.value }))
                  }
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="admin-priority">
                  <span className="label-text font-medium">Priority</span>
                </label>
                <select
                  id="admin-priority"
                  className="select select-bordered w-full"
                  value={adminForm.priority}
                  onChange={(event) =>
                    setAdminForm((prev) => ({ ...prev, priority: event.target.value }))
                  }
                >
                  {PRIORITY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="admin-remark">
                  <span className="label-text font-medium">Remark for the user</span>
                </label>
                <textarea
                  id="admin-remark"
                  rows={4}
                  className="textarea textarea-bordered w-full"
                  placeholder="Add a note about the progress"
                  value={adminForm.admin_remark}
                  onChange={(event) =>
                    setAdminForm((prev) => ({
                      ...prev,
                      admin_remark: event.target.value,
                    }))
                  }
                ></textarea>
                <p className="text-xs text-base-content/60 text-right mt-1">
                  {adminForm.admin_remark.length}/1000
                </p>
              </div>

              <button
                type="button"
                className="btn btn-primary w-full"
                onClick={handleAdminSave}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className="loading loading-spinner loading-sm"></span>
                    Saving...
                  </>
                ) : (
                  "Save changes"
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Delete complaint?"
        message="This complaint will be permanently deleted. This cannot be undone."
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}