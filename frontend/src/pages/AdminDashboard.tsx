import { useEffect, useState } from "react";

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
  RefreshCw,
} from "lucide-react";

import { auth } from "../firebase";

import "./AdminDashboard.css";

// =========================================
// TYPES
// =========================================

interface AdminUser {
  uid: string;
  name: string;
  email: string;
  disabled: boolean;
  createdAt: string;
  lastSignIn: string | null;
}

interface UserStats {
  totalUsers: number;
  activeUsers: number;
  disabledUsers: number;
}

interface UsersResponse {
  success: boolean;
  stats: UserStats;
  users: AdminUser[];
  message?: string;
}

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
  projectCount?: number;
  reportCount?: number;
  templateCount?: number;
}

// =========================================
// BACKEND URL
// =========================================

const API_URL = "http://localhost:5000";

// =========================================
// ADMIN DASHBOARD
// =========================================

function AdminDashboard({
  onNavigate,
  projectCount = 0,
  reportCount = 0,
  templateCount = 4,
}: AdminDashboardProps) {
  const [users, setUsers] = useState<AdminUser[]>([]);

  const [userStats, setUserStats] = useState<UserStats>({
    totalUsers: 0,
    activeUsers: 0,
    disabledUsers: 0,
  });

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [userError, setUserError] = useState("");

  // =========================================
  // FETCH USERS FROM FIREBASE BACKEND
  // =========================================

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      setUserError("");

      const currentUser = auth.currentUser;

      if (!currentUser) {
        throw new Error("Please sign in again.");
      }

      // Get Firebase ID token
      const token = await currentUser.getIdToken(true);

      // Request users from secure backend
      const response = await fetch(`${API_URL}/api/admin/users`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result: UsersResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to retrieve registered users.",
        );
      }

      setUsers(result.users);
      setUserStats(result.stats);
    } catch (error) {
      console.error("REMO ADMIN: User fetching failed:", error);

      setUserError(
        error instanceof Error
          ? error.message
          : "Unable to load registered users.",
      );
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    void fetchUsers();
  }, []);

  // =========================================
  // FORMAT DATE
  // =========================================

  const formatDate = (date: string | null) => {
    if (!date) return "Never";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // =========================================
  // DASHBOARD STATISTICS
  // =========================================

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
      value: loadingUsers ? "..." : userStats.totalUsers,
      icon: Users,
      color: "green",
      description: "Registered accounts",
    },
  ];

  // =========================================
  // MANAGEMENT ITEMS
  // =========================================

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

  // =========================================
  // UI
  // =========================================

  return (
    <div className="admin-dashboard">
      {/* WELCOME */}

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

      {/* STATISTICS */}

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

      {/* USER STATISTICS */}

      <section className="admin-section-card">
        <div className="admin-section-heading">
          <div>
            <h2>User Overview</h2>
            <p>Registered accounts on the REMO platform.</p>
          </div>

          <button
            className="admin-management-item"
            style={{
              width: "auto",
              border: "none",
              padding: "8px",
            }}
            onClick={() => void fetchUsers()}
            disabled={loadingUsers}
            title="Refresh users"
          >
            <RefreshCw
              size={17}
              className={loadingUsers ? "admin-refresh-loading" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="admin-user-count-grid">
          <div className="admin-user-count-card">
            <span>Total Users</span>
            <h2>{loadingUsers ? "..." : userStats.totalUsers}</h2>
          </div>

          <div className="admin-user-count-card">
            <span>Active Accounts</span>
            <h2>{loadingUsers ? "..." : userStats.activeUsers}</h2>
          </div>

          <div className="admin-user-count-card">
            <span>Disabled Accounts</span>
            <h2>{loadingUsers ? "..." : userStats.disabledUsers}</h2>
          </div>
        </div>

        {loadingUsers && (
          <p className="admin-users-message">Loading registered users...</p>
        )}

        {!loadingUsers && userError && (
          <div className="admin-users-error">
            <p>{userError}</p>

            <button onClick={() => void fetchUsers()}>Try Again</button>
          </div>
        )}

        {!loadingUsers && !userError && users.length === 0 && (
          <p className="admin-users-message">No registered accounts found.</p>
        )}
      </section>

      {/* RECENT REGISTERED USERS */}

      {!loadingUsers && !userError && users.length > 0 && (
        <section className="admin-section-card">
          <div className="admin-section-heading">
            <div>
              <h2>Registered Users</h2>
              <p>Recently created accounts from Firebase Authentication.</p>
            </div>

            <Users size={20} />
          </div>

          <div className="admin-users-table-wrapper">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email Address</th>
                  <th>Joined</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {users.slice(0, 5).map((user) => (
                  <tr key={user.uid}>
                    <td>
                      <strong>{user.name}</strong>
                    </td>

                    <td>{user.email}</td>

                    <td>{formatDate(user.createdAt)}</td>

                    <td>
                      <span
                        className={
                          user.disabled
                            ? "admin-user-status disabled"
                            : "admin-user-status active"
                        }
                      >
                        {user.disabled ? "Disabled" : "Active"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {users.length > 5 && (
            <button
              className="admin-view-all-button"
              onClick={() => onNavigate("Users")}
            >
              View all {users.length} users
              <ChevronRight size={17} />
            </button>
          )}
        </section>
      )}

      {/* MAIN GRID */}

      <div className="admin-main-grid">
        {/* SYSTEM MANAGEMENT */}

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

        {/* SYSTEM STATUS */}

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

            <div className="system-status-row">
              <div className="system-status-label">
                <Database size={18} />
                <span>Admin Backend</span>
              </div>

              <span className="system-status-value">
                <span className="status-dot"></span>
                {userError ? "Check connection" : "Connected"}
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

      {/* PROJECT ACTIVITY */}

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
