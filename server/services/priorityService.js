export function calculatePriority(severity, peopleAffected, createdAt, existingHelp = 0) {
  const hoursSinceReport = (Date.now() - new Date(createdAt)) / (1000 * 60 * 60);
  const timeFactor = 1 + hoursSinceReport * 0.1;
  const vulnerabilityWeight = 1.0;
  const score = (severity * peopleAffected * timeFactor * vulnerabilityWeight) / (existingHelp + 1);
  return Math.round(score * 10) / 10;
}

export function getPriorityLabel(score) {
  if (score > 500) return 'CRITICAL';
  if (score >= 200) return 'HIGH';
  if (score >= 50) return 'MEDIUM';
  return 'LOW';
}
