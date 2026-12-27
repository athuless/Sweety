export default function StatCard({
  label,
  value,
  unit = "mg/dL"
}) {
  return (
    <article className="stat">
      <span>{label}</span>

      <div>
        <strong>{value ?? "—"}</strong>
        <small> {unit}</small>
      </div>
    </article>
  );
}