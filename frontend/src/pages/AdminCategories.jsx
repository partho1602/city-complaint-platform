import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import api from "../api/axios";
import ConfirmModal from "../components/ConfirmModal";
import { EmptyState, ErrorState, LoadingState } from "../components/StateViews";
import { formatDate } from "../utils/formatDate";
import getErrorMessage from "../utils/getErrorMessage";

const EMPTY_FORM = { name: "", description: "" };

function validate(form) {
  const errors = {};
  const name = form.name.trim();

  if (!name) {
    errors.name = "Name is required";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters";
  } else if (name.length > 100) {
    errors.name = "Name must be at most 100 characters";
  }

  if (form.description.length > 255) {
    errors.description = "Description must be at most 255 characters";
  }

  return errors;
}

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/categories");
        if (!cancelled) setCategories(data);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, "Failed to load categories"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description || "",
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) setModalOpen(false);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validate(form);
    setFormErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
    };

    setSaving(true);
    try {
      if (editing) {
        await api.put(`/categories/${editing.id}`, payload);
        toast.success("Category updated");
      } else {
        await api.post("/categories", payload);
        toast.success("Category created");
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save category"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/categories/${toDelete.id}`);
      toast.success("Category deleted");
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete category"));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const renderContent = () => {
    if (loading) {
      return <LoadingState text="Loading categories..." />;
    }

    if (error) {
      return <ErrorState message={error} onRetry={reload} />;
    }

    if (categories.length === 0) {
      return (
        <EmptyState
          title="No categories yet"
          message="Create the first category so users can file complaints."
          action={
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
              Add category
            </button>
          }
        />
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Created</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="hover:bg-base-200/50">
                <td className="font-mono text-sm">#{category.id}</td>
                <td className="font-medium">{category.name}</td>
                <td className="max-w-xs text-base-content/70">
                  {category.description || "-"}
                </td>
                <td className="whitespace-nowrap">{formatDate(category.created_at)}</td>
                <td>
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm btn-square"
                      title="Edit"
                      aria-label="Edit category"
                      onClick={() => openEdit(category)}
                    >
                      <FiEdit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm btn-square text-error"
                      title="Delete"
                      aria-label="Delete category"
                      onClick={() => setToDelete(category)}
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Categories</h1>
          <p className="text-base-content/70">
            Manage the complaint categories users can choose from.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <FiPlus className="h-4 w-4" />
          Add category
        </button>
      </div>

      <div className="card bg-base-100 shadow-sm">{renderContent()}</div>

      {modalOpen && (
        <div className="modal modal-open" role="dialog" aria-modal="true">
          <div className="modal-box">
            <h3 className="text-lg font-bold">
              {editing ? "Edit category" : "Add category"}
            </h3>

            <form className="mt-4 space-y-4" onSubmit={handleSubmit} noValidate>
              <div>
                <label className="label" htmlFor="category-name">
                  <span className="label-text font-medium">Name</span>
                </label>
                <input
                  id="category-name"
                  name="name"
                  type="text"
                  className={`input input-bordered w-full ${
                    formErrors.name ? "input-error" : ""
                  }`}
                  placeholder="e.g. Road Damage"
                  value={form.name}
                  onChange={handleChange}
                  autoFocus
                />
                {formErrors.name && (
                  <p className="text-error text-sm mt-1">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label className="label" htmlFor="category-description">
                  <span className="label-text font-medium">Description (optional)</span>
                </label>
                <textarea
                  id="category-description"
                  name="description"
                  rows={3}
                  className={`textarea textarea-bordered w-full ${
                    formErrors.description ? "textarea-error" : ""
                  }`}
                  placeholder="What kind of problems belong here?"
                  value={form.description}
                  onChange={handleChange}
                ></textarea>
                {formErrors.description && (
                  <p className="text-error text-sm mt-1">{formErrors.description}</p>
                )}
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? (
                    <>
                      <span className="loading loading-spinner loading-sm"></span>
                      Saving...
                    </>
                  ) : editing ? (
                    "Save changes"
                  ) : (
                    "Create"
                  )}
                </button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={closeModal}></div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete category?"
        message={
          toDelete
            ? `"${toDelete.name}" will be permanently deleted. Categories that have complaints cannot be deleted.`
            : ""
        }
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}