import { useEffect, useState } from "react";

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

  // Session status
  const [status, setStatus] = useState("checking");

  // Restore session when the application loads
  useEffect(() => {
    if (status !== "checking") return;

    const controller = new AbortController();
    const { signal } = controller;

    api
      .get("/auth/me", { signal })
      .then(({ data }) => {
        if (signal.aborted) return;

        setUser(data.user);
        setStatus("ready");
      })
      .catch((err) => {
        if (signal.aborted) return;

        setUser(null);

        if (err.response?.status === 401) {
          setStatus("ready");
        } else {
          setStatus("error");
        }
      });

    return () => controller.abort();
  }, [status]);

  // Handle successful login
  function login({ user }) {
    setUser(user);
    setActivePage("dashboard");
  }

  // Clear frontend session
  function endSession() {
    setUser(null);
    setActivePage("dashboard");
    setStatus("ready");
  }

  // Logout and remove authentication cookie
  async function logout() {
    setStatus("signingOut");

    try {
      await api.post("/auth/logout");

      endSession();
    } catch {
      setStatus("logoutError");
    }
  }

  // Checking existing session
  if (status === "checking") {
    return <p>Checking session...</p>;
  }

  // Logout loading state
  if (status === "signingOut") {
    return <p>Signing out...</p>;
  }

  // Handle connection failure
  if (status === "error") {
    return (
      <div className="card">
        <p>Could not check your session.</p>

        <button onClick={() => setStatus("checking")}>
          Retry
        </button>
      </div>
    );
  }

  // Handle logout failure
  if (status === "logoutError") {
    return (
      <div className="card">
        <p>Could not sign out. Please try again.</p>

        <button onClick={logout}>
          Retry sign out
        </button>
      </div>
    );
  }

  // Show authentication page
  if (!user) {
    return <AuthPage onLogin={login} />;
  }

  // Authenticated application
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
            onLogout={endSession}
          />
        )}

        {/* Readings page */}

        {activePage === "readings" && (
          <Readings onLogout={endSession} />
        )}

        {/* Reports page */}

        {activePage === "reports" && (
          <Reports onLogout={endSession} />
        )}
      </div>
    </div>
  );
}