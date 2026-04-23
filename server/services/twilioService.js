import twilio from 'twilio';
import fs from 'fs/promises';
import path from 'path';
import axios from 'axios';
import { fileURLToPath } from 'url';
import Incident from '../models/Incident.js';
import { extractIncident } from './aiService.js';
import { calculatePriority, getPriorityLabel } from './priorityService.js';
import { findAndAssign } from './matchingService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', 'uploads');

const sid = process.env.TWILIO_ACCOUNT_SID;
const token = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';

const twilioClient = sid && token ? twilio(sid, token) : null;

export async function sendWhatsAppMessage(phone, message) {
  if (!twilioClient || !phone) return null;
  try {
    return await twilioClient.messages.create({
      from: fromNumber,
      to: `whatsapp:${phone.replace('whatsapp:', '').replace('+', '+')}`,
      body: message,
    });
  } catch (error) {
    console.error('Twilio send failed:', error.message);
    return null;
  }
}

async function downloadMedia(url) {
  if (!url) return null;
  await fs.mkdir(uploadsDir, { recursive: true });
  const fileName = `incident-${Date.now()}.jpg`;
  const filePath = path.join(uploadsDir, fileName);
  try {
    const response = await axios.get(url, { responseType: 'arraybuffer' });
    await fs.writeFile(filePath, response.data);
    return `/uploads/${fileName}`;
  } catch (error) {
    console.error('Media download failed:', error.message);
    return null;
  }
}

export async function processIncomingWhatsApp(payload) {
  const caption = payload.Body || '';
  const from = payload.From || 'whatsapp:unknown';
  const mediaUrl = payload.MediaUrl0;
  const lat = Number(payload.Latitude) || 19.076;
  const lng = Number(payload.Longitude) || 72.8777;
  const city = payload.City || 'Mumbai';
  const state = payload.State || 'Maharashtra';

  const localImagePath = mediaUrl ? await downloadMedia(mediaUrl) : null;
  const imageUrl = localImagePath || mediaUrl || 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3';

  const ai = await extractIncident(imageUrl, caption);

  const createdAt = new Date();
  const priorityScore = calculatePriority(ai.severity, ai.people_affected, createdAt, 0);
  const priorityLabel = getPriorityLabel(priorityScore);

  const incident = await Incident.create({
    whatsapp_from: from,
    image_url: imageUrl,
    caption,
    summary: ai.summary,
    urgency_reason: ai.urgency_reason,
    need_type: ai.need_type,
    severity: ai.severity,
    people_affected: ai.people_affected,
    location: { type: 'Point', coordinates: [lng, lat] },
    city,
    state,
    priority_score: priorityScore,
    priority_label: priorityLabel,
    status: 'reported',
  });

  const assignment = await findAndAssign(incident);
  const refreshIncident = await Incident.findByPk(incident.id);

  const reply = `? Incident #${refreshIncident.id.slice(0, 8)} registered!\n?? Priority: ${priorityLabel}\n?? ${city}\n?? ${ai.people_affected} people affected\n?? Finding volunteers now...`;
  await sendWhatsAppMessage(from.replace('whatsapp:', ''), reply);

  return { incident: refreshIncident, assignment, reply };
}
