import { Link } from 'react-router-dom';
import PriorityBadge from './PriorityBadge';

export default function IncidentCard({ incident }) {
  const border = { CRITICAL: 'border-accentRed', HIGH: 'border-accentOrange', MEDIUM: 'border-accentYellow', LOW: 'border-accentGreen' }[incident.priority_label] || 'border-slate-500';
  return (
    <Link to={`/incidents/${incident.id}`} className={`block bg-bgCard border-l-4 ${border} rounded-lg p-3 hover:bg-bgSurface transition`}>
      <div className="flex justify-between items-start gap-2">
        <div>
          <p className="text-sm font-medium">{incident.summary || incident.caption}</p>
          <p className="text-xs text-textMuted">{incident.city} | {incident.need_type}</p>
        </div>
        <PriorityBadge label={incident.priority_label} score={incident.priority_score} />
      </div>
      <div className="mt-2 text-xs text-textMuted">{incident.status} | {incident.people_affected} people</div>
    </Link>
  );
}
