const QUOTES = [
  'It does not matter how slowly you go as long as you do not stop.',
  'Small steps, repeated daily, become strong habits.',
  'Consistency beats intensity when the goal is long-term change.',
  'A backup plan is still progress when the main plan slips.',
  'You do not need more time. You need a smaller next step.',
  'Every return to the habit is proof that momentum can be rebuilt.',
] as const;

export function getRandomQuote() {
  return QUOTES[Math.floor(Math.random() * QUOTES.length)];
}
