import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Job } from '../types';

const STORAGE_KEY = '@confined_space_jobs';

export async function loadJobs(): Promise<Job[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Job[];
  } catch {
    return [];
  }
}

export async function saveJobs(jobs: Job[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
}
