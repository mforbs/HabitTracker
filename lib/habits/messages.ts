export const ENCOURAGING_MESSAGES = [
  'Every small step counts.',
  "You're building something great, one day at a time.",
  'Consistency beats perfection.',
  'Show up for yourself today.',
  'Progress, not perfection.',
  "You've got this.",
  'Small habits, big changes.',
  'Keep the streak alive.',
  'Today is another chance to grow.',
  'Be proud of showing up.',
];

// Stable per day rather than random per render, so the message doesn't
// change every time the details panel re-renders.
export function messageForDate(dateString: string): string {
  let hash = 0;
  for (let i = 0; i < dateString.length; i++) {
    hash = (hash * 31 + dateString.charCodeAt(i)) >>> 0;
  }
  return ENCOURAGING_MESSAGES[hash % ENCOURAGING_MESSAGES.length];
}
