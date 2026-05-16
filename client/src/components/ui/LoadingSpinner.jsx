export default function LoadingSpinner() {
  return (
    <div className="spinner-wrapper" role="status" aria-label="Loading dashboard data">
      <div className="spinner" aria-hidden="true" />
      <p>Loading data...</p>
    </div>
  );
}
