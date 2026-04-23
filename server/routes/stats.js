import express from 'express';
import { getIncidentSummaryStats } from '../controllers/incidentController.js';

const router = express.Router();

router.get('/summary', getIncidentSummaryStats);

export default router;
