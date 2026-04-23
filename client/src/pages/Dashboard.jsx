import { useEffect, useMemo, useState } from 'react';
import api from '../utils/api';
import IncidentCard from '../components/IncidentCard';
import IncidentMap from '../components/IncidentMap';
import StatsBar from '../components/StatsBar';
import ActivityFeed from '../components/ActivityFeed';
import { io } from 'socket.io-client';

export default function Dashboard() {
  const [incidents, setIncidents] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, resolved: 0, avg_response_time: 0 });
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [activity, setActivity] = useState([]);

  const fetchData = async () => {
    try {
      const [incRes, volRes, stRes] = await Promise.all([
        api.get('/api/incidents'),
        api.get('/api/volunteers'),
        api.get('/api/incidents/stats/summary'),
      ]);
      setIncidents(incRes.data);
      setVolunteers(volRes.data);
      setStats(stRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    const socket = io('http://localhost:5000');
    socket.on('incident:new', (data) => {
      setIncidents((prev) => [data, ...prev]);
      setActivity((prev) => [{ ts: Date.now(), text: `● New ${data.priority_label} incident in ${data.city}` }, ...prev].slice(0, 10));
    });
    socket.on('incident:updated', (patch) => {
      setIncidents((prev) => prev.map((i) => (i.id === patch.id ? { ...i, status: patch.status } : i)));
      setActivity((prev) => [{ ts: Date.now(), text: `● Incident update ${patch.id?.slice(0, 6)} → ${patch.status}` }, ...prev].slice(0, 10));
    });
    socket.on('stats:updated', (s) => setStats(s));
    return () => socket.disconnect();
  }, []);

  const filtered = useMemo(() => incidents.filter((i) => {
    const tabMatch = tab === 'All' || i.priority_label === tab.toUpperCase() || (tab === 'Resolved' && i.status === 'resolved');
    const searchMatch = `${i.city} ${i.need_type}`.toLowerCase().includes(search.toLowerCase());
    return tabMatch && searchMatch;
  }), [incidents, tab, search]);

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col">
      <StatsBar stats={stats} />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[35%_65%] gap-4 px-4 pb-4 min-h-0">
        <div className="flex flex-col gap-3 min-h-0">
          <div className="bg-bgCard border border-white/10 p-3 rounded-lg">
            <div className="flex justify-between items-center"><h3 className="font-heading">Live Incidents</h3><span className="text-xs bg-bgSurface px-2 py-1 rounded">{filtered.length}</span></div>
            <div className="flex gap-1 mt-3 flex-wrap">{['All', 'Critical', 'High', 'Medium', 'Resolved'].map((t) => <button key={t} onClick={() => setTab(t)} className={`px-2 py-1 text-xs rounded ${tab === t ? 'bg-accentBlue text-black' : 'bg-bgSurface'}`}>{t}</button>)}</div>
            <input className="mt-3 w-full bg-bgSurface rounded px-3 py-2 text-sm" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search city or need type" />
          </div>
          <div className="space-y-2 overflow-y-auto pr-1">{filtered.map((inc) => <IncidentCard key={inc.id} incident={inc} />)}</div>
          <ActivityFeed items={activity} />
        </div>
        <IncidentMap incidents={incidents} volunteers={volunteers} />
      </div>
    </div>
  );
}
