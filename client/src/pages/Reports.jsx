import { useEffect, useState } from "react";
import { FileText } from "lucide-react";

import api from "../services/api.js";
import StatCard from "../components/StatCard.jsx";

import "../styles/dashboard.css";

// Human-readable time slot labels
const slotLabels = {
  morning_fasting: "Morning (fasting)",
  after_breakfast: "After breakfast",
  after_lunch: "After lunch",
  after_dinner: "After dinner",
};

const reportTypes = [
  {
    id: "daily",
    label: "Daily",
  },
  {
    id: "month-to-date",
    label: "Month to date",
  },
  {
    id: "monthly",
    label: "Previous month",
  },
];

export default function Reports({ onLogout }) {
  const [today] = useState(() =>
    new Date().toLocaleDateString("sv-SE", {
      timeZone: "Asia/Kolkata",
    }),
  );

  // Report states
  const [date, setDate] = useState(today);
  const [reportType, setReportType] = useState("daily");
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  // Fetch selected report
  useEffect(() => {
    const controller = new AbortController();

    api
      .get(`/reports/${reportType}`, {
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

        if (err.response?.status === 401) {
          return onLogout();
        }

        setError("Could not load report.");
      });

    return () => controller.abort();
  }, [date, reportType, retry, onLogout]);

  // Change report type
  function changeReportType(type) {
    if (type === reportType) return;

    setReport(null);
    setError("");
    setReportType(type);
  }

  // Change reference date
  function changeDate(event) {
    const next = event.target.value;

    if (!next || next > today || next === date) return;

    setReport(null);
    setError("");
    setDate(next);
  }

  // Format dates for display
  function formatDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <main className="dashboard reports">
      {/* Page heading */}

      <section className="heading">
        <div>
          <h1>Reports</h1>
          <p>Review your glucose statistics over time.</p>
        </div>

        <input
          type="date"
          aria-label="Report reference date"
          value={date}
          max={today}
          onChange={changeDate}
        />
      </section>

      {/* Report navigation */}

      <div className="report-tabs">
        {reportTypes.map((type) => (
          <button
            key={type.id}
            type="button"
            className={
              reportType === type.id ? "report-tab active" : "report-tab"
            }
            aria-pressed={reportType === type.id}
            onClick={() => changeReportType(type.id)}
          >
            {type.label}
          </button>
        ))}
      </div>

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
        <p role="status">Loading report...</p>
      ) : (
        <>
          {/* Reporting period */}

          <section className="report-period">
            <FileText size={24} />

            <div>
              <small>Reporting period</small>

              <h2>
                {reportType === "daily"
                  ? formatDate(report.date)
                  : `${formatDate(report.startDate)} – ${formatDate(report.endDate)}`}
              </h2>
            </div>
          </section>

          {/* Report statistics */}

          <section className="stats">
            <StatCard label="Average" value={report.average?.toFixed(1)} />

            <StatCard label="Highest" value={report.highest} />

            <StatCard label="Lowest" value={report.lowest} />

            <StatCard
              label="Readings"
              value={report.count}
              unit={reportType === "daily" ? "/ 4" : ""}
            />
          </section>

          {/* Individual daily readings */}

          {reportType === "daily" && report.count > 0 && (
            <section className="log">
              <h2>Glucose readings</h2>

              {report.readings.map((r) => (
                <div className="slot" key={r.id}>
                  <span>{slotLabels[r.timeSlot]}</span>

                  <strong>{r.glucoseMgDl} mg/dL</strong>
                </div>
              ))}
            </section>
          )}

          {/* Empty report */}

          {report.count === 0 && (
            <section className="log">
              <p>No glucose readings recorded during this period.</p>
            </section>
          )}
        </>
      )}
    </main>
  );
}
