export default function DashboardSection({ title, description, children }) {
  return (
    <section className="dashboard-section">
      <header className="dashboard-section__header">
        <h2 className="dashboard-section__title">{title}</h2>
        {description ? <p className="dashboard-section__desc">{description}</p> : null}
      </header>
      <div className="chart-grid">{children}</div>
    </section>
  );
}
