import { useState } from "react";

import {
  UserRound,
  ShieldCheck,
  Bell,
  Palette,
  Building2,
  Info,
  Sun,
  Moon,
  LockKeyhole,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

import logo from "../assets/logo.JPG";



function Settings({ currentUser, theme, onToggleTheme }) {
  const [activeSection, setActiveSection] = useState("Profile");

  const isSuperAdmin = currentUser?.global_role === "super_admin";

  const companyAssignments = currentUser?.company_assignments || [];

  const isCompanyAdmin = companyAssignments.some(
    (assignment) =>
      assignment.is_active !== false &&
      assignment.role === "admin"
  );

  const userName =
    currentUser?.full_name ||
    currentUser?.name ||
    currentUser?.username ||
    "TalentDesk User";

  const userEmail = currentUser?.email || "Email not available";

  const userRole = (
    currentUser?.global_role ||
    companyAssignments.find(
      (assignment) => assignment.is_active !== false
    )?.role ||
    "user"
  ).replaceAll("_", " ");

  const sections = [
    { label: "Profile", icon: UserRound },
    { label: "Account & Security", icon: ShieldCheck },
    { label: "Notifications", icon: Bell },
    { label: "Appearance", icon: Palette },
    { label: "Company Settings", icon: Building2 },
    { label: "About", icon: Info },
  ];

  function renderContent() {
    switch (activeSection) {
      case "Profile":
        return (
          <div className="settings-section">
            <div className="settings-section-heading">
              <h2>Profile Settings</h2>
              <p>View your personal account information.</p>
            </div>

            <div className="profile-card">
              <div className="profile-avatar">
                {userName.charAt(0).toUpperCase()}
              </div>

              <div>
                <h3>{userName}</h3>
                <p>{userEmail}</p>
                <span className="profile-role">
                  {userRole}
                </span>
              </div>
            </div>

            <div className="settings-info-grid">
              <div className="settings-info-field">
                <label>Full Name</label>
                <p>{userName}</p>
              </div>

              <div className="settings-info-field">
                <label>Email Address</label>
                <p>{userEmail}</p>
              </div>

              <div className="settings-info-field">
                <label>Account Role</label>
                <p className="capitalize-text">{userRole}</p>
              </div>
            </div>

            <div className="settings-notice">
              <Info size={18} />
              <p>
                Your profile information is retrieved from your
                TalentDesk account. Profile editing is not enabled yet.
              </p>
            </div>
          </div>
        );

      case "Account & Security":
        return (
          <div className="settings-section">
            <div className="settings-section-heading">
              <h2>Account & Security</h2>
              <p>Information about your account security.</p>
            </div>

            <div className="settings-option-card">
              <div className="settings-option-icon">
                <LockKeyhole size={21} />
              </div>

              <div className="settings-option-content">
                <h3>Password Protection</h3>
                <p>
                  Your account is protected by TalentDesk
                  authentication.
                </p>
              </div>

              <CheckCircle2
                size={20}
                className="settings-success-icon"
              />
            </div>

            <div className="settings-notice">
              <Info size={18} />
              <p>
                Password changes are not available from this page yet.
                Avoid sharing your login credentials with anyone.
              </p>
            </div>
          </div>
        );

      case "Notifications":
        return (
          <div className="settings-section">
            <div className="settings-section-heading">
              <h2>Notifications</h2>
              <p>Manage how TalentDesk communicates with you.</p>
            </div>

            <div className="settings-empty-state">
              <Bell size={32} />
              <h3>Notification preferences</h3>
              <p>
                Notification preferences will be available here
                when notification functionality is implemented.
              </p>
            </div>
          </div>
        );

      case "Appearance":
        return (
          <div className="settings-section">
            <div className="settings-section-heading">
              <h2>Appearance</h2>
              <p>Customize how TalentDesk looks on your device.</p>
            </div>

            <div className="settings-theme-card">
              <div className="settings-theme-description">
                <div className="settings-option-icon">
                  {theme === "light" ? (
                    <Sun size={22} />
                  ) : (
                    <Moon size={22} />
                  )}
                </div>

                <div>
                  <h3>Display Theme</h3>
                  <p>
                    Currently using {theme} mode.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="settings-theme-button"
                onClick={onToggleTheme}
              >
                {theme === "light" ? (
                  <>
                    <Moon size={17} />
                    Switch to Dark
                  </>
                ) : (
                  <>
                    <Sun size={17} />
                    Switch to Light
                  </>
                )}
              </button>
            </div>

            <div className="settings-notice">
              <CheckCircle2 size={18} />
              <p>
                Your theme preference is saved automatically
                on this device.
              </p>
            </div>
          </div>
        );

      case "Company Settings":
        return (
          <div className="settings-section">
            <div className="settings-section-heading">
              <h2>Company Settings</h2>
              <p>Manage organization-level information.</p>
            </div>

            {isSuperAdmin || isCompanyAdmin ? (
              <div className="settings-empty-state">
                <Building2 size={32} />
                <h3>Company configuration</h3>
                <p>
                  Company configuration options will be added here.
                  Your account has administrative access.
                </p>
              </div>
            ) : (
              <div className="settings-access-denied">
                <LockKeyhole size={30} />
                <h3>Administrator access required</h3>
                <p>
                  Only Super Admins and Company Admins can access
                  company-level settings.
                </p>
              </div>
            )}
          </div>
        );

      case "About":
        return (
          <div className="settings-section">
            <div className="settings-section-heading">
              <h2>About TalentDesk</h2>
              <p>Application information.</p>
            </div>

            <div className="about-logo">
            <img src={logo} alt="TalentDesk logo" />
            </div>

              <h2>TalentDesk</h2>
              <p>HR Management Workspace</p>

              <div className="about-details">
                <div>
                  <span>Application</span>
                  <strong>TalentDesk</strong>
                </div>

                <div>
                  <span>Version</span>
                  <strong>1.0.0</strong>
                </div>

                <div>
                  <span>Platform</span>
                  <strong>Web Application</strong>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>
            Manage your account, preferences and application settings.
          </p>
        </div>
      </div>

      <div className="settings-layout">
        <aside className="settings-navigation">
          <h3>GENERAL</h3>

          {sections.map((section) => {
            const Icon = section.icon;
            const isActive = activeSection === section.label;

            return (
              <button
                type="button"
                key={section.label}
                className={`settings-nav-item ${
                  isActive ? "active" : ""
                }`}
                onClick={() => setActiveSection(section.label)}
              >
                <Icon size={19} strokeWidth={1.8} />

                <span>{section.label}</span>

                <ChevronRight size={16} className="settings-nav-arrow" />
              </button>
            );
          })}
        </aside>

        <main className="settings-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default Settings;
