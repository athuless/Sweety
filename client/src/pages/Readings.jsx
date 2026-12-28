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

  const [total, setTotal] = useState(0);
  const { from, to, slot } = filters;
  const invalidRange = Boolean(from && to && from > to);
  const pages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    if (invalidRange) return;
    const controller = new AbortController();
    const { signal } = controller;
    api.get("/readings", { signal, params: { ...filters, page, limit: pageSize } })
      .then(({ data }) => {
        if (signal.aborted) return;
        // Deleting the last row of a page can move us back one page.
        if (page > Math.max(1, data.totalPages)) {
          setPage(Math.max(1, data.totalPages));
          return;
        }
        setRows(data.readings);
        setTotal(data.total);
      })
      .catch(err => {
        if (signal.aborted) return;
        if (err.response?.status === 401) return onLogout();
        setError("Could not load reading history.");
      });
    return () => controller.abort();
  }, [filters, invalidRange, page, revision, onLogout]);

  function refresh() {
    setAction(null);
    setRows(null);
    setError("");
    setRevision(n => n + 1);
  }

  function changePage(next) {
    setRows(null);
    setError("");
    setPage(next);
  }

  function applyFilters(next) {
    if (next === filters && page === 1) return;
    setFilters(next);
    changePage(1);
  }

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
        ) : !rows && !invalidRange ? (
          <p role="status">Loading readings...</p>
        ) : invalidRange ? (
          <p role="alert">
            Choose an end date on or after the start date.
          </p>
        ) : !rows.length ? (
          <p>
            {from || to || slot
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
                  {rows.map((r) => (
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
                disabled={page === 1}
                onClick={() => changePage(page - 1)}
              >
                Previous
              </button>

              <span aria-live="polite">
                Page {page} of {pages} · {total} readings
              </span>

              <button
                disabled={page === pages}
                onClick={() => changePage(page + 1)}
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