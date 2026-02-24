const QUOTES = [
  "The expert in anything was once a beginner.",
  "Small daily improvements are the key to staggering long-term results.",
  "Leadership and learning are indispensable to each other. — JFK",
  "An investment in knowledge pays the best interest. — Benjamin Franklin",
  "The beautiful thing about learning is that nobody can take it away from you.",
  "Every master was once a disaster.",
  "Progress, not perfection.",
  "You don't have to be great to start, but you have to start to be great.",
  "Champions keep playing until they get it right.",
  "It does not matter how slowly you go as long as you do not stop. — Confucius",
  "Success is the sum of small efforts repeated day in and day out.",
  "The secret of getting ahead is getting started. — Mark Twain",
  "Dream big, start small, act now.",
  "Discipline is the bridge between goals and accomplishment.",
  "A year from now you may wish you had started today.",
  "Don't watch the clock; do what it does. Keep going.",
  "The harder you work, the luckier you get.",
  "What you do today can improve all your tomorrows.",
  "Stay hungry. Stay foolish. — Steve Jobs",
  "You are never too old to set another goal or dream a new dream.",
  "Success usually comes to those who are too busy to be looking for it.",
  "Knowledge is power. — Francis Bacon",
  "Either you run the day or the day runs you.",
  "The future belongs to those who learn more skills and combine them.",
  "Start where you are. Use what you have. Do what you can.",
  "Learning never exhausts the mind. — Leonardo da Vinci",
  "Strive for progress, not perfection.",
  "The more you learn, the more you earn. — Warren Buffett",
  "Great leaders are lifelong learners.",
  "Vision without execution is hallucination. — Thomas Edison",
];

/** Returns a quote that rotates daily — same quote all day, different each day */
export function getDailyQuote(): string {
  const start = new Date(new Date().getFullYear(), 0, 0);
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - start.getTime()) / 86_400_000
  );
  return QUOTES[dayOfYear % QUOTES.length];
}
