import { useCallback, useEffect, useState } from 'react';

import {
  createFallback as createFallbackRecord,
  createHabit as createHabitRecord,
  deleteFallback as deleteFallbackRecord,
  deleteHabit as deleteHabitRecord,
  getHabitsWithFallbacks,
  summarizeHabits,
  updateFallback as updateFallbackRecord,
  updateHabit as updateHabitRecord,
  type HabitFallbackInput,
  type HabitFallbackRecord,
  type HabitInput,
  type HabitRecord,
  type HabitStats,
} from '@/lib/habit-store';

type HabitView = HabitRecord & {
  fallbacks: HabitFallbackRecord[];
};

const habitChangeListeners = new Set<() => void>();

function notifyHabitChangeListeners() {
  habitChangeListeners.forEach((listener) => listener());
}

export default function useHabits() {
  const [habits, setHabits] = useState<HabitView[]>([]);
  const [fallbacks, setFallbacks] = useState<HabitFallbackRecord[]>([]);
  const [stats, setStats] = useState<HabitStats>({
    totalCount: 0,
    completedCount: 0,
    fallbackCount: 0,
    progress: 0,
    streak: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const hydratedHabits = await getHabitsWithFallbacks();
      const flatFallbacks = hydratedHabits.flatMap((habit) => habit.fallbacks);

      setHabits(
        hydratedHabits.map((habit) => {
          const primaryFallback = habit.fallbacks[0];

          return {
            ...habit,
            subtitle: habit.subtitle ?? primaryFallback?.subtitle ?? primaryFallback?.title,
          };
        })
      );
      setFallbacks(flatFallbacks);
      setStats(summarizeHabits(hydratedHabits, flatFallbacks.length));
    } catch (thrownError) {
      setError(thrownError instanceof Error ? thrownError.message : 'Failed to load habits.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const listener = () => {
      void refresh();
    };

    habitChangeListeners.add(listener);

    return () => {
      habitChangeListeners.delete(listener);
    };
  }, [refresh]);

  const createHabit = useCallback(
    async (input: HabitInput, initialFallbacks: HabitFallbackInput[] = []) => {
      const createdHabit = await createHabitRecord(input, initialFallbacks);
      notifyHabitChangeListeners();
      await refresh();
      return createdHabit;
    },
    [refresh]
  );

  const updateHabit = useCallback(
    async (id: string, changes: Partial<HabitInput>) => {
      const updatedHabit = await updateHabitRecord(id, changes);
      notifyHabitChangeListeners();
      await refresh();
      return updatedHabit;
    },
    [refresh]
  );

  const deleteHabit = useCallback(
    async (id: string) => {
      await deleteHabitRecord(id);
      notifyHabitChangeListeners();
      await refresh();
    },
    [refresh]
  );

  const createFallback = useCallback(
    async (habitId: string, input: HabitFallbackInput) => {
      const createdFallback = await createFallbackRecord(habitId, input);
      notifyHabitChangeListeners();
      await refresh();
      return createdFallback;
    },
    [refresh]
  );

  const updateFallback = useCallback(
    async (id: string, changes: Partial<HabitFallbackInput>) => {
      const updatedFallback = await updateFallbackRecord(id, changes);
      notifyHabitChangeListeners();
      await refresh();
      return updatedFallback;
    },
    [refresh]
  );

  const deleteFallback = useCallback(
    async (id: string) => {
      await deleteFallbackRecord(id);
      notifyHabitChangeListeners();
      await refresh();
    },
    [refresh]
  );

  const toggleComplete = useCallback(
    async (id: string) => {
      const habit = habits.find((entry) => entry.id === id);
      if (!habit) {
        return;
      }

      const now = Date.now();
      const nextCompletedAt = (habit as any).completedAt ? null : now;
      await updateHabitRecord(id, { completedAt: nextCompletedAt as any });
      notifyHabitChangeListeners();
      await refresh();
    },
    [habits, refresh]
  );

  return {
    habits,
    fallbacks,
    stats,
    loading,
    error,
    createHabit,
    updateHabit,
    deleteHabit,
    createFallback,
    updateFallback,
    deleteFallback,
    toggleComplete,
  } as const;
}
