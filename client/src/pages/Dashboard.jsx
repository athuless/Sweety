import { useEffect, useState } from "react";
import { Droplet, Pencil, Trash2 } from "lucide-react";

import api from "../services/api.js";
import StatCard from "../components/StatCard.jsx";
import ReadingModal from "../components/ReadingModal.jsx";
import DeleteModal from "../components/DeleteModal.jsx";

import "../styles/dashboard.css";

// Available reading time slots
const slots = {
  morning_fasting: "Morning (fasting)",
  after_breakfast: "After breakfast",
  after_lunch: "After lunch",
  after_dinner: "After dinner",
};

export default function Dashboard({ user, onLogout }) {
  // Get today's date in Indian time
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Kolkata",
  });

  // Dashboard states
  const [date, setDate] = useState(today);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [readingToDelete, setReadingToDelete] = useState(null);

  // Fetch daily report whenever the date or retry changes
  useEffect(() => {
    const controller = new AbortController();

    api
      .get("/reports/daily", {
        params: { date },
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setReport(data);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;

        // Handle expired token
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

    setSelectedSlot(null);
    setReadingToDelete(null);
    setError("");
    setReport(null);
    setDate(next);
  }

  // Refresh dashboard after adding or editing a reading
  function handleReadingSaved() {
    setSelectedSlot(null);
    setReport(null);
    setError("");
    setRetry((n) => n + 1);
  }

  // Refresh dashboard after deleting a reading
  function handleReadingDeleted() {
    setReadingToDelete(null);
    setReport(null);
    setError("");
    setRetry((n) => n + 1);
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
              setRetry((n) => n + 1);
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
                (r) => r.timeSlot === key
              );

              return (
                <div key={key} className="slot">
                  <span>{label}</span>

                  {reading ? (
                    <div className="reading-actions">
                      {/* Glucose value */}

                      <strong>
                        {reading.glucoseMgDl} mg/dL
                      </strong>

                      {/* Edit button */}

                      <button
                        type="button"
                        className="edit-button"
                        aria-label={`Edit ${label} reading`}
                        title="Edit reading"
                        onClick={() => setSelectedSlot(key)}
                      >
                        <Pencil size={17} />
                      </button>

                      {/* Delete button */}

                      <button
                        type="button"
                        className="delete-button"
                        aria-label={`Delete ${label} reading`}
                        title="Delete reading"
                        onClick={() =>
                          setReadingToDelete(reading)
                        }
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="add-reading"
                      aria-label={`Add reading for ${label}`}
                      onClick={() => setSelectedSlot(key)}
                    >
                      + Add
                    </button>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}

      {/* Add and edit reading modal */}

      {selectedSlot && report && (
        <ReadingModal
          key={selectedSlot}
          date={date}
          timeSlot={selectedSlot}
          label={slots[selectedSlot]}
          reading={report.readings.find(
            (r) => r.timeSlot === selectedSlot
          )}
          onClose={() => setSelectedSlot(null)}
          onSaved={handleReadingSaved}
          onLogout={onLogout}
        />
      )}

      {/* Delete confirmation modal */}

      {readingToDelete && (
        <DeleteModal
          reading={readingToDelete}
          date={date}
          label={slots[readingToDelete.timeSlot]}
          onClose={() => setReadingToDelete(null)}
          onDeleted={handleReadingDeleted}
          onLogout={onLogout}
        />
      )}
    </main>
  );
}