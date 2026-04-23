import { processIncomingWhatsApp } from '../services/twilioService.js';
import { emitIncidentNew, emitIncidentUpdated } from '../socket/socketHandler.js';

export async function whatsappWebhook(req, res) {
  try {
    const result = await processIncomingWhatsApp(req.body);
    emitIncidentNew(result.incident);
    if (result.assignment?.assigned) {
      emitIncidentUpdated({ id: result.incident.id, status: 'assigned', assigned_volunteer: result.assignment.assigned });
    }
    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook failed:', error.message);
    res.status(200).send('OK');
  }
}
