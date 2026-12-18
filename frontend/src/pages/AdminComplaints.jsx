import ComplaintsExplorer from "../components/ComplaintsExplorer";

export default function AdminComplaints() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">All Complaints</h1>
        <p className="text-base-content/70">
          Review every complaint, open one to update its status, or delete it.
        </p>
      </div>
      <ComplaintsExplorer />
    </div>
  );
}