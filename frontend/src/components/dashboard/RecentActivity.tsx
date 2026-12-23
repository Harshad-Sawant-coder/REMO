import { Clock3, FileText } from "lucide-react";

interface RecentActivityProps {
  title?: string;
  description?: string;
}

function RecentActivity({
  title = "Recent Activity",
  description = "Your latest work will appear here.",
}: RecentActivityProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>

        <Clock3 size={19} />
      </div>

      <div className="empty-state">
        <FileText size={32} />
        <strong>No reports yet</strong>
        <p>Your saved reports will appear here.</p>
      </div>
    </section>
  );
}

export default RecentActivity;
