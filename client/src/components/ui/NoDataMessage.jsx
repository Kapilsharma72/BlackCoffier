export default function NoDataMessage() {
  return (
    <div className="no-data-message" role="status" aria-label="No data available">
      <span className="no-data-message__icon" aria-hidden="true">📭</span>
      <p className="no-data-message__title">No data found</p>
      <p className="no-data-message__subtitle">
        Try adjusting or clearing the active filters to see results.
      </p>
    </div>
  );
}
