export default function VolunteerCard({ volunteer }) {
  return (
    <div className="bg-bgCard border border-white/10 rounded-lg p-3">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold">{volunteer.name}</h4>
        <span className={`text-xs ${volunteer.availability ? 'text-accentGreen' : 'text-accentRed'}`}>{volunteer.availability ? 'Available' : 'Busy'}</span>
      </div>
      <p className="text-xs text-textMuted mt-1">{volunteer.city}</p>
      <div className="flex gap-1 mt-2 flex-wrap">{(volunteer.skills || []).map((s) => <span className="px-2 py-1 bg-bgSurface rounded text-xs" key={s}>{s}</span>)}</div>
      <p className="text-xs mt-2">Reliability {volunteer.reliability_score} • Done {volunteer.tasks_completed}</p>
    </div>
  );
}
