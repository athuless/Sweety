import { useState } from "react";
import api from "../services/api.js";

export default function ReadingModal({
  date,
  timeSlot,
  label,
  onClose,
  onSaved,
  onLogout
}) {
  const [glucose, setGlucose] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const value = Number(glucose);

    // Validate glucose value
    if (!glucose.trim()) {
      return setError("Please enter a glucose value.");
    }

    if (
      !Number.isInteger(value) ||
      value < 40 ||
      value > 600
    ) {
      return setError(
        "Enter a whole number between 40 and 600 mg/dL."
      );
    }

    try {
      setLoading(true);

      // Save reading to the database
      await api.post("/readings", {
        readingDate: date,
        timeSlot,
        glucoseMgDl: value
      });

      onSaved();

    } catch (err) {
      if (err.response?.status === 401) {
        return onLogout();
      }

      setError(
        err.response?.data?.message ||
        "Could not save reading. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay">
      <section
        className="reading-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <h2 id="modal-title">Add reading</h2>

        <p>{label}</p>
        <p>{date}</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="glucose">
            Glucose level (mg/dL)
          </label>

          <input
            id="glucose"
            type="number"
            placeholder="Enter glucose value"
            value={glucose}
            onChange={(event) => setGlucose(event.target.value)}
            min="40"
            max="600"
            step="1"
            required
            autoFocus
          />

          {error && (
            <p className="modal-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-button"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save reading"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}