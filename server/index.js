import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import incidentRoutes from './routes/incidents.js';
import volunteerRoutes from './routes/volunteers.js';
import whatsappRoutes from './routes/whatsapp.js';
import statsRoutes from './routes/stats.js';
import { initDb } from './db.js';
import socketHandler from './socket/socketHandler.js';
import { emitStatsUpdated } from './socket/socketHandler.js';
import Incident from './models/Incident.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true },
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/incidents', incidentRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/incidents/stats', statsRoutes);

socketHandler(io);

setInterval(async () => {
  try {
    const incidents = await Incident.findAll();
    const total = incidents.length;
    const critical = incidents.filter((i) => i.priority_label === 'CRITICAL' && i.status !== 'resolved').length;
    const resolved = incidents.filter((i) => i.status === 'resolved').length;
    const withResponse = incidents.filter((i) => i.response_time_minutes);
    const avg_response_time = withResponse.length
      ? Math.round(withResponse.reduce((acc, curr) => acc + curr.response_time_minutes, 0) / withResponse.length)
      : 0;
    emitStatsUpdated({ total, critical, resolved, avg_response_time });
  } catch {
    // Ignore recurring stats errors
  }
}, 5000);

const port = Number(process.env.PORT || 5000);
initDb().then(() => {
  server.listen(port, () => console.log(`Server running on http://localhost:${port}`));
});
