
import {
  LayoutDashboard,
  Building2,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  Settings as SettingsIcon,
  MessageSquareText,
} from "lucide-react";

import nbmcLogo from "../../assets/nbmc.PNG";
import sofsureLogo from "../../assets/sofsure.PNG";

import nbmcDarkLogo from "../../assets/nbmc-dark.png";
import sofsureDarkLogo from "../../assets/sofsure-dark.png";

const navigationItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Companies", icon: Building2 },
  { label: "Jobs", icon: BriefcaseBusiness },
  { label: "Applicants", icon: Users },
  { label: "Interviews", icon: CalendarDays },
  { label: "Enquiries", icon: MessageSquareText },
  { label: "Users", icon: Users },
];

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

function Sidebar({
  activePage,
  setActivePage,
  isMobileOpen = false,
  onClose,
  currentUser,
  selectedCompany,
  theme,
}) {
  const companyAssignments = currentUser?.company_assignments || [];

  const selectedAssignment = companyAssignments.find(
    (assignment) =>
      String(assignment.company_id) === String(selectedCompany)
  );

  // Get the selected company name.
  const companyName =
    selectedAssignment?.company_name ||
    selectedAssignment?.company?.name ||
    (companyAssignments.length === 1
      ? companyAssignments[0]?.company_name ||
        companyAssignments[0]?.company?.name ||
        ""
      : "");

  const company = companyName.toLowerCase();
  const isDarkMode = theme === "dark";

  // Select the appropriate logo for the company and theme.
  const companyLogo = company.includes("nbmc")
    ? isDarkMode
      ? nbmcDarkLogo
      : nbmcLogo
    : company.includes("sofsure")
      ? isDarkMode
        ? sofsureDarkLogo
        : sofsureLogo
      : null;

  // Apply different sizing to each logo.
  const logoClass = company.includes("nbmc")
    ? "brand-mark brand-mark-nbmc"
    : "brand-mark brand-mark-sofsure";

  function handleNavigation(page) {
    if (!availablePages.includes(page)) return;

    setActivePage(page);

    if (onClose) {
      onClose();
    }
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          onClick={onClose}
          aria-label="Close navigation menu"
          tabIndex={-1}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar ${isMobileOpen ? "mobile-open" : ""}`}
        aria-label="Main sidebar navigation"
      >
        {/* Selected company logo */}
        <div className="brand">
          {companyLogo && (
            <img
              src={companyLogo}
              alt={`${companyName} logo`}
              className={logoClass}
            />
          )}
        </div>

        <p className="nav-heading">WORKSPACE</p>

        {/* Navigation */}
        <nav className="navigation" aria-label="Main navigation">
          {navigationItems.map((item) => {
            const isActive = activePage === item.label;
            const Icon = item.icon;

            return (
              <button
                type="button"
                className={`nav-item ${isActive ? "active" : ""}`}
                key={item.label}
                onClick={() => handleNavigation(item.label)}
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
            onClick={() => handleNavigation("Settings")}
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

          {/* Workspace information */}
          <div className="workspace-note">
            <div className="workspace-avatar">
              {(companyName || "C").charAt(0)}
            </div>

            <div className="workspace-info">
              <strong>{companyName || "Workspace"}</strong>
              <small>HR Workspace</small>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
