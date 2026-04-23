import { useEffect, useMemo, useState } from 'react';
import api from '../utils/api';
import VolunteerCard from '../components/VolunteerCard';
import IncidentMap from '../components/IncidentMap';

export default function VolunteersPage() {
  const [volunteers, setVolunteers] = useState([]);
  const [city, setCity] = useState('All');
  const [skill, setSkill] = useState('All');
  const [availability, setAvailability] = useState('All');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/api/volunteers');
        setVolunteers(data);
      } catch {}
    })();
  }, []);

  const filtered = useMemo(() => volunteers.filter((v) => {
    const cityOk = city === 'All' || v.city === city;
    const skillOk = skill === 'All' || (v.skills || []).includes(skill);
    const availOk = availability === 'All' || String(v.availability) === availability;
    return cityOk && skillOk && availOk;
  }), [volunteers, city, skill, availability]);

  const avgRel = filtered.length ? (filtered.reduce((a, b) => a + (b.reliability_score || 0), 0) / filtered.length).toFixed(1) : 0;
  const top = filtered.slice().sort((a, b) => b.tasks_completed - a.tasks_completed)[0]?.name || '-';

  return (
    <div className="p-4 space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-bgCard p-3 rounded">Total Volunteers: {filtered.length}</div>
        <div className="bg-bgCard p-3 rounded">Available Now: {filtered.filter((v) => v.availability).length}</div>
        <div className="bg-bgCard p-3 rounded">Avg Reliability: {avgRel}</div>
        <div className="bg-bgCard p-3 rounded">Top Performer: {top}</div>
      </div>
      <div className="flex gap-2 flex-wrap">
        <input className="bg-bgSurface px-3 py-2 rounded" placeholder="City" onChange={(e) => setCity(e.target.value || 'All')} />
        <input className="bg-bgSurface px-3 py-2 rounded" placeholder="Skill" onChange={(e) => setSkill(e.target.value || 'All')} />
        <select className="bg-bgSurface px-3 py-2 rounded" onChange={(e) => setAvailability(e.target.value)}><option>All</option><option value="true">Available</option><option value="false">Busy</option></select>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="grid md:grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto">{filtered.map((v) => <VolunteerCard key={v.id} volunteer={v} />)}</div>
        <IncidentMap incidents={[]} volunteers={filtered} />
      </div>
    </div>
  );
}
