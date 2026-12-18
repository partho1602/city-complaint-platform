const STATUS_STYLES = {
  pending: { label: "Pending", className: "badge-warning" },
  in_progress: { label: "In Progress", className: "badge-info" },
  resolved: { label: "Resolved", className: "badge-success" },
  rejected: { label: "Rejected", className: "badge-error" },
};

const PRIORITY_STYLES = {
  low: { label: "Low", className: "badge-ghost" },
  medium: { label: "Medium", className: "badge-secondary" },
  high: { label: "High", className: "badge-error" },
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || {
    label: status,
    className: "badge-neutral",
  };
  return <span className={`badge ${style.className}`}>{style.label}</span>;
}

export function PriorityBadge({ priority }) {
  const style = PRIORITY_STYLES[priority] || {
    label: priority,
    className: "badge-neutral",
  };
  return (
    <span className={`badge badge-outline ${style.className}`}>
      {style.label}
    </span>
  );
}

export const STATUS_OPTIONS = Object.entries(STATUS_STYLES).map(
  ([value, style]) => ({ value, label: style.label })
);

export const PRIORITY_OPTIONS = Object.entries(PRIORITY_STYLES).map(
  ([value, style]) => ({ value, label: style.label })
);