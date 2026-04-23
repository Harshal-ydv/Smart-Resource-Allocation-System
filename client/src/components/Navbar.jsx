import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../utils/api';
import { io } from 'socket.io-client';

export default function Navbar() {
  const [critical, setCritical] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/api/incidents/stats/summary');
        setCritical(data.critical || 0);
      } catch {}
    };
    fetchStats();
    const socket = io('http://localhost:5000');
    socket.on('stats:updated', (s) => setCritical(s.critical || 0));
    return () => socket.disconnect();
  }, []);

  return (
    <nav className="sticky top-0 z-50 bg-bgSurface/90 backdrop-blur border-b border-white/10 px-5 py-3 flex items-center justify-between">
      <Link to="/" className="font-heading text-xl flex items-center gap-2"><span className="h-2 w-2 bg-accentGreen rounded-full animate-pulse" />RespondNow</Link>
      <div className="flex gap-4 text-sm">
        <Link to="/" className="font-medium">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/volunteers">Volunteers</Link>
        <Link to="/simulator">Simulator</Link>
      </div>
      <div className="text-xs text-accentRed">● {critical} LIVE INCIDENTS</div>
    </nav>
  );
}
