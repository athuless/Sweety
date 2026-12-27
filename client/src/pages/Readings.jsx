import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import api from "../services/api.js";
import ReadingModal from "../components/ReadingModal.jsx";
import DeleteModal from "../components/DeleteModal.jsx";

import "../styles/dashboard.css";

// Available time slots
const slots = {
  morning_fasting: "Morning (fasting)",
  after_breakfast: "After breakfast",
  after_lunch: "After lunch",
  after_dinner: "After dinner",
};

const pageSize = 10;

const emptyFilters = {
  from: "",
  to: "",
  slot: "",
};

export default function Readings({ onLogout }) {
  // Component states
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [action, setAction] = useState(null);

  // Fetch reading history
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    api
      .get("/readings", { signal })
      .then(({ data }) => {
        if (!signal.aborted) {
          setRows(data.readings);
        }
      })
      .catch((err) => {
        if (signal.aborted) return;

        if (err.response?.status === 401) {
          return onLogout();
        }

        setError("Could not load reading history.");
      });

    return () => controller.abort();
  }, [revision, onLogout]);

  // Refresh after editing or deleting
  function refresh() {
    setAction(null);
    setRows(null);
    setError("");
    setRevision((n) => n + 1);
  }

  // Update filters and reset pagination
  function applyFilters(next) {
    setFilters(next);
    setPage(1);
  }

  const { from, to, slot } = filters;

  // Validate date range
  const invalidRange = from && to && from > to;

  // Filter readings
  const matches = (rows ?? []).filter(
    (r) =>
      (!from || r.readingDate >= from) &&
      (!to || r.readingDate <= to) &&
      (!slot || r.timeSlot === slot)
  );

  // Pagination
  const pages = Math.max(
    1,
    Math.ceil(matches.length / pageSize)
  );

  const current = Math.min(page, pages);
  const start = (current - 1) * pageSize;

  const reading = action?.reading;

  return (
    <main className="dashboard history">
      <h1>Reading history</h1>

      <section className="log">
        {/* Filters */}

        <div className="history-filters">
          <label>
            From

            <input
              type="date"
              value={from}
              onChange={(e) =>
                applyFilters({
                  ...filters,
                  from: e.target.value,
                })
              }
            />
          </label>

          <label>
            To

            <input
              type="date"
              value={to}
              onChange={(e) =>
                applyFilters({
                  ...filters,
                  to: e.target.value,
                })
              }
            />
          </label>

          <label>
            Time slot

            <select
              value={slot}
              onChange={(e) =>
                applyFilters({
                  ...filters,
                  slot: e.target.value,
                })
              }
            >
              <option value="">All slots</option>

              {Object.entries(slots).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <button onClick={() => applyFilters(emptyFilters)}>
            Clear filters
          </button>
        </div>

        {/* Loading and error handling */}

        {error ? (
          <p role="alert">
            {error}

            <button onClick={refresh}>
              Retry
            </button>
          </p>
        ) : !rows ? (
          <p role="status">Loading readings...</p>
        ) : invalidRange ? (
          <p role="alert">
            Choose an end date on or after the start date.
          </p>
        ) : !matches.length ? (
          <p>
            {rows.length
              ? "No readings match these filters."
              : "No readings yet."}
          </p>
        ) : (
          <>
            {/* Reading history table */}

            <div className="history-table">
              <table aria-label="Glucose reading history">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time slot</th>
                    <th>mg/dL</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {matches
                    .slice(start, start + pageSize)
                    .map((r) => (
                      <tr key={r.id}>
                        <td>{r.readingDate}</td>

                        <td>{slots[r.timeSlot]}</td>

                        <td>
                          <strong>{r.glucoseMgDl}</strong>
                        </td>

                        <td>
                          <div className="reading-actions">
                            {/* Edit button */}

                            <button
                              className="edit-button"
                              aria-label={`Edit ${slots[r.timeSlot]} on ${r.readingDate}`}
                              onClick={() =>
                                setAction({
                                  type: "edit",
                                  reading: r,
                                })
                              }
                            >
                              <Pencil size={17} />
                            </button>

                            {/* Delete button */}

                            <button
                              className="delete-button"
                              aria-label={`Delete ${slots[r.timeSlot]} on ${r.readingDate}`}
                              onClick={() =>
                                setAction({
                                  type: "delete",
                                  reading: r,
                                })
                              }
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}

            <div className="history-pages">
              <button
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
              >
                Previous
              </button>

              <span aria-live="polite">
                Page {current} of {pages} · {matches.length} readings
              </span>

              <button
                disabled={current === pages}
                onClick={() => setPage(current + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </section>

      {/* Edit reading modal */}

      {action?.type === "edit" && (
        <ReadingModal
          reading={reading}
          date={reading.readingDate}
          timeSlot={reading.timeSlot}
          label={slots[reading.timeSlot]}
          onClose={() => setAction(null)}
          onSaved={refresh}
          onLogout={onLogout}
        />
      )}

      {/* Delete confirmation modal */}

      {action?.type === "delete" && (
        <DeleteModal
          reading={reading}
          date={reading.readingDate}
          label={slots[reading.timeSlot]}
          onClose={() => setAction(null)}
          onDeleted={refresh}
          onLogout={onLogout}
        />
      )}
    </main>
  );
}