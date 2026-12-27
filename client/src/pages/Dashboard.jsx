import { useEffect, useState } from "react";
import { Droplet } from "lucide-react";

import api from "../services/api.js";
import StatCard from "../components/StatCard.jsx";

import "../styles/dashboard.css";

const slots = {
  morning_fasting: "Morning (fasting)",
  after_breakfast: "After breakfast",
  after_lunch: "After lunch",
  after_dinner: "After dinner"
};

export default function Dashboard({ user, onLogout }) {

  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Kolkata"
  });

  const [date, setDate] = useState(today);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  // Fetch daily report whenever the selected date changes
  useEffect(() => {
    const controller = new AbortController();

    api.get("/reports/daily", {
      params: { date },
      signal: controller.signal
    })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setReport(data);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;

        if (err.response?.status === 401) {
          return onLogout();
        }

        setError("Could not load readings.");
      });

    return () => controller.abort();

  }, [date, retry, onLogout]);

  // Handle date selection
  function changeDate(event) {
    const next = event.target.value;

    if (!next || next > today || next === date) return;

    setError("");
    setReport(null);
    setDate(next);
  }

  return (
    <main className="dashboard">

      {/* Header */}

      <header>
        <strong className="logo">
          <Droplet fill="currentColor" />
          Sweety
        </strong>

        <button onClick={onLogout}>
          Sign out
        </button>
      </header>

      {/* Welcome section */}

      <section className="heading">
        <div>
          <p>Welcome, {user.name}</p>
          <h1>Daily overview</h1>
        </div>

        <input
          aria-label="Report date"
          type="date"
          value={date}
          max={today}
          onChange={changeDate}
        />
      </section>

      {/* Loading and error handling */}

      {error ? (
        <div role="alert">
          {error}

          <button
            onClick={() => {
              setError("");
              setRetry(n => n + 1);
            }}
          >
            Retry
          </button>
        </div>

      ) : !report ? (

        <p role="status">Loading readings...</p>

      ) : (

        <>
          {/* Statistics cards */}

          <section className="stats">

            <StatCard
              label="Average"
              value={report.average?.toFixed(1)}
            />

            <StatCard
              label="Highest"
              value={report.highest}
            />

            <StatCard
              label="Lowest"
              value={report.lowest}
            />

            <StatCard
              label="Readings"
              value={report.count}
              unit="/ 4"
            />

          </section>

          {/* Daily glucose readings */}

          <section className="log">

            <h2>Glucose readings</h2>

            {report.count === 0 && (
              <p>No readings recorded for this date.</p>
            )}

            {Object.entries(slots).map(([key, label]) => {

              const reading = report.readings.find(
                r => r.timeSlot === key
              );

              return (
                <div key={key} className="slot">

                  <span>{label}</span>

                  {reading ? (
                    <strong>
                      {reading.glucoseMgDl} mg/dL
                    </strong>
                  ) : (
                    <small>Not recorded</small>
                  )}

                </div>
              );
            })}

          </section>
        </>
      )}
    </main>
  );
}