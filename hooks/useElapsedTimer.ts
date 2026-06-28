import { useEffect, useState } from 'react';
import { formatElapsedDuration } from '../utils/entrySession';

export function useElapsedTimer(startedAt: string | null): string {
  const [elapsed, setElapsed] = useState('00:00:00');

  useEffect(() => {
    if (!startedAt) {
      setElapsed('00:00:00');
      return;
    }

    const tick = () => {
      setElapsed(formatElapsedDuration(Date.now() - new Date(startedAt).getTime()));
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  return elapsed;
}
