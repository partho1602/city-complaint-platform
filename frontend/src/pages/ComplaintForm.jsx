import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import { PRIORITY_OPTIONS } from "../components/StatusBadge";
import { ErrorState, LoadingState } from "../components/StateViews";
import { useAuth } from "../context/AuthContext";
import getErrorMessage from "../utils/getErrorMessage";

const EMPTY_VALUES = {
  title: "",
  category_id: "",
  priority: "medium",
  location: "",
  description: "",
  image_url: "",
};

function validate(values) {
  const errors = {};
  const title = values.title.trim();
  const description = values.description.trim();
  const location = values.location.trim();
  const imageUrl = values.image_url.trim();

  if (!title) {
    errors.title = "Title is required";
  } else if (title.length < 5) {
    errors.title = "Title must be at least 5 characters";
  } else if (title.length > 150) {
    errors.title = "Title must be at most 150 characters";
  }

  if (!values.category_id) {
    errors.category_id = "Please select a category";
  }

  if (!location) {
    errors.location = "Location is required";
  } else if (location.length < 3) {
    errors.location = "Location must be at least 3 characters";
  } else if (location.length > 255) {
    errors.location = "Location must be at most 255 characters";
  }

  if (!description) {
    errors.description = "Description is required";
  } else if (description.length < 10) {
    errors.description = "Description must be at least 10 characters";
  } else if (description.length > 2000) {
    errors.description = "Description must be at most 2000 characters";
  }

  if (imageUrl) {
    if (!/^https?:\/\/\S+$/i.test(imageUrl)) {
      errors.image_url = "Image link must start with http:// or https://";
    } else if (imageUrl.length > 500) {
      errors.image_url = "Image link must be at most 500 characters";
    }
  }

  return errors;
}

export default function ComplaintForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError("");
      try {
        const categoryResponse = await api.get("/categories");
        if (cancelled) return;
        setCategories(categoryResponse.data);

        if (isEdit) {
          const { data: complaint } = await api.get(`/complaints/${id}`);
          if (cancelled) return;

          if (complaint.user_id !== user.id || complaint.status !== "pending") {
            toast.error("Only your own pending complaints can be edited");
            navigate("/dashboard", { replace: true });
            return;
          }

          setValues({
            title: complaint.title,
            category_id: String(complaint.category_id),
            priority: complaint.priority,
            location: complaint.location,
            description: complaint.description,
            image_url: complaint.image_url || "",
          });
        } else {
          setValues(EMPTY_VALUES);
        }
      } catch (err) {
        if (!cancelled) setLoadError(getErrorMessage(err, "Failed to load form data"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, navigate, user.id, reloadKey]);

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
      toast.error("Please fix the highlighted fields");
      return;
    }

    const payload = {
      title: values.title.trim(),
      category_id: Number(values.category_id),
      priority: values.priority,
      location: values.location.trim(),
      description: values.description.trim(),
      image_url: values.image_url.trim() || null,
    };

    setSubmitting(true);
    try {
      if (isEdit) {
        await api.put(`/complaints/${id}`, payload);
        toast.success("Complaint updated successfully");
        navigate(`/complaints/${id}`, { replace: true });
      } else {
        const { data } = await api.post("/complaints", payload);
        toast.success("Complaint submitted successfully");
        navigate(`/complaints/${data.id}`, { replace: true });
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save complaint"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState text="Loading form..." />;
  }

  if (loadError) {
    return (
      <ErrorState
        message={loadError}
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    );
  }

  const inputClass = (name) =>
    `input input-bordered w-full ${errors[name] ? "input-error" : ""}`;

  return (
    <div className="flex justify-center">
      <div className="card bg-base-100 shadow-xl w-full max-w-2xl">
        <form className="card-body gap-4" onSubmit={handleSubmit} noValidate>
          <div>
            <h1 className="text-2xl font-bold">
              {isEdit ? "Edit complaint" : "Submit a new complaint"}
            </h1>
            <p className="text-sm text-base-content/70">
              {isEdit
                ? "Update the details of your pending complaint."
                : "Describe the problem so it can be reviewed quickly."}
            </p>
          </div>

          <div>
            <label className="label" htmlFor="title">
              <span className="label-text font-medium">Title</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              className={inputClass("title")}
              placeholder="Short summary of the problem"
              value={values.title}
              onChange={handleChange}
            />
            {errors.title && <p className="text-error text-sm mt-1">{errors.title}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="category_id">
                <span className="label-text font-medium">Category</span>
              </label>
              <select
                id="category_id"
                name="category_id"
                className={`select select-bordered w-full ${
                  errors.category_id ? "select-error" : ""
                }`}
                value={values.category_id}
                onChange={handleChange}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.category_id && (
                <p className="text-error text-sm mt-1">{errors.category_id}</p>
              )}
            </div>

            <div>
              <label className="label" htmlFor="priority">
                <span className="label-text font-medium">Priority</span>
              </label>
              <select
                id="priority"
                name="priority"
                className="select select-bordered w-full"
                value={values.priority}
                onChange={handleChange}
              >
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="location">
              <span className="label-text font-medium">Location</span>
            </label>
            <input
              id="location"
              name="location"
              type="text"
              className={inputClass("location")}
              placeholder="Area, road or landmark"
              value={values.location}
              onChange={handleChange}
            />
            {errors.location && (
              <p className="text-error text-sm mt-1">{errors.location}</p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="description">
              <span className="label-text font-medium">Description</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              className={`textarea textarea-bordered w-full ${
                errors.description ? "textarea-error" : ""
              }`}
              placeholder="Explain the problem in detail"
              value={values.description}
              onChange={handleChange}
            ></textarea>
            <div className="flex justify-between mt-1">
              {errors.description ? (
                <p className="text-error text-sm">{errors.description}</p>
              ) : (
                <span></span>
              )}
              <span className="text-xs text-base-content/60">
                {values.description.length}/2000
              </span>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="image_url">
              <span className="label-text font-medium">Image link (optional)</span>
            </label>
            <input
              id="image_url"
              name="image_url"
              type="url"
              className={inputClass("image_url")}
              placeholder="https://example.com/photo.jpg"
              value={values.image_url}
              onChange={handleChange}
            />
            {errors.image_url && (
              <p className="text-error text-sm mt-1">{errors.image_url}</p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Link
              to={isEdit ? `/complaints/${id}` : "/dashboard"}
              className="btn btn-ghost"
            >
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Saving...
                </>
              ) : isEdit ? (
                "Save changes"
              ) : (
                "Submit complaint"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}