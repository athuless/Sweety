import { useState } from "react";
import { Trash2 } from "lucide-react";
import api from "../services/api.js";

export default function DeleteModal({
  reading,
  label,
  date,
  onClose,
  onDeleted,
  onLogout,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      // Delete the selected reading
      await api.delete(`/readings/${reading.id}`);

      // Refresh dashboard
      onDeleted();

    } catch (err) {
      if (err.response?.status === 401) {
        return onLogout();
      }

      setError(
        err.response?.data?.message ||
        "Could not delete reading. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay">
      <section
        className="reading-modal delete-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        aria-describedby="delete-description"
      >
        <div className="delete-icon">
          <Trash2 size={28} />
        </div>

        <h2 id="delete-title">
          Delete reading?
        </h2>

        <p id="delete-description">
          Are you sure you want to delete this reading?
          This action cannot be undone.
        </p>

        <div className="delete-details">
          <p>{label}</p>
          <p>{date}</p>

          <strong>
            {reading.glucoseMgDl} mg/dL
          </strong>
        </div>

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
            autoFocus
          >
            Cancel
          </button>

          <button
            type="button"
            className="confirm-delete"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete reading"}
          </button>
        </div>
      </section>
    </div>
  );
}