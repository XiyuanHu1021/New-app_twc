import { useLocalSearchParams } from 'expo-router';
import { useJobStore } from '../store/jobStore';
import type { Job } from '../types';

export function useJobId(): string {
  const { id } = useLocalSearchParams<{ id: string }>();
  return id ?? '';
}

export function useJob(): Job | undefined {
  const id = useJobId();
  return useJobStore((s) => s.jobs.find((j) => j.id === id));
}
