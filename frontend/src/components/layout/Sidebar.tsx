import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Layers,
  Settings,
  Users,
  Sparkles,
  X,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

export type UserRole = "user" | "admin";

interface SidebarProps {
  role: UserRole;
  activePage: string;
  isOpen: boolean;
  onNavigate: (page: string) => void;
  onClose: () => void;
}

interface MenuItem {
  name: string;
  icon: LucideIcon;
}

const userMenu: MenuItem[] = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "My Projects", icon: FolderKanban },
  { name: "My Reports", icon: FileText },
  { name: "Templates", icon: Layers },
  { name: "Settings", icon: Settings },
];

const adminMenu: MenuItem[] = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Users", icon: Users },
  { name: "Templates", icon: Layers },
  { name: "Report Formats", icon: FileText },
  { name: "Settings", icon: Settings },
];

function Sidebar({
  role,
  activePage,
  isOpen,
  onNavigate,
  onClose,
}: SidebarProps) {
  const menu = role === "admin" ? adminMenu : userMenu;

  return (
    <>
      {isOpen && (
        <button
          className="mobile-overlay"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">R</div>

          <div>
            <strong>REMO</strong>
            <small>REPORT MANAGEMENT</small>
          </div>

          <button
            className="close-menu"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <div className="menu-label">MENU</div>

        <nav className="navigation">
          {menu.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "nav-active" : ""
                }`}
                onClick={() => {
                  onNavigate(item.name);
                  onClose();
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <Sparkles size={19} />

            <strong>REMO Workspace</strong>

            <p>Build better academic reports.</p>
          </div>

          <div className="version">REMO · FRONTEND v0.1</div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
