function StatCard({ label, value, theme = 'blue' }) {
  return (
    <article className={`stat-card stat-${theme}`}>
      <p>{label}</p>
      <strong>{value}</strong>
    </article>
  );
}

export default StatCard;