
import {
  LayoutDashboard,
  Building2,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  Settings as SettingsIcon,
  MessageSquareText,
} from "lucide-react";

import logo from "../../assets/logo.JPG";

// Sidebar navigation items and their icons.
const navigationItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Companies", icon: Building2 },
  { label: "Jobs", icon: BriefcaseBusiness },
  { label: "Applicants", icon: Users },
  { label: "Interviews", icon: CalendarDays },
  { label: "Enquiries", icon: MessageSquareText },
  { label: "Users", icon: Users },
];

// Available application pages.
const availablePages = [
  "Dashboard",
  "Companies",
  "Jobs",
  "Applicants",
  "Interviews",
  "Enquiries",
  "Users",
  "Settings",
];

function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sidebar">
      {/* Brand logo and application name */}
      <div className="brand">
        <img
          src={logo}
          alt="TalentDesk logo"
          className="brand-mark"
        />
        <span>TalentDesk</span>
      </div>

      {/* Main workspace navigation */}
      <p className="nav-heading">WORKSPACE</p>

      <nav className="navigation" aria-label="Main navigation">
        {navigationItems.map((item) => {
          const isActive = activePage === item.label;
          const isAvailable = availablePages.includes(item.label);

          const Icon = item.icon;

          return (
            <button
              type="button"
              className={`nav-item ${isActive ? "active" : ""}`}
              key={item.label}
              disabled={!isAvailable}
              onClick={() => {
                if (isAvailable) {
                  setActivePage(item.label);
                }
              }}
              aria-current={isActive ? "page" : undefined}
              title={item.label}
            >
              <span className="nav-icon" aria-hidden="true">
                <Icon size={20} strokeWidth={1.8} />
              </span>

              <span className="nav-label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="sidebar-bottom">
        <button
          type="button"
          className={`nav-item settings-item ${
            activePage === "Settings" ? "active" : ""
          }`}
          onClick={() => setActivePage("Settings")}
          aria-current={
            activePage === "Settings" ? "page" : undefined
          }
          title="Settings"
        >
          <span className="nav-icon" aria-hidden="true">
            <SettingsIcon size={20} strokeWidth={1.8} />
          </span>

          <span className="nav-label">Settings</span>
        </button>

        {/* Current workspace information */}
        <div className="workspace-note">
          <div className="workspace-avatar">T</div>

          <div className="workspace-info">
            <strong>TalentDesk</strong>
            <small>HR Workspace</small>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
