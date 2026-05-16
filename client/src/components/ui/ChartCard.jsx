export default function ChartCard({ title, subtitle, children, fullWidth = false, height }) {
  const wrapClass = fullWidth ? 'chart-item chart-item--full-width' : 'chart-item';
  const style = height ? { '--chart-height': `${height}px` } : undefined;

  return (
    <div className={wrapClass} style={style}>
      <section>
        <h3 className="chart-card__title">{title}</h3>
        {subtitle ? <p className="chart-card__subtitle">{subtitle}</p> : null}
        <div className="chart-card__body">{children}</div>
      </section>
    </div>
  );
}
