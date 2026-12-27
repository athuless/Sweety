import { useState } from "react";

import api from "./services/api.js";

import AuthPage from "./pages/AuthPages.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Sidebar from "./components/Sidebar.jsx";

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

  // Authenticated application layout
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
          <main>
            <h1>Readings</h1>
            <p>This page is coming soon.</p>
          </main>
        )}

        {/* Reports page */}

        {activePage === "reports" && (
          <main>
            <h1>Reports</h1>
            <p>This page is coming soon.</p>
          </main>
        )}
      </div>
    </div>
  );
}