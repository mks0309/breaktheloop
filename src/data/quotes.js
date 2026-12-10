export const DAILY_QUOTES = [
  'Your comfort zone is a beautiful place, but nothing grows there.',
  'The hardest part is usually the first five minutes.',
  'A different life requires different actions.',
  'Routine is a quiet script. Today, improvise one line.',
  'Momentum does not wait for motivation; it creates it.',
  'Small discomforts today prevent large regrets tomorrow.',
  'You cannot think your way into a new pattern. You have to move.',
  'Novelty is the shortest road back to feeling awake.',
  'Courage rarely feels dramatic. Mostly, it feels slightly awkward.',
  'One deliberate interruption can bend the whole week.',
  'Familiarity is comfortable, not necessarily right.',
  'Action shrinks what hesitation magnifies.',
  'Do one thing today that your autopilot would never choose.',
  'Curiosity beats perfection every single time.',
  'The loop breaks the moment you stop rehearsing and start stepping.',
  'Discomfort is just unfamiliar territory asking for your attention.',
  'You are always one small decision away from a different afternoon.',
  'Waiting to feel ready is the most polite form of standing still.',
  'Your edges only expand when you actually touch them.',
  'Boredom is often a signal that you have outgrown your current radius.',
  'A single honest attempt is worth a hundred polished intentions.',
  'Confidence is the receipt you get after doing the thing, not before.',
  'Change the route and the thoughts follow.',
  'Start before your excuses finish loading.',
  'Every skill you admire began as an awkward first try.',
  'Notice how quickly the unfamiliar becomes yours once you enter it.',
  'Discipline is just choosing your future self over your current mood.',
  'Stop negotiating with inertia.',
  'If it feels slightly out of character, you are probably in the right place.',
  'An unexamined Tuesday looks just like the last fifty.',
  'Make today distinguishable from yesterday.',
];

export function getDailyQuote(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
}
