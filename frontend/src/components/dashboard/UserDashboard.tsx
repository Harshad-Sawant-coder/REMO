import { FolderKanban, FileText, Layers, Download } from "lucide-react";

import StatCard from "./StatCard";
import WelcomeSection from "./WelcomeSection";
import GetStarted from "./GetStarted";
import RecentActivity from "./RecentActivity";
import PrinciplePanel from "./PrinciplePanel";

interface UserDashboardProps {
  onCreateReport: () => void;
  userName: string;
  userEmail: string;
}

function UserDashboard({
  onCreateReport,
  userName,
  userEmail,
}: UserDashboardProps) {
  return (
    <>
      <WelcomeSection
        eyebrow={`SIGNED IN AS ${userEmail}`}
        title={`Welcome back, ${userName}!`}
        description="Your academic workspace is ready. Continue creating and managing your reports."
        actionLabel="Create Report"
        onAction={onCreateReport}
      />

      <div className="stats-grid">
        <StatCard icon={FolderKanban} label="My Projects" value="0" />
        <StatCard icon={FileText} label="My Reports" value="0" />
        <StatCard icon={Layers} label="Available Templates" value="0" />
        <StatCard icon={Download} label="PDF Downloads" value="0" />
      </div>

      <div className="content-grid">
        <GetStarted onCreateReport={onCreateReport} />
        <RecentActivity />
      </div>

      <PrinciplePanel />
    </>
  );
}

export default UserDashboard;
