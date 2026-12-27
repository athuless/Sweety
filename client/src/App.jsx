import { useState } from "react";

import api from "./services/api.js";
import AuthPage from "./pages/AuthPages.jsx";
import Dashboard from "./pages/Dashboard.jsx";

export default function App() {
  const [user, setUser] = useState(null);

  function login({ token, user }) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;

    setUser(user);
  }

  function logout() {
    delete api.defaults.headers.common.Authorization;

    setUser(null);
  }

  if (!user) {
    return <AuthPage onLogin={login} />;
  }

  return (
    <Dashboard
      user={user}
      onLogout={logout}
    />
  );
}