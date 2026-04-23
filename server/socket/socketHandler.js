let ioRef = null;

export function setSocket(io) {
  ioRef = io;
}

export function emitIncidentNew(incidentData) {
  ioRef?.emit('incident:new', incidentData);
}

export function emitIncidentUpdated(payload) {
  ioRef?.emit('incident:updated', payload);
}

export function emitStatsUpdated(statsData) {
  ioRef?.emit('stats:updated', statsData);
}

export default function socketHandler(io) {
  setSocket(io);
  io.on('connection', (socket) => {
    socket.emit('connected', { ok: true, id: socket.id });
  });
}
