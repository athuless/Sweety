import { useState } from "react";
import { Droplet } from "lucide-react";
import api from "../services/api";

export default function AuthPage({ onLogin }) {
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    const form = new FormData(event.currentTarget);

    const credentials = {
      email: email.trim(),
      password: form.get("password")
    };

    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (register) {
        await api.post("/auth/register", {
          ...credentials,
          name: form.get("name").trim()
        });

        setRegister(false);
        setNotice("Account created. Sign in with your new password.");

      } else {
        const { data } = await api.post("/auth/login", credentials);

        onLogin(data);
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not connect. Please try again."
      );

    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    setRegister(!register);
    setError("");
    setNotice("");
  }

  return (
    <main className="card">
      <div className="brand">
        <Droplet fill="currentColor" />
        Sweety
      </div>

      <h1>
        {register ? "Create your account" : "Welcome back"}
      </h1>

      <p>
        {register
          ? "Start tracking your blood glucose."
          : "Sign in to view your readings and reports."}
      </p>

      <form key={String(register)} onSubmit={submit}>

        {register && (
          <label>
            Full name
            <input
              name="name"
              autoComplete="name"
              placeholder="Enter your name"
              required
            />
          </label>
        )}

        <label>
          Email address
          <input
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            name="password"
            type="password"
            placeholder="Enter your password"
            required
            minLength={register ? 8 : undefined}
            autoComplete={
              register ? "new-password" : "current-password"
            }
          />
        </label>

        {register && (
          <small>Use at least 8 characters.</small>
        )}

        {error && (
          <span role="alert">{error}</span>
        )}

        {notice && (
          <span role="status">{notice}</span>
        )}

        <button type="submit" disabled={busy}>
          {busy
            ? "Please wait..."
            : register
              ? "Create account"
              : "Sign in"}
        </button>

      </form>

      <button
        className="switch"
        onClick={switchMode}
        disabled={busy}
      >
        {register
          ? "Already registered? Sign in"
          : "New to Sweety? Create an account"}
      </button>
    </main>
  );
}