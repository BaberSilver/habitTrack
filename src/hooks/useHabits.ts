import { useState, useCallback } from 'react';

type Habit = {
  id: string;
  title: string;
  subtitle?: string;
  status: 'pending' | 'done' | 'missed' | 'scheduled';
};

export default function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([
    { id: '1', title: 'Go to Gym', subtitle: 'Missed', status: 'missed' },
    { id: '2', title: '30 Min Home Workout', subtitle: 'Replaces: Gym session', status: 'pending' },
    { id: '3', title: 'Read for 20 mins', subtitle: 'Personal growth', status: 'done' },
    { id: '4', title: 'No screens after 10 PM', subtitle: 'Scheduled for tonight', status: 'scheduled' },
  ]);

  const toggleComplete = useCallback((id: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, status: h.status === 'done' ? 'pending' : 'done' } : h
      )
    );
  }, []);

  return { habits, toggleComplete } as const;
}
