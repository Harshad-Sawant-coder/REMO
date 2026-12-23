import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users as UsersIcon,
  Search,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UserX,
  CalendarDays,
  Mail,
  AlertCircle,
} from "lucide-react";
import { auth } from "../firebase";
import "./Users.css";

interface AdminUser {
  uid: string;
  name: string;
  email: string;
  disabled: boolean;
  isAdmin: boolean;
  createdAt: string;
  lastSignIn: string | null;
}

interface UsersResponse {
  success: boolean;
  users: AdminUser[];
  stats: {
    totalUsers: number;
    activeUsers: number;
    disabledUsers: number;
  };
  message?: string;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Users() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionUid, setActionUid] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const currentUser = auth.currentUser;

      if (!currentUser) {
        throw new Error("Please sign in again.");
      }

      const token = await currentUser.getIdToken(true);

      const response = await fetch(`${API_URL}/api/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result: UsersResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load users.");
      }

      setUsers(result.users);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load registered users.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const handleStatusChange = async (user: AdminUser) => {
    const nextDisabled = !user.disabled;
    const action = nextDisabled ? "disable" : "enable";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}'s account?`,
    );

    if (!confirmed) return;

    try {
      setActionUid(user.uid);
      setError("");
      setSuccess("");

      const currentUser = auth.currentUser;

      if (!currentUser) {
        throw new Error("Please sign in again.");
      }

      const token = await currentUser.getIdToken(true);

      const response = await fetch(
        `${API_URL}/api/admin/users/${encodeURIComponent(user.uid)}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            disabled: nextDisabled,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update account.");
      }

      setSuccess(result.message || "Account updated successfully.");

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update account.",
      );
    } finally {
      setActionUid(null);
    }
  };

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return users;

    return users.filter(
      (user) =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term),
    );
  }, [users, search]);

  const activeCount = users.filter((user) => !user.disabled).length;
  const disabledCount = users.filter((user) => user.disabled).length;

  const formatDate = (date: string) => {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Unavailable";

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const currentUid = auth.currentUser?.uid;

  return (
    <div className="users-page">
      <div className="users-page-heading">
        <div>
          <span className="users-eyebrow">
            <ShieldCheck size={15} />
            ADMINISTRATION
          </span>
          <h1>User Management</h1>
          <p>View and manage registered REMO accounts.</p>
        </div>

        <button
          className="users-refresh-button"
          onClick={() => void fetchUsers()}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? "users-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="users-stat-grid">
        <div className="users-stat-card">
          <div className="users-stat-icon total">
            <UsersIcon size={21} />
          </div>
          <div>
            <span>Total Accounts</span>
            <h2>{loading ? "..." : users.length}</h2>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon active">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Active Accounts</span>
            <h2>{loading ? "..." : activeCount}</h2>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon disabled">
            <UserX size={21} />
          </div>
          <div>
            <span>Disabled Accounts</span>
            <h2>{loading ? "..." : disabledCount}</h2>
          </div>
        </div>
      </div>

      <section className="users-content-card">
        <div className="users-content-heading">
          <div>
            <h2>Registered Accounts</h2>
            <p>Manage student access to REMO.</p>
          </div>

          <span className="users-total-label">
            {filteredUsers.length} accounts
          </span>
        </div>

        <div className="users-search-box">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search by student name or email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {error && (
          <div className="users-alert error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="users-alert success">
            <ShieldCheck size={18} />
            <span>{success}</span>
          </div>
        )}

        {loading ? (
          <div className="users-empty-state">
            <RefreshCw size={25} className="users-spin" />
            <p>Loading registered accounts...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="users-empty-state">
            <UsersIcon size={30} />
            <p>
              {search
                ? "No accounts match your search."
                : "No registered accounts found."}
            </p>
          </div>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Registration Date</th>
                  <th>Account Status</th>
                  <th>Account Type</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => {
                  const protectedAccount =
                    user.isAdmin || user.uid === currentUid;

                  return (
                    <tr key={user.uid}>
                      <td>
                        <div className="users-student-cell">
                          <div className="users-avatar">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="users-student-info">
                            <strong>{user.name}</strong>
                            <span>
                              <Mail size={12} />
                              {user.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="users-date">
                          <CalendarDays size={14} />
                          {formatDate(user.createdAt)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`users-status ${
                            user.disabled ? "disabled" : "active"
                          }`}
                        >
                          {user.disabled ? "Disabled" : "Active"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`users-account-type ${
                            user.isAdmin ? "admin" : "student"
                          }`}
                        >
                          {user.isAdmin ? "Administrator" : "Student"}
                        </span>
                      </td>

                      <td>
                        {protectedAccount ? (
                          <span className="users-protected-label">
                            <ShieldCheck size={14} />
                            Protected
                          </span>
                        ) : (
                          <button
                            className={`users-action-button ${
                              user.disabled ? "enable" : "disable"
                            }`}
                            disabled={actionUid !== null}
                            onClick={() => void handleStatusChange(user)}
                          >
                            {actionUid === user.uid
                              ? "Updating..."
                              : user.disabled
                                ? "Enable"
                                : "Disable"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="users-footer-note">
          <ShieldCheck size={16} />
          <span>
            Administrator accounts and your own account are protected from
            status changes here.
          </span>
        </div>
      </section>
    </div>
  );
}

export default Users;
