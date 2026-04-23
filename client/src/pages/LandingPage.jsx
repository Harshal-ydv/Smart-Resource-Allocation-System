import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../utils/api';

export default function LandingPage() {
  const [stats, setStats] = useState({ total: 0, critical: 0, resolved: 0, avg_response_time: 6 });

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/api/incidents/stats/summary');
        setStats((s) => ({ ...s, ...data }));
      } catch {}
    })();
  }, []);

  const steps = ['WhatsApp Photo', 'AI Extracts Info', 'Priority Score', 'Map Pin Drop', 'Volunteer Match', 'Auto Notify', 'Proof Upload', 'Dashboard Update'];

  return (
    <main className="animated-grid min-h-screen px-6 py-10">
      <section className="min-h-[80vh] flex flex-col justify-center relative">
        <div className="absolute top-5 right-2 md:right-8 bg-accentRed/15 text-accentRed px-3 py-2 rounded-full text-xs">● {stats.critical} CRITICAL INCIDENTS LIVE</div>
        <h1 className="font-heading text-5xl md:text-7xl max-w-4xl">From Photo to Help - <span className="text-accentGreen">In 6 Minutes</span></h1>
        <p className="text-textMuted text-lg mt-4 max-w-2xl">AI-powered volunteer coordination for NGOs. Zero calls. Zero paperwork. Just impact.</p>
        <div className="flex gap-3 mt-8">
          <Link to="/dashboard" className="px-5 py-3 bg-accentBlue text-black rounded-lg font-medium">View Live Dashboard →</Link>
          <a href="#how" className="px-5 py-3 border border-white/20 rounded-lg">See How It Works →</a>
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-8 py-12">
        <div className="space-y-3">
          {['paper form', 'missed call', 'excel sheet'].map((x) => <div key={x} className="bg-bgCard px-4 py-3 rounded-md rotate-1">{x}</div>)}
        </div>
        <div>
          {[1,2,3,4].map((n) => <p className="mb-3" key={n}>{n}. {['Data scattered across WhatsApp groups, paper forms, Excel','No way to know which crisis is most urgent','Volunteers duplicating effort in some areas, missing others','Days pass before help arrives'][n-1]}</p>)}
        </div>
      </section>

      <section id="how" className="py-12">
        <h2 className="font-heading text-3xl mb-5">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-3">
          {steps.map((step, i) => (
            <motion.div key={step} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="bg-bgCard border border-white/10 p-3 rounded-lg text-sm">{i + 1}. {step}</motion.div>
          ))}
        </div>
      </section>

      <section className="grid md:grid-cols-4 gap-3 py-10">
        <div className="bg-bgCard p-4 rounded">Total Incidents Handled: {stats.total}</div>
        <div className="bg-bgCard p-4 rounded">Average Response Time: 6 min</div>
        <div className="bg-bgCard p-4 rounded">Volunteers Active: 30</div>
        <div className="bg-bgCard p-4 rounded">Lives Impacted: {stats.total * 42}</div>
      </section>

      <section className="bg-bgCard border border-accentGreen/60 rounded-xl p-6 mb-8">
        <h3 className="font-heading text-2xl">See It Live - Send a WhatsApp message RIGHT NOW</h3>
        <p className="text-textMuted mt-2">Text any photo to +1 415 523 8886 (Twilio Sandbox)</p>
        <Link to="/simulator" className="inline-block mt-4 px-5 py-3 bg-accentGreen text-black rounded-lg font-medium">Or Try Our Simulator →</Link>
      </section>
    </main>
  );
}
