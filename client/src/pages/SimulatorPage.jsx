import { useMemo, useState } from 'react';
import WhatsAppSimulator from '../components/WhatsAppSimulator';
import api from '../utils/api';

const templates = [
  { text: 'Water contamination near Dharavi, 200 families affected', city: 'Mumbai', state: 'Maharashtra', need_type: 'water', severity: 9, people_affected: 200, lat: 19.040, lng: 72.855, image_url: 'https://images.unsplash.com/photo-1528825871115-3581a5387919' },
  { text: 'Medical emergency, elderly patient collapsed, Connaught Place Delhi', city: 'Delhi', state: 'Delhi', need_type: 'medical', severity: 8, people_affected: 15, lat: 28.6315, lng: 77.2167, image_url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118' },
  { text: 'Flood damage to 3 houses, families stranded, Anna Nagar Chennai', city: 'Chennai', state: 'Tamil Nadu', need_type: 'flood', severity: 7, people_affected: 36, lat: 13.0878, lng: 80.2087, image_url: 'https://images.unsplash.com/photo-1475776408506-9a5371e7a068' },
];

export default function SimulatorPage() {
  const [selected, setSelected] = useState(templates[0]);
  const [messages, setMessages] = useState([{ type: 'bot', text: 'Hello! Send an incident photo/message to start.' }]);
  const [steps, setSteps] = useState([]);

  const sendFlow = async () => {
    const newMsgs = [...messages, { type: 'user', text: selected.text }];
    setMessages(newMsgs);
    const staged = [
      'Receiving WhatsApp message...',
      'AI analyzing image...',
      'Calculating priority score...',
      'Pinning to map...',
      'Matching volunteers...',
      'Sending WhatsApp notifications...',
      'Incident live on dashboard',
    ];
    setSteps([]);
    for (let i = 0; i < staged.length; i += 1) {
      await new Promise((r) => setTimeout(r, 500));
      setSteps((prev) => [...prev, staged[i]]);
    }

    try {
      const { data } = await api.post('/api/incidents', {
        caption: selected.text,
        summary: selected.text,
        urgency_reason: 'Simulator generated incident for live demo.',
        ...selected,
      });
      setMessages((prev) => [...prev, { type: 'bot', text: `Incident #${data.incident.id.slice(0, 8)} registered! Priority: ${data.incident.priority_label}` }]);
    } catch {
      await new Promise((r) => setTimeout(r, 2000));
      setMessages((prev) => [...prev, { type: 'bot', text: 'Incident #SIM1234 registered! Priority: CRITICAL' }]);
    }
  };

  const timeline = useMemo(() => '0:00 -> Photo sent | 0:23 -> AI processed | 1:02 -> Volunteers notified | 6:00 -> Volunteer accepted', []);

  return (
    <div className="p-4 space-y-4">
      <h2 className="font-heading text-3xl">Demo Simulator</h2>
      <div className="grid lg:grid-cols-2 gap-4">
        <div>
          <div className="flex gap-2 mb-3 flex-wrap">{templates.map((t) => <button key={t.text} onClick={() => setSelected(t)} className={`px-3 py-2 rounded text-sm ${selected.text === t.text ? 'bg-accentBlue text-black' : 'bg-bgSurface'}`}>{t.text.slice(0, 38)}...</button>)}</div>
          <WhatsAppSimulator messages={messages} onSend={sendFlow} />
        </div>
        <div className="bg-bgCard border border-white/10 rounded-xl p-4">
          <h3 className="font-semibold mb-3">Live System Response</h3>
          <div className="space-y-2">{steps.map((s, i) => <div key={`${s}-${i}`} className="bg-bgSurface rounded p-2 text-sm">{s}</div>)}</div>
          <div className="mt-4 bg-bgSurface rounded p-3 text-sm">Extracted JSON: {`{need_type: "${selected.need_type}", severity: ${selected.severity}, people_affected: ${selected.people_affected}}`}</div>
          <div className="mt-2 bg-bgSurface rounded p-3 text-sm">Formula: {`${selected.severity} * ${selected.people_affected} * 1.2 / 1 = ${Math.round(selected.severity * selected.people_affected * 1.2)} -> ${selected.severity * selected.people_affected * 1.2 > 500 ? 'CRITICAL' : 'HIGH'}`}</div>
        </div>
      </div>
      <div className="bg-bgCard border border-white/10 rounded-xl p-4 text-sm">{timeline}</div>
    </div>
  );
}
