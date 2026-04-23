import 'dotenv/config';
import { subHours } from './seedHelpers.js';
import { initDb } from './db.js';
import Incident from './models/Incident.js';
import Volunteer from './models/Volunteer.js';
import { calculatePriority, getPriorityLabel } from './services/priorityService.js';

const cityCoords = {
  Mumbai: [72.8777, 19.076],
  Delhi: [77.1025, 28.7041],
  Bangalore: [77.5946, 12.9716],
  Chennai: [80.2707, 13.0827],
  Kolkata: [88.3639, 22.5726],
  Hyderabad: [78.4867, 17.385],
  Pune: [73.8567, 18.5204],
  Ahmedabad: [72.5714, 23.0225],
  Jaipur: [75.7873, 26.9124],
  Lucknow: [80.9462, 26.8467],
};

const incidentDistribution = [
  ['Mumbai', 5], ['Delhi', 4], ['Bangalore', 3], ['Chennai', 3], ['Kolkata', 2],
  ['Hyderabad', 2], ['Pune', 2], ['Ahmedabad', 2], ['Jaipur', 1], ['Lucknow', 1],
];

const needTypes = ['water', 'food', 'medical', 'shelter', 'flood', 'fire'];
const summaries = [
  'Water supply contaminated after pipeline rupture in residential zone.',
  'Food shortage reported at temporary community shelter camp.',
  'Medical emergency cluster reported after severe heatwave.',
  'Families displaced after heavy rainfall damaged local housing.',
  'Flooded streets blocking ambulance access in low-lying neighborhood.',
  'Small fire incident left homes unsafe and families exposed.',
];

const volunteerNames = ['Priya Sharma', 'Rahul Verma', 'Aisha Khan', 'Arjun Nair', 'Sneha Iyer', 'Rohan Mehta', 'Ananya Singh', 'Karan Patel', 'Neha Joshi', 'Vikram Rao', 'Meera Das', 'Sahil Kapoor', 'Pooja Gupta', 'Nitin Shah', 'Ritu Malhotra', 'Aman Kulkarni', 'Farah Ali', 'Deepak Yadav', 'Ishita Roy', 'Tarun Sethi', 'Lavanya Reddy', 'Manav Bansal', 'Kavya Menon', 'Aditya Jain', 'Simran Kaur', 'Harsh Vyas', 'Nisha Arora', 'Yusuf Sheikh', 'Divya Pillai', 'Gaurav Tandon'];
const skillPool = ['medical', 'water', 'food', 'construction', 'shelter', 'rescue'];

function jitter([lng, lat]) {
  return [lng + (Math.random() - 0.5) * 0.18, lat + (Math.random() - 0.5) * 0.18];
}

async function seed() {
  await initDb();
  await Incident.destroy({ where: {} });
  await Volunteer.destroy({ where: {} });

  const incidents = [];
  let idx = 0;

  for (const [city, count] of incidentDistribution) {
    for (let i = 0; i < count; i += 1) {
      const [lng, lat] = jitter(cityCoords[city]);
      const severity = 4 + (idx % 7);
      const people = 20 + (idx * 13) % 260;
      const created = subHours(new Date(), Math.floor(Math.random() * 48));
      const score = calculatePriority(severity, people, created, idx % 3);
      const label = getPriorityLabel(score);
      const statuses = ['reported', 'assigned', 'resolved'];
      const status = statuses[idx % 3];
      const resolvedAt = status === 'resolved' ? new Date(created.getTime() + (20 + idx * 3) * 60000) : null;

      incidents.push({
        whatsapp_from: `whatsapp:+9199${(10000000 + idx).toString().slice(-8)}`,
        image_url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e',
        caption: summaries[idx % summaries.length],
        summary: summaries[idx % summaries.length],
        urgency_reason: 'Severity reflects scale, affected households, and likely service disruption.',
        need_type: needTypes[idx % needTypes.length],
        severity,
        people_affected: people,
        location: { type: 'Point', coordinates: [lng, lat] },
        city,
        state: 'India',
        priority_score: score,
        priority_label: label,
        status,
        proof_image_url: status === 'resolved' ? 'https://images.unsplash.com/photo-1524484485831-a92ffc0de03f' : null,
        created_at: created,
        resolved_at: resolvedAt,
        response_time_minutes: resolvedAt ? Math.round((resolvedAt - created) / 60000) : null,
      });
      idx += 1;
    }
  }

  await Incident.bulkCreate(incidents);

  const volunteers = volunteerNames.map((name, i) => {
    const city = incidentDistribution[i % incidentDistribution.length][0];
    const [lng, lat] = jitter(cityCoords[city]);
    return {
      name,
      phone: `+9198${(10000000 + i).toString().slice(-8)}`,
      city,
      skills: [skillPool[i % skillPool.length], skillPool[(i + 2) % skillPool.length]],
      location: { type: 'Point', coordinates: [lng, lat] },
      availability: i % 4 !== 0,
      reliability_score: Math.round((2.8 + (i % 20) * 0.1) * 10) / 10,
      tasks_completed: i % 16,
      tasks_accepted: (i % 16) + 2,
    };
  });

  await Volunteer.bulkCreate(volunteers);
  console.log('Seeded 25 incidents and 30 volunteers.');
  process.exit(0);
}

seed();
