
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
}) {
  const companyAssignments = currentUser?.company_assignments || [];

  const selectedAssignment = companyAssignments.find(
    (assignment) =>
      String(assignment.company_id) === String(selectedCompany)
  );

  const companyName = selectedAssignment?.company_name || "";

  const companyLogo = (() => {
    const company = companyName.toLowerCase();

    if (company.includes("nbmc")) return nbmcLogo;
    if (company.includes("sofsure")) return sofsureLogo;

    // For users assigned to only one company, use that company's logo.
    if (companyAssignments.length === 1) {
      const name = (
        companyAssignments[0].company_name || ""
      ).toLowerCase();

      if (name.includes("nbmc")) return nbmcLogo;
      if (name.includes("sofsure")) return sofsureLogo;
    }

    return null;
  })();

  function handleNavigation(page) {
    if (!availablePages.includes(page)) return;

    setActivePage(page);

    if (onClose) {
      onClose();
    }
  }

  return (
    <>
      {isMobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          onClick={onClose}
          aria-label="Close navigation menu"
          tabIndex={-1}
        />
      )}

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
              className="brand-mark"
            />
          )}
        </div>

        <p className="nav-heading">WORKSPACE</p>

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
