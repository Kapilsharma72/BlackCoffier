import { useDashboard } from '../../context/DashboardContext.jsx';

function Navbar() {
  const { insights } = useDashboard();
  const totalCount = insights ? insights.length : 0;

  return (
    <nav className="navbar" role="banner">
      <span className="navbar__title">Blackcoffer Insights Dashboard</span>
      <span className="navbar__meta">
        {totalCount.toLocaleString()} {totalCount === 1 ? 'record' : 'records'}
      </span>
    </nav>
  );
}

export default Navbar;
