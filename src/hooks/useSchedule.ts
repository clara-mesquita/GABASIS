import { useCallback, useEffect, useState } from 'react';

import { isFirebaseConfigured } from '@/services/firebase';
import { loadScheduleEntries, saveScheduleEntry } from '@/services/scheduleService';
import type { AnimalType, RouteType, ScheduleEntries, ScheduleEntry } from '@/types/schedule';

type LoadState = 'idle' | 'loading' | 'ready' | 'error' | 'not-configured';

export const useSchedule = (monthKey: string, routeType: RouteType, animalType: AnimalType) => {
  const [entries, setEntries] = useState<ScheduleEntries>({});
  const [loadState, setLoadState] = useState<LoadState>('idle');

  useEffect(() => {
    let active = true;

    if (!isFirebaseConfigured) {
      setEntries({});
      setLoadState('not-configured');
      return () => {
        active = false;
      };
    }

    setEntries({});
    setLoadState('loading');

    loadScheduleEntries(monthKey, routeType, animalType)
      .then((loadedEntries) => {
        if (active) {
          setEntries(loadedEntries);
          setLoadState('ready');
        }
      })
      .catch(() => {
        if (active) {
          setLoadState('error');
        }
      });

    return () => {
      active = false;
    };
  }, [animalType, monthKey, routeType]);

  const saveEntry = useCallback(
    async (entry: ScheduleEntry) => {
      await saveScheduleEntry(monthKey, routeType, animalType, entry);
      setEntries((currentEntries) => ({
        ...currentEntries,
        [entry.dateKey]: {
          ...entry,
          volunteerName: entry.volunteerName.trim(),
          note: entry.note.trim(),
        },
      }));
    },
    [animalType, monthKey, routeType],
  );

  return { entries, loadState, saveEntry };
};
