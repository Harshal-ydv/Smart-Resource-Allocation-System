import { QueryTypes } from 'sequelize';
import { sequelize } from '../db.js';
import Volunteer from '../models/Volunteer.js';
import Incident from '../models/Incident.js';
import { sendWhatsAppMessage } from './twilioService.js';

export async function findTopVolunteers(incident) {
  const [lng, lat] = incident.location.coordinates;
  const query = `
    SELECT v.*,
      ST_Distance(v.location, ST_GeomFromText('POINT(${lng} ${lat})', 4326)) / 1000 AS distance_km,
      (
        CASE WHEN :needType = ANY(v.skills) THEN 40 ELSE 0 END +
        (100 - LEAST(ST_Distance(v.location, ST_GeomFromText('POINT(${lng} ${lat})', 4326)) / 1000, 100)) * 0.3 +
        v.reliability_score * 30
      ) AS match_score
    FROM volunteers v
    WHERE v.availability = true
      AND ST_DWithin(v.location::geography, ST_GeomFromText('POINT(${lng} ${lat})', 4326)::geography, 50000)
    ORDER BY match_score DESC
    LIMIT 3;
  `;

  return sequelize.query(query, {
    replacements: { needType: incident.need_type },
    type: QueryTypes.SELECT,
  });
}

export async function findAndAssign(incident) {
  const matches = await findTopVolunteers(incident);
  if (!matches.length) return { assigned: null, matches: [] };

  const best = matches[0];
  await Volunteer.update({ availability: false, tasks_accepted: sequelize.literal('tasks_accepted + 1') }, { where: { id: best.id } });
  await Incident.update({ assigned_volunteer_id: best.id, status: 'assigned' }, { where: { id: incident.id } });

  await sendWhatsAppMessage(best.phone, `New assignment from RespondNow: ${incident.summary || incident.caption}. City: ${incident.city}. Priority: ${incident.priority_label}.`);

  return { assigned: best, matches };
}
