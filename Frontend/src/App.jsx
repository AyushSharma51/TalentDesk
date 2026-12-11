
import { useState, useEffect } from "react";
import "./App.css";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import Dashboard from "./pages/Dashboard";
import Companies from "./pages/Companies";
import UsersPage from "./pages/Users";
import Login from "./pages/Login";
import Jobs from "./pages/jobs";
import Applicants from "./pages/Applicants";
import ApplicantDetails from "./pages/ApplicantDetails";
import Interviews from "./pages/Interviews";
import Enquiries from "./pages/Enquiries";
import Settings from "./pages/Settings";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

// Determine the initial company selection for the logged-in user.
function getInitialSelectedCompany(user) {
  if (user.global_role === "super_admin") {
    return "";
  }

  const defaultAssignment = user.company_assignments?.find(
    (assignment) =>
      assignment.is_active &&
      ["admin", "hr"].includes(assignment.role)
  );

  return String(defaultAssignment?.company_id || "");
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  const [selectedApplicantId, setSelectedApplicantId] = useState(null);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  // Apply the selected theme.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Verify the user's existing authentication session.
  useEffect(() => {
    async function verifyAuthentication() {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setIsCheckingAuth(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Authentication failed.");
        }

        const user = await response.json();

        setCurrentUser(user);
        setSelectedCompany(getInitialSelectedCompany(user));
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Authentication verification failed:", error);

        localStorage.removeItem("access_token");
        setCurrentUser(null);
        setSelectedCompany("");
        setIsAuthenticated(false);
      } finally {
        setIsCheckingAuth(false);
      }
    }

    verifyAuthentication();
  }, []);

  // Refresh the user profile after a successful login.
  async function handleLoginSuccess() {
    setActivePage("Dashboard");
    setSelectedApplicantId(null);
    setIsMobileSidebarOpen(false);

    const token = localStorage.getItem("access_token");

    if (!token) {
      setIsAuthenticated(false);
      setSelectedCompany("");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to retrieve user profile.");
      }

      const freshUser = await response.json();

      setCurrentUser(freshUser);
      setSelectedCompany(getInitialSelectedCompany(freshUser));
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Failed to refresh user profile:", error);

      localStorage.removeItem("access_token");
      setCurrentUser(null);
      setSelectedCompany("");
      setIsAuthenticated(false);
    }
  }

  // Log out the current user.
  function handleLogout() {
    localStorage.removeItem("access_token");

    setCurrentUser(null);
    setSelectedCompany("");
    setIsAuthenticated(false);
    setActivePage("Dashboard");
    setSelectedApplicantId(null);
    setIsMobileSidebarOpen(false);
  }

  // Handle sidebar navigation.
  function handlePageChange(page) {
    setActivePage(page);
    setSelectedApplicantId(null);
    setIsMobileSidebarOpen(false);
  }

  // Return to the applicants listing.
  function handleBackToApplicants() {
    setSelectedApplicantId(null);
  }

  // Toggle between light and dark themes.
  function handleToggleTheme() {
    setTheme((currentTheme) =>
      currentTheme === "light" ? "dark" : "light"
    );
  }

  // Show authentication loading screen.
  if (isCheckingAuth) {
    return (
      <div className="auth-loading">
        Verifying your session...
      </div>
    );
  }

  // Show login screen when unauthenticated.
  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={handlePageChange}
        isMobileOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        currentUser={currentUser}
        selectedCompany={selectedCompany}
        theme={theme}
      />

      <div className="main-area">
        {/* Top navigation */}
        <Topbar
          onLogout={handleLogout}
          currentUser={currentUser}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          activePage={activePage}
          onMenuClick={() => setIsMobileSidebarOpen(true)}
        />

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <Dashboard
            currentUser={currentUser}
            selectedCompany={selectedCompany}
            setSelectedCompany={setSelectedCompany}
          />
        )}

        {/* Companies */}
        {activePage === "Companies" && (
          <Companies />
        )}

        {/* Users */}
        {activePage === "Users" && (
          <UsersPage currentUser={currentUser} />
        )}

        {/* Jobs */}
        {activePage === "Jobs" && (
          <Jobs currentUser={currentUser} />
        )}

        {/* Applicants */}
        {activePage === "Applicants" && (
          selectedApplicantId ? (
            <ApplicantDetails
              applicantId={selectedApplicantId}
              onBack={handleBackToApplicants}
            />
          ) : (
            <Applicants
              currentUser={currentUser}
              onViewApplicant={setSelectedApplicantId}
            />
          )
        )}

        {/* Interviews */}
        {activePage === "Interviews" && (
          <Interviews currentUser={currentUser} selectedCompany={selectedCompany} />
        )}

        {/* Enquiries */}
        {activePage === "Enquiries" && (
          <Enquiries
            currentUser={currentUser}
            selectedCompany={selectedCompany}
          />
        )}

        {/* Settings */}
        {activePage === "Settings" && (
          <Settings
            currentUser={currentUser}
            theme={theme}
            onToggleTheme={handleToggleTheme}
          />
        )}
      </div>
    </div>
  );
}

export default App;
