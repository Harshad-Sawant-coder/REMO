import { useState } from "react";
import { Menu, Bell, LogOut, ChevronDown } from "lucide-react";

import type { UserRole } from "./Sidebar";

interface TopbarProps {
  activePage: string;
  role: UserRole;
  onMenuOpen: () => void;
  userName: string;
  userEmail: string;
  onLogout: () => void;
}

function Topbar({
  activePage,
  role,
  onMenuOpen,
  userName,
  userEmail,
  onLogout,
}: TopbarProps) {
  const [profileOpen, setProfileOpen] = useState(false);

  const initials = userName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <header className="topbar">
      <button
        className="menu-toggle"
        onClick={onMenuOpen}
        aria-label="Open sidebar"
      >
        <Menu size={21} />
      </button>

      <div className="breadcrumb">
        REMO <span>/</span> {activePage}
      </div>

      <div className="topbar-right">
        <button
          className="icon-btn"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={19} />
        </button>

        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setProfileOpen((open) => !open)}
            aria-expanded={profileOpen}
            aria-label="Open profile menu"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              padding: "4px",
              color: "inherit",
            }}
          >
            <span className="role-label">
              {role === "admin" ? "Administrator" : userName}
            </span>

            <span className="avatar">
              {role === "admin" ? "A" : initials || "U"}
            </span>

            <ChevronDown size={15} />
          </button>

          {profileOpen && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 12px)",
                right: 0,
                width: "260px",
                background: "#ffffff",
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                boxShadow: "0 12px 35px rgba(0,0,0,0.13)",
                padding: "16px",
                zIndex: 1000,
              }}
            >
              <div
                style={{ display: "flex", gap: "12px", alignItems: "center" }}
              >
                <div className="avatar">
                  {role === "admin" ? "A" : initials || "U"}
                </div>

                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: "#172033" }}>
                    {userName}
                  </div>

                  <div
                    style={{
                      fontSize: "12px",
                      color: "#778197",
                      overflowWrap: "anywhere",
                      marginTop: "3px",
                    }}
                  >
                    {userEmail}
                  </div>
                </div>
              </div>

              <div
                style={{
                  borderTop: "1px solid #edf0f4",
                  margin: "15px 0",
                }}
              />

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  width: "100%",
                  padding: "11px",
                  border: "none",
                  borderRadius: "8px",
                  background: "#fff1f1",
                  color: "#dc2626",
                  cursor: "pointer",
                  fontWeight: 600,
                  textAlign: "left",
                }}
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
