import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { ErrorState, LoadingState } from "../components/StateViews";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";
import { formatDate } from "../utils/formatDate";
import getErrorMessage from "../utils/getErrorMessage";

const STATUS_BARS = [
  { key: "pending", label: "Pending", barClass: "bg-warning", valueClass: "text-warning" },
  {
    key: "in_progress",
    label: "In Progress",
    barClass: "bg-info",
    valueClass: "text-info",
  },
  {
    key: "resolved",
    label: "Resolved",
    barClass: "bg-success",
    valueClass: "text-success",
  },
  { key: "rejected", label: "Rejected", barClass: "bg-error", valueClass: "text-error" },
];

function StatCard({ label, value, valueClass = "text-primary" }) {
  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body items-center gap-1 p-4 text-center">
        <p className="text-sm text-base-content/70">{label}</p>
        <p className={`text-3xl font-bold ${valueClass}`}>{value}</p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const [statsResponse, recentResponse] = await Promise.all([
          api.get("/complaints/stats"),
          api.get("/complaints", { params: { page_size: 5, sort: "newest" } }),
        ]);
        if (cancelled) return;
        setStats(statsResponse.data);
        setRecent(recentResponse.data.items);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, "Failed to load dashboard"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (loading) {
    return <LoadingState text="Loading dashboard..." />;
  }

  if (error || !stats) {
    return (
      <div className="card bg-base-100 shadow-sm">
        <ErrorState
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      </div>
    );
  }

  const total = stats.total_complaints;
  const percent = (value) => (total > 0 ? Math.round((value / total) * 100) : 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-base-content/70">Overview of all complaints and users.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Total complaints" value={stats.total_complaints} />
        <StatCard label="Pending" value={stats.pending} valueClass="text-warning" />
        <StatCard label="In Progress" value={stats.in_progress} valueClass="text-info" />
        <StatCard label="Resolved" value={stats.resolved} valueClass="text-success" />
        <StatCard label="Rejected" value={stats.rejected} valueClass="text-error" />
        <StatCard label="Total users" value={stats.total_users} valueClass="text-secondary" />
      </div>

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body gap-4">
          <h2 className="card-title">Status breakdown</h2>

          {total === 0 ? (
            <p className="text-base-content/70">No complaints submitted yet.</p>
          ) : (
            <>
              <div className="flex h-4 w-full overflow-hidden rounded-full bg-base-200">
                {STATUS_BARS.map((item) => (
                  <div
                    key={item.key}
                    className={item.barClass}
                    style={{ width: `${(stats[item.key] / total) * 100}%` }}
                    title={`${item.label}: ${stats[item.key]}`}
                  ></div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {STATUS_BARS.map((item) => (
                  <div key={item.key} className="flex items-center gap-2 text-sm">
                    <span className={`inline-block h-3 w-3 rounded-full ${item.barClass}`}></span>
                    <span>{item.label}</span>
                    <span className={`font-semibold ${item.valueClass}`}>
                      {percent(stats[item.key])}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="card bg-base-100 shadow-sm">
        <div className="card-body gap-3">
          <div className="flex items-center justify-between">
            <h2 className="card-title">Recent complaints</h2>
            <Link to="/admin/complaints" className="link link-primary text-sm">
              View all
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="text-base-content/70">No complaints submitted yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Submitted by</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((complaint) => (
                    <tr key={complaint.id}>
                      <td className="font-mono text-sm">#{complaint.id}</td>
                      <td>
                        <Link
                          to={`/complaints/${complaint.id}`}
                          className="font-medium link link-hover"
                        >
                          {complaint.title}
                        </Link>
                      </td>
                      <td>{complaint.owner?.full_name}</td>
                      <td>
                        <PriorityBadge priority={complaint.priority} />
                      </td>
                      <td>
                        <StatusBadge status={complaint.status} />
                      </td>
                      <td className="whitespace-nowrap">
                        {formatDate(complaint.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}