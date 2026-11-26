import React from "react";

function StatsCard({ title, value, icon: Icon, color }) {
  return (
    <div className="stats-card">
      <div className={`stats-icon ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

export default StatsCard;
