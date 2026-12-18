import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiEdit2, FiEye, FiSearch, FiTrash2, FiX } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import getErrorMessage from "../utils/getErrorMessage";
import { formatDate } from "../utils/formatDate";
import ConfirmModal from "./ConfirmModal";
import Pagination from "./Pagination";
import { EmptyState, ErrorState, LoadingState } from "./StateViews";
import {
  PRIORITY_OPTIONS,
  PriorityBadge,
  STATUS_OPTIONS,
  StatusBadge,
} from "./StatusBadge";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title_asc", label: "Title A-Z" },
  { value: "title_desc", label: "Title Z-A" },
  { value: "priority_high", label: "Priority: high to low" },
  { value: "priority_low", label: "Priority: low to high" },
];

const INITIAL_FILTERS = {
  category_id: "",
  status: "",
  priority: "",
  date_from: "",
  date_to: "",
  sort: "newest",
  page: 1,
  page_size: 10,
};

const INITIAL_DATA = {
  items: [],
  total: 0,
  page: 1,
  page_size: 10,
  total_pages: 0,
};

export default function ComplaintsExplorer({ onChanged = null }) {
  const { isAdmin } = useAuth();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState(INITIAL_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setSearch(searchInput.trim());
      setFilters((prev) => (prev.page === 1 ? prev : { ...prev, page: 1 }));
    }, 400);
    return () => clearTimeout(timerId);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/categories")
      .then((response) => {
        if (!cancelled) setCategories(response.data);
      })
      .catch(() => {
        if (!cancelled) toast.error("Could not load categories");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const params = {
          sort: filters.sort,
          page: filters.page,
          page_size: filters.page_size,
        };
        if (search) params.search = search;
        if (filters.category_id) params.category_id = filters.category_id;
        if (filters.status) params.status = filters.status;
        if (filters.priority) params.priority = filters.priority;
        if (filters.date_from) params.date_from = filters.date_from;
        if (filters.date_to) params.date_to = filters.date_to;

        const response = await api.get("/complaints", { params });
        if (!cancelled) setData(response.data);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, "Failed to load complaints"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [filters, search, reloadKey]);

  const updateFilter = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value, page: 1 }));
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setFilters(INITIAL_FILTERS);
  };

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(filters.category_id) ||
    Boolean(filters.status) ||
    Boolean(filters.priority) ||
    Boolean(filters.date_from) ||
    Boolean(filters.date_to);

  const canEdit = (complaint) => !isAdmin && complaint.status === "pending";
  const canDelete = (complaint) => isAdmin || complaint.status === "pending";

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/complaints/${toDelete.id}`);
      toast.success("Complaint deleted");
      setToDelete(null);

      if (data.items.length === 1 && filters.page > 1) {
        setFilters((prev) => ({ ...prev, page: prev.page - 1 }));
      } else {
        setReloadKey((key) => key + 1);
      }
      if (onChanged) onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete complaint"));
    } finally {
      setDeleting(false);
    }
  };

  const renderActions = (complaint) => (
    <div className="flex items-center justify-end gap-1">
      <Link
        to={`/complaints/${complaint.id}`}
        className="btn btn-ghost btn-sm btn-square"
        title="View details"
        aria-label="View details"
      >
        <FiEye className="h-4 w-4" />
      </Link>
      {canEdit(complaint) && (
        <Link
          to={`/complaints/${complaint.id}/edit`}
          className="btn btn-ghost btn-sm btn-square"
          title="Edit"
          aria-label="Edit"
        >
          <FiEdit2 className="h-4 w-4" />
        </Link>
      )}
      {canDelete(complaint) && (
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-square text-error"
          title="Delete"
          aria-label="Delete"
          onClick={() => setToDelete(complaint)}
        >
          <FiTrash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );

  const renderContent = () => {
    if (loading) {
      return <LoadingState text="Loading complaints..." />;
    }

    if (error) {
      return (
        <ErrorState
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      );
    }

    if (data.items.length === 0) {
      return hasActiveFilters ? (
        <EmptyState
          title="No matching complaints"
          message="Try changing or clearing your filters."
          action={
            <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters}>
              Clear filters
            </button>
          }
        />
      ) : (
        <EmptyState
          title="No complaints yet"
          message={
            isAdmin
              ? "No complaints have been submitted yet."
              : "You have not submitted any complaints yet."
          }
          action={
            !isAdmin ? (
              <Link to="/complaints/new" className="btn btn-primary btn-sm">
                Submit a complaint
              </Link>
            ) : null
          }
        />
      );
    }

    return (
      <>
        <div className="hidden md:block overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Category</th>
                {isAdmin && <th>Submitted by</th>}
                <th>Priority</th>
                <th>Status</th>
                <th>Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((complaint) => (
                <tr key={complaint.id} className="hover:bg-base-200/50">
                  <td className="font-mono text-sm">#{complaint.id}</td>
                  <td className="max-w-xs">
                    <Link
                      to={`/complaints/${complaint.id}`}
                      className="font-medium link link-hover"
                    >
                      {complaint.title}
                    </Link>
                    <div className="text-xs text-base-content/60 truncate">
                      {complaint.location}
                    </div>
                  </td>
                  <td>{complaint.category?.name}</td>
                  {isAdmin && <td>{complaint.owner?.full_name}</td>}
                  <td>
                    <PriorityBadge priority={complaint.priority} />
                  </td>
                  <td>
                    <StatusBadge status={complaint.status} />
                  </td>
                  <td className="whitespace-nowrap">
                    {formatDate(complaint.created_at)}
                  </td>
                  <td>{renderActions(complaint)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden space-y-3 p-3">
          {data.items.map((complaint) => (
            <div key={complaint.id} className="card bg-base-200/60">
              <div className="card-body gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/complaints/${complaint.id}`}
                    className="font-semibold link link-hover"
                  >
                    #{complaint.id} {complaint.title}
                  </Link>
                  <StatusBadge status={complaint.status} />
                </div>
                <p className="text-sm text-base-content/70">{complaint.location}</p>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="badge badge-ghost">{complaint.category?.name}</span>
                  <PriorityBadge priority={complaint.priority} />
                  <span className="text-base-content/60">
                    {formatDate(complaint.created_at)}
                  </span>
                </div>
                {isAdmin && (
                  <p className="text-sm text-base-content/70">
                    By {complaint.owner?.full_name}
                  </p>
                )}
                {renderActions(complaint)}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-base-300 p-4">
          <Pagination
            page={filters.page}
            totalPages={data.total_pages}
            pageSize={filters.page_size}
            total={data.total}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            onPageSizeChange={(size) =>
              setFilters((prev) => ({ ...prev, page_size: size, page: 1 }))
            }
          />
        </div>
      </>
    );
  };

  return (
    <div className="space-y-4">
      <div className="card bg-base-100 shadow-sm">
        <div className="card-body gap-3 p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="input input-bordered flex items-center gap-2 w-full sm:col-span-2">
              <FiSearch className="h-4 w-4 opacity-60" />
              <input
                type="text"
                className="grow"
                placeholder="Search by title or ID"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </label>

            <select
              className="select select-bordered w-full"
              value={filters.category_id}
              onChange={(event) => updateFilter("category_id", event.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <select
              className="select select-bordered w-full"
              value={filters.sort}
              onChange={(event) => updateFilter("sort", event.target.value)}
              aria-label="Sort complaints"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              className="select select-bordered w-full"
              value={filters.status}
              onChange={(event) => updateFilter("status", event.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              className="select select-bordered w-full"
              value={filters.priority}
              onChange={(event) => updateFilter("priority", event.target.value)}
              aria-label="Filter by priority"
            >
              <option value="">All priorities</option>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <label className="flex flex-col gap-1 text-xs text-base-content/70">
              From date
              <input
                type="date"
                className="input input-bordered w-full text-base text-base-content"
                value={filters.date_from}
                max={filters.date_to || undefined}
                onChange={(event) => updateFilter("date_from", event.target.value)}
              />
            </label>

            <label className="flex flex-col gap-1 text-xs text-base-content/70">
              To date
              <input
                type="date"
                className="input input-bordered w-full text-base text-base-content"
                value={filters.date_to}
                min={filters.date_from || undefined}
                onChange={(event) => updateFilter("date_to", event.target.value)}
              />
            </label>
          </div>

          {hasActiveFilters && (
            <div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={clearFilters}
              >
                <FiX className="h-4 w-4" />
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="card bg-base-100 shadow-sm">{renderContent()}</div>

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete complaint?"
        message={
          toDelete
            ? `"${toDelete.title}" will be permanently deleted. This cannot be undone.`
            : ""
        }
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}