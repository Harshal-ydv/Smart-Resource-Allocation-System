import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';

export default function IncidentMap({ incidents = [], volunteers = [] }) {
  const colorMap = { CRITICAL: '#ff4444', HIGH: '#ff8c42', MEDIUM: '#ffd166', LOW: '#00e5a0' };
  return (
    <div className="h-full min-h-[420px] rounded-xl overflow-hidden border border-white/10 relative">
      <MapContainer center={[20.5937, 78.9629]} zoom={5} scrollWheelZoom>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' />
        {incidents.map((inc) => (
          <CircleMarker
            key={inc.id}
            center={[inc.location.coordinates[1], inc.location.coordinates[0]]}
            radius={inc.priority_label === 'CRITICAL' ? 12 : 8}
            pathOptions={{ color: colorMap[inc.priority_label] || '#38bdf8', fillOpacity: 0.8 }}
          >
            <Popup>
              <strong>{inc.summary}</strong><br />
              {inc.priority_label} | {inc.status} | {inc.city}
            </Popup>
          </CircleMarker>
        ))}
        {volunteers.map((v) => (
          <CircleMarker key={v.id} center={[v.location.coordinates[1], v.location.coordinates[0]]} radius={4} pathOptions={{ color: '#38bdf8' }}>
            <Popup>{v.name}</Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <div className="absolute bottom-3 right-3 bg-bgCard/95 p-2 rounded text-xs border border-white/10">Legend: Critical | High | Medium | Resolved</div>
    </div>
  );
}
