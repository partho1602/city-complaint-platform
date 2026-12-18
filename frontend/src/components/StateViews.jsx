import { FiAlertCircle, FiInbox } from "react-icons/fi";

export function LoadingState({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <span className="loading loading-spinner loading-lg text-primary"></span>
      <p className="text-base-content/70">{text}</p>
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  message = "There is no data to show.",
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="bg-base-200 text-base-content/50 rounded-full p-5">
        <FiInbox className="h-10 w-10" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-base-content/70 max-w-sm">{message}</p>
      {action}
    </div>
  );
}

export function ErrorState({
  message = "Something went wrong while loading data.",
  onRetry = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="bg-error/10 text-error rounded-full p-5">
        <FiAlertCircle className="h-10 w-10" />
      </div>
      <h3 className="text-lg font-semibold">Could not load data</h3>
      <p className="text-base-content/70 max-w-sm">{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}