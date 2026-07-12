import { collection, doc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore';

import { firestore } from '@/services/firebase';
import type { AnimalType, RouteType, ScheduleEntries, ScheduleEntry } from '@/types/schedule';

const getScheduleId = (monthKey: string, routeType: RouteType, animalType: AnimalType) =>
  `${monthKey}_${routeType}_${animalType}`;

const getEntriesCollection = (monthKey: string, routeType: RouteType, animalType: AnimalType) => {
  if (!firestore) {
    throw new Error('FIREBASE_NOT_CONFIGURED');
  }

  return collection(firestore, 'routeSchedules', getScheduleId(monthKey, routeType, animalType), 'entries');
};

export const loadScheduleEntries = async (
  monthKey: string,
  routeType: RouteType,
  animalType: AnimalType,
): Promise<ScheduleEntries> => {
  const snapshot = await getDocs(getEntriesCollection(monthKey, routeType, animalType));
  const entries: ScheduleEntries = {};

  snapshot.forEach((entryDocument) => {
    const data = entryDocument.data();
    entries[entryDocument.id] = {
      dateKey: entryDocument.id,
      volunteerName: typeof data.volunteerName === 'string' ? data.volunteerName : '',
      note: typeof data.note === 'string' ? data.note : '',
    };
  });

  return entries;
};

export const saveScheduleEntry = async (
  monthKey: string,
  routeType: RouteType,
  animalType: AnimalType,
  entry: ScheduleEntry,
) => {
  const entriesCollection = getEntriesCollection(monthKey, routeType, animalType);
  await setDoc(doc(entriesCollection, entry.dateKey), {
    dateKey: entry.dateKey,
    volunteerName: entry.volunteerName.trim(),
    note: entry.note.trim(),
    updatedAt: serverTimestamp(),
  });
};
