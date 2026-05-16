import { useDashboard } from '../../context/DashboardContext.jsx';
import { truncate } from '../../utils/chartHelpers.js';

export default function InsightPreviewTable() {
  const { insights } = useDashboard();
  if (!insights?.length) return null;

  const rows = insights.slice(0, 8);

  return (
    <div className="insight-table-wrap">
      <table className="insight-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Sector</th>
            <th>Country</th>
            <th>Intensity</th>
            <th>Likelihood</th>
            <th>Relevance</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td className="insight-table__title" title={row.title}>
                {truncate(row.title, 56)}
              </td>
              <td>{row.sector || '—'}</td>
              <td>{row.country || '—'}</td>
              <td>{row.intensity ?? '—'}</td>
              <td>{row.likelihood ?? '—'}</td>
              <td>{row.relevance ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="insight-table__note">
        Showing {rows.length} of {insights.length} matching records. Use filters to narrow results.
      </p>
    </div>
  );
}
