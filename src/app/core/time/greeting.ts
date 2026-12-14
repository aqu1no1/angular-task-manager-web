export type Greeting = 'morning' | 'afternoon' | 'evening';

export function greetingAt(date: Date): Greeting {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  return hour >= 12 && hour < 18 ? 'afternoon' : 'evening';
}
