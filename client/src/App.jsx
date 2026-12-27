import { useState } from "react";
import api from "./services/api";
import AuthPage from "./pages/AuthPages.jsx";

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
    <main className="card">
      <h1>Welcome, {user.name}</h1>

      <p>Signed in as {user.email}</p>

      <button onClick={logout}>
        Sign out
      </button>
    </main>
  );
}