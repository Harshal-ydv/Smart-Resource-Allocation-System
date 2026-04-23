export default function StatsBar({ stats }) {
  const cards = [
    ['Total Active', stats.total - stats.resolved],
    ['Critical', stats.critical],
    ['Avg Response Time', `${stats.avg_response_time || 0} min`],
    ['Resolved Today', stats.resolved],
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4">
      {cards.map(([label, value]) => (
        <div key={label} className="bg-bgCard border border-white/10 rounded-lg p-3">
          <p className="text-xs text-textMuted">{label}</p>
          <p className="text-xl font-heading">{value}</p>
        </div>
      ))}
    </div>
  );
}
