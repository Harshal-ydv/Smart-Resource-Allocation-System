import express from 'express';
import { getIncidents, getIncidentById, createIncident, resolveIncident, getIncidentSummaryStats, assignIncident } from '../controllers/incidentController.js';

const router = express.Router();

router.get('/', getIncidents);
router.get('/stats/summary', getIncidentSummaryStats);
router.get('/:id', getIncidentById);
router.post('/', createIncident);
router.patch('/:id/resolve', resolveIncident);
router.post('/:id/assign', assignIncident);

export default router;
