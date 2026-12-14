function StatCard({ icon, title, value, unit }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">
        {icon}
      </div>

      <div className="stat-info">
        <p>{title}</p>
        <h2>
          {value} <span>{unit}</span>
        </h2>
      </div>
    </div>
  );
}

export default StatCard;