import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import PriorityBadge from '../components/PriorityBadge';

export default function IncidentDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [incident, setIncident] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/api/incidents/${id}`);
        setIncident(data);
      } catch {}
    })();
  }, [id]);

  const findVolunteers = async () => {
    try {
      const { data } = await api.post(`/api/incidents/${id}/assign`);
      setIncident((prev) => ({ ...prev, ...data.incident, volunteer: data.assignment.assigned }));
    } catch {}
  };

  if (!incident) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <button onClick={() => nav(-1)} className="text-sm text-accentBlue">← Back</button>
      <div className="bg-bgCard border border-white/10 rounded-xl p-5 mt-3">
        <h2 className="font-heading text-3xl">{incident.need_type} - {incident.summary}</h2>
        <div className="mt-3"><PriorityBadge label={incident.priority_label} score={incident.priority_score} /></div>
        {incident.image_url && <img src={incident.image_url} alt="incident" className="w-full h-72 object-cover rounded-lg mt-4" />}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm mt-4">
          <div>City: {incident.city}</div><div>Severity: {incident.severity}</div><div>People: {incident.people_affected}</div>
          <div>Status: {incident.status}</div><div>Response: {incident.response_time_minutes || '-'} min</div><div>Reported: {new Date(incident.created_at).toLocaleString()}</div>
        </div>
        <div className="mt-4 p-3 bg-bgSurface rounded">AI Insight: {incident.urgency_reason}</div>
        {incident.volunteer && <div className="mt-4 p-3 border border-white/10 rounded">Assigned Volunteer: {incident.volunteer.name} ({incident.volunteer.phone?.slice(0,6)}****)</div>}
        {incident.status === 'reported' && <button onClick={findVolunteers} className="mt-4 bg-accentBlue text-black px-4 py-2 rounded">Find Volunteers</button>}
        {incident.proof_image_url && <img src={incident.proof_image_url} alt="proof" className="w-full h-56 object-cover rounded-lg mt-4" />}
      </div>
    </div>
  );
}
