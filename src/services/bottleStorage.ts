import AsyncStorage from '@react-native-async-storage/async-storage';
import { Bottle } from '../types';

const BOTTLES_KEY = '@HydroTrack:bottles';

export async function loadBottles(): Promise<Bottle[]> {
  const raw = await AsyncStorage.getItem(BOTTLES_KEY);
  return raw ? (JSON.parse(raw) as Bottle[]) : [];
}

export async function saveBottles(bottles: Bottle[]): Promise<void> {
  await AsyncStorage.setItem(BOTTLES_KEY, JSON.stringify(bottles));
}

export async function addBottle(bottle: Bottle): Promise<void> {
  const current = await loadBottles();
  await saveBottles([bottle, ...current]);
}
