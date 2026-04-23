import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';

export default function useSocket() {
  const [events, setEvents] = useState([]);
  const socket = useMemo(() => io('http://localhost:5000'), []);

  useEffect(() => {
    const onNew = (data) => setEvents((prev) => [{ type: 'incident:new', data, ts: Date.now() }, ...prev].slice(0, 30));
    const onUpdated = (data) => setEvents((prev) => [{ type: 'incident:updated', data, ts: Date.now() }, ...prev].slice(0, 30));
    const onStats = (data) => setEvents((prev) => [{ type: 'stats:updated', data, ts: Date.now() }, ...prev].slice(0, 30));

    socket.on('incident:new', onNew);
    socket.on('incident:updated', onUpdated);
    socket.on('stats:updated', onStats);

    return () => {
      socket.off('incident:new', onNew);
      socket.off('incident:updated', onUpdated);
      socket.off('stats:updated', onStats);
      socket.disconnect();
    };
  }, [socket]);

  return { socket, events };
}
