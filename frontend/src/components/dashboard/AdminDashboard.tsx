import {
  FolderKanban,
  FileText,
  Layers,
  Users,
  Activity,
  Settings,
  ShieldCheck,
  ArrowUpRight,
  Clock,
  Database,
  ChevronRight,
} from "lucide-react";

import "../../pages/AdminDashboard.css";

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
  projectCount?: number;
  reportCount?: number;
  templateCount?: number;
}

function AdminDashboard({
  onNavigate,
  projectCount = 0,
  reportCount = 0,
  templateCount = 4,
}: AdminDashboardProps) {
  const stats = [
    {
      title: "Total Projects",
      value: projectCount,
      icon: FolderKanban,
      color: "blue",
      description: "Projects created",
    },
    {
      title: "Generated Reports",
      value: reportCount,
      icon: FileText,
      color: "purple",
      description: "Reports with saved content",
    },
    {
      title: "Available Templates",
      value: templateCount,
      icon: Layers,
      color: "orange",
      description: "Report templates",
    },
    {
      title: "Total Users",
      value: "—",
      icon: Users,
      color: "green",
      description: "User accounts not connected",
    },
  ];

  const managementItems = [
    {
      title: "User Management",
      description: "Manage user accounts and access.",
      icon: Users,
      page: "Users",
      color: "blue",
    },
    {
      title: "Template Management",
      description: "Manage academic report templates.",
      icon: Layers,
      page: "Templates",
      color: "purple",
    },
    {
      title: "Report Formats",
      description: "Manage report formatting preferences.",
      icon: FileText,
      page: "Report Formats",
      color: "orange",
    },
    {
      title: "System Settings",
      description: "Configure application preferences.",
      icon: Settings,
      page: "Settings",
      color: "green",
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <ShieldCheck size={15} />
            ADMINISTRATION
          </span>
          <h1>Admin Dashboard</h1>
          <p>
            Monitor your REMO platform and manage its academic report generation
            system.
          </p>
        </div>

        <div className="admin-status-pill">
          <span className="status-dot"></span>
          System Overview
        </div>
      </div>

      <section className="admin-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="admin-stat-card" key={stat.title}>
              <div className={`admin-stat-icon ${stat.color}`}>
                <Icon size={22} />
              </div>
              <div className="admin-stat-info">
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
                <span>{stat.description}</span>
              </div>
              <ArrowUpRight className="admin-stat-arrow" size={18} />
            </div>
          );
        })}
      </section>

      <div className="admin-main-grid">
        <section className="admin-section-card">
          <div className="admin-section-heading">
            <div>
              <h2>System Management</h2>
              <p>Manage important areas of REMO.</p>
            </div>
            <Settings size={20} />
          </div>

          <div className="admin-management-list">
            {managementItems.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  className="admin-management-item"
                  key={item.title}
                  onClick={() => onNavigate(item.page)}
                >
                  <div className={`management-icon ${item.color}`}>
                    <Icon size={21} />
                  </div>
                  <div className="management-info">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                  <ChevronRight size={19} />
                </button>
              );
            })}
          </div>
        </section>

        <section className="admin-section-card">
          <div className="admin-section-heading">
            <div>
              <h2>System Status</h2>
              <p>Current application overview.</p>
            </div>
            <Activity size={20} />
          </div>

          <div className="admin-system-status">
            <div className="system-status-row">
              <div className="system-status-label">
                <Activity size={18} />
                <span>Application</span>
              </div>
              <span className="system-status-value">
                <span className="status-dot"></span>
                Running
              </span>
            </div>

            <div className="system-status-row">
              <div className="system-status-label">
                <Database size={18} />
                <span>Local Storage</span>
              </div>
              <span className="system-status-value">
                <span className="status-dot"></span>
                Available
              </span>
            </div>

            <div className="system-status-row">
              <div className="system-status-label">
                <FileText size={18} />
                <span>Report Editor</span>
              </div>
              <span className="system-status-value">
                <span className="status-dot"></span>
                Available
              </span>
            </div>

            <div className="system-status-row">
              <div className="system-status-label">
                <Users size={18} />
                <span>User Authentication</span>
              </div>
              <span className="system-status-value">
                <span className="status-dot"></span>
                Connected
              </span>
            </div>
          </div>

          <div className="admin-status-note">
            <ShieldCheck size={19} />
            <div>
              <strong>Admin access</strong>
              <p>You are viewing the administration dashboard.</p>
            </div>
          </div>
        </section>
      </div>

      <section className="admin-bottom-card">
        <div className="admin-bottom-icon">
          <Clock size={22} />
        </div>
        <div>
          <h2>Project Activity</h2>
          <p>
            Your project and report statistics are displayed above. Detailed
            activity tracking will be added in a later milestone.
          </p>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
