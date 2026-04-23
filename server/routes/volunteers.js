import express from 'express';
import { getVolunteers, createVolunteer, acceptTask, completeTask } from '../controllers/volunteerController.js';

const router = express.Router();

router.get('/', getVolunteers);
router.post('/', createVolunteer);
router.patch('/:id/accept', acceptTask);
router.patch('/:id/complete', completeTask);

export default router;
