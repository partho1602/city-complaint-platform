import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import api from "../api/axios";
import ComplaintsExplorer from "../components/ComplaintsExplorer";
import { useAuth } from "../context/AuthContext";

const STAT_ITEMS = [
  { key: "total", label: "Total", status: null, valueClass: "text-primary" },
  { key: "pending", label: "Pending", status: "pending", valueClass: "text-warning" },
  {
    key: "in_progress",
    label: "In Progress",
    status: "in_progress",
    valueClass: "text-info",
  },
  { key: "resolved", label: "Resolved", status: "resolved", valueClass: "text-success" },
  { key: "rejected", label: "Rejected", status: "rejected", valueClass: "text-error" },
];

export default function UserDashboard() {
  const { user } = useAuth();
  const [counts, setCounts] = useState(null);
  const [statsKey, setStatsKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadCounts() {
      try {
        const responses = await Promise.all(
          STAT_ITEMS.map((item) =>
            api.get("/complaints", {
              params: {
                page_size: 1,
                ...(item.status ? { status: item.status } : {}),
              },
            })
          )
        );

        if (cancelled) return;
        const next = {};
        STAT_ITEMS.forEach((item, index) => {
          next[item.key] = responses[index].data.total;
        });
        setCounts(next);
      } catch {
        if (!cancelled) setCounts({});
      }
    }

    loadCounts();
    return () => {
      cancelled = true;
    };
  }, [statsKey]);

  const refreshStats = useCallback(() => setStatsKey((key) => key + 1), []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Dashboard</h1>
          <p className="text-base-content/70">
            Welcome, {user?.full_name}. Track your complaints here.
          </p>
        </div>
        <Link to="/complaints/new" className="btn btn-primary">
          <FiPlus className="h-4 w-4" />
          New Complaint
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {STAT_ITEMS.map((item) => (
          <div key={item.key} className="card bg-base-100 shadow-sm">
            <div className="card-body items-center gap-1 p-4 text-center">
              <p className="text-sm text-base-content/70">{item.label}</p>
              <p className={`text-3xl font-bold ${item.valueClass}`}>
                {counts ? counts[item.key] ?? "-" : (
                  <span className="loading loading-dots loading-sm"></span>
                )}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-3">My complaints</h2>
        <ComplaintsExplorer onChanged={refreshStats} />
      </div>
    </div>
  );
}