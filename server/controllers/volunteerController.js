import Volunteer from '../models/Volunteer.js';

export async function getVolunteers(req, res) {
  try {
    const volunteers = await Volunteer.findAll({ order: [['created_at', 'DESC']] });
    res.json(volunteers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function createVolunteer(req, res) {
  try {
    const volunteer = await Volunteer.create({
      ...req.body,
      location: { type: 'Point', coordinates: [req.body.lng || 72.8777, req.body.lat || 19.076] },
    });
    res.status(201).json(volunteer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function acceptTask(req, res) {
  try {
    const volunteer = await Volunteer.findByPk(req.params.id);
    if (!volunteer) return res.status(404).json({ error: 'Volunteer not found' });
    await volunteer.update({ availability: false, tasks_accepted: volunteer.tasks_accepted + 1 });
    res.json(volunteer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function completeTask(req, res) {
  try {
    const volunteer = await Volunteer.findByPk(req.params.id);
    if (!volunteer) return res.status(404).json({ error: 'Volunteer not found' });
    const reliability = Math.min(5, (volunteer.reliability_score || 1) + 0.1);
    await volunteer.update({
      availability: true,
      tasks_completed: volunteer.tasks_completed + 1,
      reliability_score: reliability,
    });
    res.json(volunteer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
