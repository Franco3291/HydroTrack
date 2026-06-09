import AsyncStorage from '@react-native-async-storage/async-storage';
import { HydrationEntry } from '../types';

const STORAGE_KEY = '@HydroTrack:data';
const REMINDER_IDS_KEY = '@HydroTrack:reminders';

export async function loadEntries(): Promise<HydrationEntry[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as HydrationEntry[]) : [];
}

export async function saveEntries(entries: HydrationEntry[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export async function loadReminderIds(): Promise<string[] | null> {
  const raw = await AsyncStorage.getItem(REMINDER_IDS_KEY);
  return raw ? (JSON.parse(raw) as string[]) : null;
}

export async function saveReminderIds(ids: string[]): Promise<void> {
  await AsyncStorage.setItem(REMINDER_IDS_KEY, JSON.stringify(ids));
}
