import { useState } from "react";

import api from "./services/api.js";

import AuthPage from "./pages/AuthPages.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Readings from "./pages/Readings.jsx";
import Reports from "./pages/Reports.jsx";

export default function App() {
  // Authentication state
  const [user, setUser] = useState(null);

  // Navigation state
  const [activePage, setActivePage] = useState("dashboard");

  // Handle login
  function login({ token, user }) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;

    setUser(user);
    setActivePage("dashboard");
  }

  // Handle logout
  function logout() {
    delete api.defaults.headers.common.Authorization;

    setUser(null);
    setActivePage("dashboard");
  }

  // Show authentication page
  if (!user) {
    return <AuthPage onLogin={login} />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        activePage={activePage}
        onNavigate={setActivePage}
        onLogout={logout}
      />

      <div className="page-content">
        {/* Dashboard */}

        {activePage === "dashboard" && (
          <Dashboard
            user={user}
            onLogout={logout}
          />
        )}

        {/* Readings page */}

        {activePage === "readings" && (
          <Readings onLogout={logout} />
        )}

        {/* Reports page */}

        {activePage === "reports" && (
          <Reports onLogout={logout} />
        )}
      </div>
    </div>
  );
}