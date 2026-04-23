export default function PriorityBadge({ label = 'LOW', score = 0 }) {
  const styles = {
    CRITICAL: 'bg-accentRed/20 text-accentRed border-accentRed/50',
    HIGH: 'bg-accentOrange/20 text-accentOrange border-accentOrange/50',
    MEDIUM: 'bg-accentYellow/20 text-accentYellow border-accentYellow/50',
    LOW: 'bg-accentGreen/20 text-accentGreen border-accentGreen/50',
  };
  return <span className={`px-2 py-1 border rounded-full text-xs ${styles[label] || styles.LOW}`}>{label} ({score})</span>;
}
